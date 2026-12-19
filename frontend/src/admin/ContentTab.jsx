import { useEffect, useRef, useState } from "react";
import LoadingSpinner from "../components/LoadingSpinner";
import Noti from "../components/Noti";
import AdminPagination from "./AdminPagination";
import styles from "./AdminDashboard.module.css";
import {
  adminApi,
  extractErrorMessage,
  formatDateTimeId,
  formatNumberId,
  formatStorageBytes,
  getInitials,
} from "./adminApi";
import { getAdminText } from "./adminTranslations";

const SUBTAB_KEYS = ["kalender", "cloud", "kolaborasi"];

const PRIORITY_CLASSES = {
  high: styles.pillDanger,
  medium: styles.pillWarning,
  low: styles.pillMuted,
};

function ContentTypeIcon({ module }) {
  if (module === "kalender") {
    return (
      <span className={styles.contentIconWrap} aria-hidden="true">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      </span>
    );
  }
  if (module === "cloud") {
    return (
      <span className={styles.contentIconWrap} aria-hidden="true">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
          <polyline points="13 2 13 9 20 9" />
        </svg>
      </span>
    );
  }
  return (
    <span className={styles.contentIconWrap} aria-hidden="true">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    </span>
  );
}

function EyeIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

/**
 * Modal detail metadata read-only (tanpa isi catatan tugas atau pesan chat).
 */
function ContentInspectModal({ item, module, lang = "id", onClose }) {
  const t = getAdminText(lang);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!item) return undefined;
    closeBtnRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const priorityLabel = t.content.priority[item.priority] || t.content.priority.medium;

  return (
    <div className={styles.modalBackdrop} onClick={onClose}>
      <div
        className={styles.modalDialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="content-inspect-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.modalHeader}>
          <span className={`${styles.modalIcon} ${styles.modalIconInfo}`} aria-hidden="true">
            <EyeIcon />
          </span>
          <h2 id="content-inspect-title" className={styles.modalTitle}>
            {t.content.modalTitle}
          </h2>
        </div>

        <div className={styles.detailList}>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>{t.content.modalFields.title}</span>
            <span className={styles.detailValue}>{item.title}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>{t.content.modalFields.owner}</span>
            <span className={styles.detailValue}>
              {item.owner?.name || "-"} {item.owner?.email ? `(${item.owner.email})` : ""}
            </span>
          </div>

          {module === "kalender" && (
            <>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>{t.content.modalFields.priority}</span>
                <span className={styles.detailValue}>{priorityLabel}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>{t.content.modalFields.schedule}</span>
                <span className={styles.detailValue}>
                  {item.date || "-"}{item.time ? ` · ${item.time}` : ""}
                </span>
              </div>
            </>
          )}

          {module === "cloud" && (
            <>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>{t.content.modalFields.fileType}</span>
                <span className={styles.detailValue}>{item.type}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>{t.content.modalFields.size}</span>
                <span className={styles.detailValue}>
                  {item.size_bytes > 0 ? formatStorageBytes(item.size_bytes, lang) : item.size_label || "0 MB"}
                </span>
              </div>
            </>
          )}

          {module === "kolaborasi" && (
            <>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>{t.content.modalFields.roomCode}</span>
                <span className={styles.detailValue}>{item.meeting_code}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>{t.content.modalFields.status}</span>
                <span className={styles.detailValue}>
                  {item.is_active ? t.content.statusActive : t.content.statusInactive}
                </span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>{t.content.modalFields.membersCount}</span>
                <span className={styles.detailValue}>{formatNumberId(item.members_count, 0, lang)}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>{t.content.modalFields.lastMessage}</span>
                <span className={styles.detailValue}>
                  {item.last_message_at ? formatDateTimeId(item.last_message_at, lang) : t.content.noMessages}
                </span>
              </div>
            </>
          )}

          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>{t.content.modalFields.created}</span>
            <span className={styles.detailValue}>{formatDateTimeId(item.created_at, lang)}</span>
          </div>
        </div>

        <p className={styles.cardCaption} style={{ marginBottom: "16px" }}>
          {t.content.modalPrivacyNote}
        </p>

        <div className={styles.modalActions}>
          <button ref={closeBtnRef} type="button" className={styles.btnPrimary} onClick={onClose}>
            {t.common.close}
          </button>
        </div>
      </div>
    </div>
  );
}

