import { useEffect, useMemo, useState } from "react";
import ConfirmDialog from "../components/ConfirmDialog";
import LoadingSpinner from "../components/LoadingSpinner";
import Noti from "../components/Noti";
import { useToast } from "../components/Toast";
import AdminPagination from "./AdminPagination";
import styles from "./AdminDashboard.module.css";
import { adminApi, extractErrorMessage, formatDateTimeId, formatNumberId } from "./adminApi";
import { getAdminText } from "./adminTranslations";

const TYPE_META = {
  pengumuman: { icon: "ri-megaphone-line", accentClass: "msgToneBlue", badgeClass: "pillInfo" },
  pemberitahuan: { icon: "ri-notification-3-line", accentClass: "msgToneAmber", badgeClass: "pillWarning" },
  saran: { icon: "ri-lightbulb-line", accentClass: "msgToneMint", badgeClass: "pillSuccess" },
};

const TITLE_MAX = 120;
const BODY_MAX = 1000;

function formatAudienceSummary(row, t) {
  if (row.audience === "all") return t.messages.targetAll;
  if (row.audience === "role") {
    const roles = (row.audience_value || []).map((r) => t.messages.roleOptions[r] || r);
    return t.messages.targetRoles(roles);
  }
  const count = Array.isArray(row.audience_value) ? row.audience_value.length : row.recipients_count;
  return t.messages.targetUsers(count);
}