function ContentTab({ lang = "id", subtab, refreshKey: parentRefreshKey = 0, onSubtabChange }) {
  const t = getAdminText(lang);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [localRefreshKey, setLocalRefreshKey] = useState(0);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [inspectedItem, setInspectedItem] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== debouncedSearch) {
        setLoading(true);
        setError("");
        setDebouncedSearch(searchInput);
        setPage(1);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, debouncedSearch]);

  useEffect(() => {
    let cancelled = false;

    adminApi
      .getContent(subtab, page, 10, debouncedSearch)
      .then((response) => {
        if (!cancelled) {
          const payload = response.data?.data || {};
          setItems(payload.items || []);
          setMeta(payload.meta || { current_page: 1, last_page: 1, per_page: 10, total: 0 });
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(extractErrorMessage(err, t.content.loadError));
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
  }, [subtab, page, debouncedSearch, localRefreshKey, parentRefreshKey, t.content.loadError]);

  const handleSubtabSelect = (nextSubtab) => {
    if (nextSubtab === subtab) return;
    setLoading(true);
    setError("");
    setPage(1);
    setInspectedItem(null);
    onSubtabChange(nextSubtab);
  };

  const handlePageChange = (nextPage) => {
    setLoading(true);
    setError("");
    setPage(nextPage);
  };

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setLocalRefreshKey((k) => k + 1);
  };

  const activeLabel = t.content.subtabs[subtab] || subtab;

  return (
    <section className={styles.tableCard} aria-label={t.content.sectionAria}>
      <div className={styles.tableCardHeader}>
        <div className={styles.toolbar} style={{ width: "100%" }}>
          <div className={styles.filterGroup} role="group" aria-label={t.content.subtabsAria}>
            {SUBTAB_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                className={`${styles.filterChip} ${subtab === key ? styles.filterChipActive : ""}`}
                onClick={() => handleSubtabSelect(key)}
                aria-pressed={subtab === key}
              >
                {t.content.subtabs[key]}
              </button>
            ))}
          </div>

          <div className={styles.toolbarRight}>
            <span className={styles.paginationInfo}>
              {t.content.totalReadOnly(formatNumberId(meta.total, 0, lang))}
            </span>
            <div className={styles.searchWrap}>
              <label htmlFor="admin-content-search" className={styles.srOnly}>
                {t.content.searchLabel}
              </label>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.searchIcon} aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                id="admin-content-search"
                type="search"
                className={`${styles.inputControl} ${styles.inputControlWithIcon}`}
                placeholder={t.content.searchPlaceholder}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {loading && (
        <div className={styles.tableCardBodyPadded}>
          <LoadingSpinner text={t.content.loading} />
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
            <Noti expression={debouncedSearch ? "bingung" : "tidur"} size={64} decorative />
            <h3 className={styles.dashedEmptyTitle}>{t.content.emptyTitle}</h3>
            <p className={styles.dashedEmptyDesc}>
              {debouncedSearch
                ? t.content.emptySearchDesc(activeLabel, debouncedSearch)
                : t.content.emptyDesc(activeLabel)}
            </p>
            {debouncedSearch && (
              <button
                type="button"
                className={styles.btnOutline}
                style={{ marginTop: "14px" }}
                onClick={() => {
                  setLoading(true);
                  setSearchInput("");
                  setDebouncedSearch("");
                  setPage(1);
                }}
              >
                {t.content.resetSearch}
              </button>
            )}
          </div>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <>
          <div className={styles.tableWrap}>
            {subtab === "kalender" && (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>{t.content.cols.title}</th>
                    <th>{t.content.cols.owner}</th>
                    <th>{t.content.cols.priority}</th>
                    <th>{t.content.cols.created}</th>
                    <th>{t.content.cols.action}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => {
                    const pCls = PRIORITY_CLASSES[item.priority] || PRIORITY_CLASSES.medium;
                    const pLabel = t.content.priority[item.priority] || t.content.priority.medium;
                    return (
                      <tr key={item.id}>
                        <td data-label={t.content.cols.title} className={styles.primaryCell}>
                          <div className={styles.identityCell}>
                            <ContentTypeIcon module="kalender" />
                            <strong>{item.title}</strong>
                          </div>
                        </td>
                        <td data-label={t.content.cols.owner}>
                          <div className={styles.identityCell}>
                            <span className={`${styles.avatar} ${styles.avatarSm}`} aria-hidden="true">
                              {getInitials(item.owner?.name)}
                            </span>
                            <span>{item.owner?.name || "-"}</span>
                          </div>
                        </td>
                        <td data-label={t.content.cols.priority}>
                          <span className={`${styles.pill} ${pCls}`}>{pLabel}</span>
                        </td>
                        <td data-label={t.content.cols.created}>{formatDateTimeId(item.created_at, lang)}</td>
                        <td data-label={t.content.cols.action}>
                          <button
                            type="button"
                            className={styles.btnIcon}
                            onClick={() => setInspectedItem(item)}
                            aria-label={t.content.viewDetailAria(item.title)}
                            title={t.content.viewDetailTitle}
                          >
                            <EyeIcon />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            {subtab === "cloud" && (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>{t.content.cols.title}</th>
                    <th>{t.content.cols.owner}</th>
                    <th>{t.content.cols.type}</th>
                    <th>{t.content.cols.size}</th>
                    <th>{t.content.cols.created}</th>
                    <th>{t.content.cols.action}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td data-label={t.content.cols.title} className={styles.primaryCell}>
                        <div className={styles.identityCell}>
                          <ContentTypeIcon module="cloud" />
                          <strong>{item.title}</strong>
                        </div>
                      </td>
                      <td data-label={t.content.cols.owner}>
                        <div className={styles.identityCell}>
                          <span className={`${styles.avatar} ${styles.avatarSm}`} aria-hidden="true">
                            {getInitials(item.owner?.name)}
                          </span>
                          <span>{item.owner?.name || "-"}</span>
                        </div>
                      </td>
                      <td data-label={t.content.cols.type}>
                        <span className={`${styles.pill} ${styles.pillMuted}`}>{item.type}</span>
                      </td>
                      <td data-label={t.content.cols.size}>
                        {item.size_bytes > 0 ? formatStorageBytes(item.size_bytes, lang) : item.size_label || "0 MB"}
                      </td>
                      <td data-label={t.content.cols.created}>{formatDateTimeId(item.created_at, lang)}</td>
                      <td data-label={t.content.cols.action}>
                        <button
                          type="button"
                          className={styles.btnIcon}
                          onClick={() => setInspectedItem(item)}
                          aria-label={t.content.viewDetailAria(item.title)}
                          title={t.content.viewDetailTitle}
                        >
                          <EyeIcon />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {subtab === "kolaborasi" && (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>{t.content.cols.roomTitle}</th>
                    <th>{t.content.cols.owner}</th>
                    <th>{t.content.cols.status}</th>
                    <th>{t.content.cols.members}</th>
                    <th>{t.content.cols.lastMessage}</th>
                    <th>{t.content.cols.action}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td data-label={t.content.cols.roomTitle} className={styles.primaryCell}>
                        <div className={styles.identityCell}>
                          <ContentTypeIcon module="kolaborasi" />
                          <strong>{item.title}</strong>
                        </div>
                      </td>
                      <td data-label={t.content.cols.owner}>
                        <div className={styles.identityCell}>
                          <span className={`${styles.avatar} ${styles.avatarSm}`} aria-hidden="true">
                            {getInitials(item.owner?.name)}
                          </span>
                          <span>{item.owner?.name || "-"}</span>
                        </div>
                      </td>
                      <td data-label={t.content.cols.status}>
                        <span
                          className={`${styles.pill} ${
                            item.is_active ? styles.pillSuccess : styles.pillMuted
                          }`}
                        >
                          <span className={styles.statusDot} aria-hidden="true" />
                          {item.is_active ? t.content.statusActive : t.content.statusInactive}
                        </span>
                      </td>
                      <td data-label={t.content.cols.members}>{formatNumberId(item.members_count, 0, lang)}</td>
                      <td data-label={t.content.cols.lastMessage}>
                        {item.last_message_at ? formatDateTimeId(item.last_message_at, lang) : t.content.noMessages}
                      </td>
                      <td data-label={t.content.cols.action}>
                        <button
                          type="button"
                          className={styles.btnIcon}
                          onClick={() => setInspectedItem(item)}
                          aria-label={t.content.viewDetailAria(item.title)}
                          title={t.content.viewDetailTitle}
                        >
                          <EyeIcon />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <AdminPagination
            lang={lang}
            meta={meta}
            itemLabel={t.common.itemLabels.items}
            onPageChange={handlePageChange}
          />
        </>
      )}

      <ContentInspectModal
        lang={lang}
        item={inspectedItem}
        module={subtab}
        onClose={() => setInspectedItem(null)}
      />
    </section>
  );
}

export default ContentTab;