function MessagesTab({ lang = "id", refreshKey: parentRefreshKey = 0, onMutated }) {
  const t = getAdminText(lang);
  const toast = useToast();

  // Form state
  const [type, setType] = useState("pengumuman");
  const [level, setLevel] = useState("info");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState("all");
  const [selectedRoles, setSelectedRoles] = useState(["user"]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [expiresAt, setExpiresAt] = useState("");
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  // User picker state
  const [userSearch, setUserSearch] = useState("");
  const [userResults, setUserResults] = useState([]);
  const [searchingUsers, setSearchingUsers] = useState(false);

  // Dialog & submit state
  const [confirmSendOpen, setConfirmSendOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [itemToRevoke, setItemToRevoke] = useState(null);
  const [revoking, setRevoking] = useState(false);

  // History state
  const [page, setPage] = useState(1);
  const [localRefresh, setLocalRefresh] = useState(0);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
  const [summary, setSummary] = useState({ total_users: 0, admin_count: 0, user_count: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    adminApi
      .getAnnouncements(page, 10)
      .then((response) => {
        if (!cancelled) {
          const payload = response.data?.data || {};
          setItems(payload.items || []);
          setMeta(payload.meta || { current_page: 1, last_page: 1, per_page: 10, total: 0 });
          if (payload.summary) {
            setSummary(payload.summary);
          }
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(extractErrorMessage(err, t.messages.loadError));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [page, localRefresh, parentRefreshKey, t.messages.loadError]);

  useEffect(() => {
    if (audience !== "users") return undefined;
    const trimmed = userSearch.trim();
    if (!trimmed) return undefined;

    let cancelled = false;
    const timer = setTimeout(() => {
      setSearchingUsers(true);
      adminApi
        .getUsers({ search: trimmed, per_page: 8 })
        .then((response) => {
          if (!cancelled) {
            setUserResults(response.data?.data?.items || []);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setUserResults([]);
          }
        })
        .finally(() => {
          if (!cancelled) {
            setSearchingUsers(false);
          }
        });
    }, 260);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [audience, userSearch]);

  const estimatedRecipients = useMemo(() => {
    if (audience === "all") return summary.total_users;
    if (audience === "role") {
      let count = 0;
      if (selectedRoles.includes("user")) count += summary.user_count;
      if (selectedRoles.includes("admin")) count += summary.admin_count;
      return count;
    }
    return selectedUsers.length;
  }, [audience, selectedRoles, selectedUsers, summary]);

  const trimmedTitle = title.trim();
  const trimmedBody = body.trim();
  const canSubmit =
    trimmedTitle.length > 0 &&
    trimmedBody.length > 0 &&
    estimatedRecipients > 0 &&
    !sending;

  const toggleRole = (roleKey) => {
    setSelectedRoles((prev) =>
      prev.includes(roleKey) ? prev.filter((r) => r !== roleKey) : [...prev, roleKey]
    );
  };

  const addRecipientUser = (user) => {
    setSelectedUsers((prev) =>
      prev.some((u) => u.id === user.id) ? prev : [...prev, user]
    );
  };

  const removeRecipientUser = (userId) => {
    setSelectedUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  const handleOpenConfirmSend = (e) => {
    e.preventDefault();
    setFormError("");

    if (!trimmedTitle || !trimmedBody || estimatedRecipients <= 0) {
      setFormError(t.messages.validationRequired);
      return;
    }

    if (expiresAt) {
      const expDate = new Date(expiresAt);
      if (Number.isNaN(expDate.getTime()) || expDate.getTime() <= Date.now()) {
        setFormError(t.messages.validationExpires);
        return;
      }
    }

    setConfirmSendOpen(true);
  };

  const handleConfirmSend = async () => {
    setSending(true);
    setFormError("");
    setFieldErrors({});

    const payload = {
      type,
      title: trimmedTitle,
      body: trimmedBody,
      level,
      audience,
      audience_value:
        audience === "role"
          ? selectedRoles
          : audience === "users"
          ? selectedUsers.map((u) => u.id)
          : null,
      expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
    };

    try {
      const res = await adminApi.sendAnnouncement(payload);
      const sentCount = res.data?.data?.recipients_count ?? estimatedRecipients;
      setConfirmSendOpen(false);
      setTitle("");
      setBody("");
      setLevel("info");
      setExpiresAt("");
      setSelectedUsers([]);
      setUserSearch("");
      setUserResults([]);
      setPage(1);
      setLoading(true);
      setLocalRefresh((k) => k + 1);
      onMutated?.();

      toast.success(
        <span className={styles.toastNotiWrap}>
          <Noti expression="semangat" size={28} decorative />
          <span>{t.messages.sentSuccess(sentCount)}</span>
        </span>,
        4500
      );
    } catch (err) {
      setConfirmSendOpen(false);
      const rawErrors = err?.response?.data?.errors;
      if (rawErrors && typeof rawErrors === "object") {
        const mapped = {};
        Object.entries(rawErrors).forEach(([key, val]) => {
          const baseKey = key.split(".")[0];
          const firstMsg = Array.isArray(val) ? val[0] : String(val);
          if (!mapped[baseKey]) mapped[baseKey] = firstMsg;
        });
        setFieldErrors(mapped);
      }
      const msg = extractErrorMessage(err, t.messages.sendError);
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSending(false);
    }
  };

  const handleConfirmRevoke = async () => {
    if (!itemToRevoke) return;
    setRevoking(true);
    try {
      await adminApi.revokeAnnouncement(itemToRevoke.id);
      setItemToRevoke(null);
      setLoading(true);
      setLocalRefresh((k) => k + 1);
      onMutated?.();
      toast.success(t.messages.revokedSuccess);
    } catch (err) {
      toast.error(extractErrorMessage(err, t.messages.revokeError));
    } finally {
      setRevoking(false);
    }
  };

  const handlePageChange = (nextPage) => {
    setLoading(true);
    setError("");
    setPage(nextPage);
  };

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setLocalRefresh((k) => k + 1);
  };

  const isImportant = level === "penting";
  const previewMeta = TYPE_META[type] || TYPE_META.pengumuman;
  const previewAccentClass = isImportant ? styles.msgToneCoral : styles[previewMeta.accentClass];
  const previewBadgeClass = isImportant ? styles.pillDanger : styles[previewMeta.badgeClass];

  return (
    <div className={styles.stack} aria-label={t.messages.sectionAria}>
      <div className={styles.msgGrid}>
        {/* Form Kirim Pesan */}
        <section className={styles.card} aria-labelledby="admin-msg-form-heading">
          <div className={styles.cardHeader}>
            <div className={styles.cardTitleGroup}>
              <h2 id="admin-msg-form-heading" className={styles.cardTitle}>
                {t.messages.formHeading}
              </h2>
              <p className={styles.cardCaption}>{t.messages.formCaption}</p>
            </div>
          </div>

          <form onSubmit={handleOpenConfirmSend} className={styles.msgForm} noValidate>
            {formError && (
              <div className={styles.errorBox} role="alert">
                <span>{formError}</span>
              </div>
            )}

            {/* Pilihan 3 Jenis Pesan */}
            <fieldset className={styles.msgFieldset}>
              <legend className={styles.msgLabel}>{t.messages.typeLabel}</legend>
              <div className={styles.msgTypeGrid}>
                {Object.keys(TYPE_META).map((key) => {
                  const active = type === key;
                  const metaInfo = TYPE_META[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={active}
                      className={`${styles.msgTypeCard} ${styles[metaInfo.accentClass]} ${
                        active ? styles.msgTypeCardActive : ""
                      }`}
                      onClick={() => setType(key)}
                    >
                      <span className={styles.msgTypeIconWrap} aria-hidden="true">
                        <i className={metaInfo.icon} />
                      </span>
                      <span className={styles.msgTypeText}>
                        <strong>{t.messages.types[key].label}</strong>
                        <small>{t.messages.types[key].desc}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Judul */}
            <div className={styles.msgField}>
              <div className={styles.msgLabelRow}>
                <label htmlFor="admin-msg-title" className={styles.msgLabel}>
                  {t.messages.titleLabel}
                </label>
                <span className={styles.charCounter}>
                  {title.length}/{TITLE_MAX}
                </span>
              </div>
              <input
                id="admin-msg-title"
                type="text"
                className={styles.inputControl}
                style={{ width: "100%" }}
                maxLength={TITLE_MAX}
                placeholder={t.messages.titlePlaceholder}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  clearFieldError("title");
                }}
                aria-invalid={Boolean(fieldErrors.title)}
                required
              />
              {fieldErrors.title && (
                <span className={styles.msgFieldError} role="alert">
                  {fieldErrors.title}
                </span>
              )}
            </div>

            {/* Isi Pesan */}
            <div className={styles.msgField}>
              <div className={styles.msgLabelRow}>
                <label htmlFor="admin-msg-body" className={styles.msgLabel}>
                  {t.messages.bodyLabel}
                </label>
                <span className={styles.charCounter}>
                  {body.length}/{BODY_MAX}
                </span>
              </div>
              <textarea
                id="admin-msg-body"
                className={styles.textareaControl}
                rows={4}
                maxLength={BODY_MAX}
                placeholder={t.messages.bodyPlaceholder}
                value={body}
                onChange={(e) => {
                  setBody(e.target.value);
                  clearFieldError("body");
                }}
                aria-invalid={Boolean(fieldErrors.body)}
                required
              />
              {fieldErrors.body && (
                <span className={styles.msgFieldError} role="alert">
                  {fieldErrors.body}
                </span>
              )}
              <span className={styles.msgHint}>{t.messages.plainTextHint}</span>
            </div>

            {/* Tingkat & Kedaluwarsa */}
            <div className={styles.msgTwoCol}>
              <fieldset className={styles.msgFieldset}>
                <legend className={styles.msgLabel}>{t.messages.levelLabel}</legend>
                <div className={styles.levelGrid}>
                  <button
                    type="button"
                    aria-pressed={level === "info"}
                    className={`${styles.filterChip} ${
                      level === "info" ? styles.filterChipActive : ""
                    }`}
                    onClick={() => setLevel("info")}
                  >
                    {t.messages.levels.info}
                  </button>
                  <button
                    type="button"
                    aria-pressed={level === "penting"}
                    className={`${styles.filterChip} ${
                      level === "penting" ? styles.levelImportantActive : ""
                    }`}
                    onClick={() => setLevel("penting")}
                  >
                    {t.messages.levels.penting}
                  </button>
                </div>
              </fieldset>

              <div className={styles.msgField}>
                <label htmlFor="admin-msg-expires" className={styles.msgLabel}>
                  {t.messages.expiresLabel}
                </label>
                <input
                  id="admin-msg-expires"
                  type="datetime-local"
                  className={styles.inputControl}
                  style={{ width: "100%" }}
                  value={expiresAt}
                  onChange={(e) => {
                    setExpiresAt(e.target.value);
                    clearFieldError("expires_at");
                  }}
                  aria-invalid={Boolean(fieldErrors.expires_at)}
                />
                {fieldErrors.expires_at && (
                  <span className={styles.msgFieldError} role="alert">
                    {fieldErrors.expires_at}
                  </span>
                )}
                <span className={styles.msgHint}>{t.messages.expiresHint}</span>
              </div>
            </div>

            {/* Target Penerima */}
            <fieldset className={styles.msgFieldset}>
              <legend className={styles.msgLabel}>{t.messages.audienceLabel}</legend>
              <div className={styles.levelGrid}>
                {["all", "role", "users"].map((aud) => (
                  <button
                    key={aud}
                    type="button"
                    aria-pressed={audience === aud}
                    className={`${styles.filterChip} ${
                      audience === aud ? styles.filterChipActive : ""
                    }`}
                    onClick={() => setAudience(aud)}
                  >
                    {t.messages.audiences[aud]}
                  </button>
                ))}
              </div>

              {audience === "role" && (
                <div className={styles.roleCheckRow}>
                  {["user", "admin"].map((roleKey) => {
                    const checked = selectedRoles.includes(roleKey);
                    const count =
                      roleKey === "admin" ? summary.admin_count : summary.user_count;
                    return (
                      <label key={roleKey} className={styles.roleCheckItem}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleRole(roleKey)}
                        />
                        <span>
                          {t.messages.roleOptions[roleKey]} ({formatNumberId(count, 0, lang)})
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}

              {audience === "users" && (
                <div className={styles.userPicker}>
                  <label htmlFor="admin-msg-user-search" className={styles.srOnly}>
                    {t.messages.userSearchLabel}
                  </label>
                  <input
                    id="admin-msg-user-search"
                    type="search"
                    className={styles.inputControl}
                    style={{ width: "100%" }}
                    placeholder={t.messages.userSearchPlaceholder}
                    value={userSearch}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      setUserSearch(nextVal);
                      if (!nextVal.trim()) {
                        setUserResults([]);
                        setSearchingUsers(false);
                      }
                    }}
                  />

                  {selectedUsers.length > 0 && (
                    <div className={styles.selectedChips}>
                      {selectedUsers.map((u) => (
                        <span key={u.id} className={styles.selectedChip}>
                          <span>{u.name}</span>
                          <button
                            type="button"
                            className={styles.selectedChipRemove}
                            aria-label={t.messages.removeUserAria(u.name)}
                            onClick={() => removeRecipientUser(u.id)}
                          >
                            &times;
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className={styles.pickerStatus}>
                    {t.messages.selectedCount(selectedUsers.length)}
                  </div>

                  {userSearch.trim() ? (
                    <div className={styles.pickerResults}>
                      {searchingUsers ? (
                        <div className={styles.pickerHint}>{t.users.loading}</div>
                      ) : userResults.length === 0 ? (
                        <div className={styles.pickerHint}>{t.messages.userSearchEmpty}</div>
                      ) : (
                        userResults.map((u) => {
                          const picked = selectedUsers.some((s) => s.id === u.id);
                          return (
                            <button
                              key={u.id}
                              type="button"
                              className={`${styles.pickerItem} ${
                                picked ? styles.pickerItemPicked : ""
                              }`}
                              disabled={picked}
                              onClick={() => addRecipientUser(u)}
                            >
                              <div>
                                <strong>{u.name}</strong>
                                <span>{u.email}</span>
                              </div>
                              <i
                                className={picked ? "ri-check-line" : "ri-add-line"}
                                aria-hidden="true"
                              />
                            </button>
                          );
                        })
                      )}
                    </div>
                  ) : (
                    <span className={styles.msgHint}>{t.messages.userSearchHint}</span>
                  )}
                </div>
              )}
              {(fieldErrors.audience || fieldErrors.audience_value) && (
                <span className={styles.msgFieldError} role="alert">
                  {fieldErrors.audience_value || fieldErrors.audience}
                </span>
              )}
            </fieldset>

            <div className={styles.msgSubmitRow}>
              <span className={`${styles.pill} ${styles.pillSelf}`}>
                {t.messages.previewBadge(formatNumberId(estimatedRecipients, 0, lang))}
              </span>
              <button type="submit" className={styles.btnPrimary} disabled={!canSubmit}>
                <i className="ri-send-plane-2-line" aria-hidden="true" />
                <span>{sending ? t.messages.sendingBtn : t.messages.sendBtn}</span>
              </button>
            </div>
          </form>
        </section>

        {/* Pratinjau Kartu Notifikasi */}
        <aside className={styles.card} aria-labelledby="admin-msg-preview-heading">
          <div className={styles.cardHeader}>
            <div className={styles.cardTitleGroup}>
              <h2 id="admin-msg-preview-heading" className={styles.cardTitle}>
                {t.messages.previewHeading}
              </h2>
              <p className={styles.cardCaption}>{t.messages.previewCaption}</p>
            </div>
          </div>

          <div className={`${styles.previewCard} ${previewAccentClass}`}>
            <div className={styles.previewTopBar} aria-hidden="true" />
            <div className={styles.previewCardInner}>
              <span className={styles.previewIconWrap} aria-hidden="true">
                <i className={previewMeta.icon} />
              </span>
              <div className={styles.previewContent}>
                <div className={styles.previewMetaRow}>
                  <span className={`${styles.pill} ${previewBadgeClass}`}>
                    {t.messages.types[type].label}
                  </span>
                  {isImportant && (
                    <span className={`${styles.pill} ${styles.pillDanger}`}>
                      {t.messages.levels.penting}
                    </span>
                  )}
                </div>
                <strong className={styles.previewTitle}>
                  {trimmedTitle || t.messages.previewEmptyTitle}
                </strong>
                <p className={styles.previewBody}>
                  {trimmedBody || t.messages.previewEmptyBody}
                </p>
                <span className={styles.previewTime}>{t.messages.previewJustNow}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Tabel Riwayat Pesan */}
      <section className={styles.tableCard} aria-labelledby="admin-msg-history-heading">
        <div className={styles.tableCardHeader}>
          <div className={styles.cardTitleGroup}>
            <h2 id="admin-msg-history-heading" className={styles.cardTitle}>
              {t.messages.historyHeading}
            </h2>
            <p className={styles.cardCaption}>{t.messages.historyCaption}</p>
          </div>
          <span className={styles.paginationInfo}>
            {t.common.total} {formatNumberId(meta.total, 0, lang)} {t.common.itemLabels.messages}
          </span>
        </div>

        {loading && (
          <div className={styles.tableCardBodyPadded}>
            <LoadingSpinner text={t.messages.loading} />
          </div>
        )}

        {!loading && error && (
          <div className={styles.tableCardBodyPadded}>
            <div className={styles.errorBox} role="alert">
              <span>{error}</span>
              <button type="button" className={styles.btnOutline} onClick={handleRetry}>
                {t.common.retry}
              </button>
            </div>
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className={styles.tableCardBodyPadded}>
            <div className={styles.dashedEmpty}>
              <Noti expression="tidur" size={64} decorative />
              <h3 className={styles.dashedEmptyTitle}>{t.messages.emptyTitle}</h3>
              <p className={styles.dashedEmptyDesc}>{t.messages.emptyDesc}</p>
            </div>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>{t.messages.cols.type}</th>
                    <th>{t.messages.cols.title}</th>
                    <th>{t.messages.cols.target}</th>
                    <th>{t.messages.cols.stats}</th>
                    <th>{t.messages.cols.date}</th>
                    <th>{t.messages.cols.status}</th>
                    <th>{t.messages.cols.action}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((row) => {
                    const rowMeta = TYPE_META[row.type] || TYPE_META.pengumuman;
                    const rowBadgeCls =
                      row.level === "penting" ? styles.pillDanger : styles[rowMeta.badgeClass];
                    const statusCls =
                      row.status === "active"
                        ? styles.pillSuccess
                        : row.status === "revoked"
                        ? styles.pillDanger
                        : styles.pillMuted;

                    return (
                      <tr key={row.id}>
                        <td data-label={t.messages.cols.type}>
                          <span className={`${styles.pill} ${rowBadgeCls}`}>
                            <i className={rowMeta.icon} aria-hidden="true" />
                            <span>{t.messages.types[row.type]?.label || row.type}</span>
                          </span>
                        </td>
                        <td data-label={t.messages.cols.title} className={styles.primaryCell}>
                          <div className={styles.msgHistoryTitleCell}>
                            <strong>{row.title}</strong>
                            {row.level === "penting" && (
                              <span className={`${styles.pill} ${styles.pillDanger}`}>
                                {t.messages.levels.penting}
                              </span>
                            )}
                          </div>
                        </td>
                        <td data-label={t.messages.cols.target}>
                          {formatAudienceSummary(row, t)}
                        </td>
                        <td data-label={t.messages.cols.stats}>
                          {t.messages.statsValue(
                            formatNumberId(row.recipients_count, 0, lang),
                            formatNumberId(row.read_count, 0, lang)
                          )}
                        </td>
                        <td data-label={t.messages.cols.date}>
                          {formatDateTimeId(row.created_at, lang)}
                        </td>
                        <td data-label={t.messages.cols.status}>
                          <span className={`${styles.pill} ${statusCls}`}>
                            {t.messages.statusLabels[row.status] || row.status}
                          </span>
                        </td>
                        <td data-label={t.messages.cols.action}>
                          {row.status === "active" ? (
                            <button
                              type="button"
                              className={styles.btnDangerOutline}
                              aria-label={t.messages.revokeAria(row.title)}
                              onClick={() => setItemToRevoke(row)}
                            >
                              {t.messages.revokeBtn}
                            </button>
                          ) : (
                            <span className={styles.textMuted}>—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <AdminPagination
              lang={lang}
              meta={meta}
              itemLabel={t.common.itemLabels.messages}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </section>

      <ConfirmDialog
        open={confirmSendOpen}
        title={t.messages.confirmSendTitle}
        message={t.messages.confirmSendMessage(
          formatNumberId(estimatedRecipients, 0, lang),
          trimmedTitle
        )}
        cancelLabel={t.common.cancel}
        confirmLabel={sending ? t.messages.sendingBtn : t.messages.confirmSendBtn}
        loading={sending}
        icon="ri-send-plane-2-line"
        tone="primary"
        onCancel={() => {
          if (!sending) setConfirmSendOpen(false);
        }}
        onConfirm={handleConfirmSend}
      />

      <ConfirmDialog
        open={itemToRevoke !== null}
        title={t.messages.confirmRevokeTitle}
        message={t.messages.confirmRevokeMessage(itemToRevoke?.title || "")}
        cancelLabel={t.common.cancel}
        confirmLabel={revoking ? t.messages.revokingBtn : t.messages.confirmRevokeBtn}
        loading={revoking}
        onCancel={() => {
          if (!revoking) setItemToRevoke(null);
        }}
        onConfirm={handleConfirmRevoke}
      />
    </div>
  );
}

export default MessagesTab;
