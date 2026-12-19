import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import { useToast } from "../components/Toast";
import AdminConfirmDialog from "./AdminConfirmDialog";
import AdminPagination from "./AdminPagination";
import styles from "./AdminDashboard.module.css";
import {
  adminApi,
  extractErrorMessage,
  formatRelativeTime,
  formatStorageBytes,
  getInitials,
  getStoredCurrentUser,
  isRecentlyActive,
} from "./adminApi";
import { getAdminText } from "./adminTranslations";

const FILTER_KEYS = ["all", "admin", "cloud_near_full", "not_started"];

function UsersTab({
  lang = "id",
  filter,
  search,
  refreshKey: parentRefreshKey = 0,
  onFilterChange,
  onSearchChange,
  onMutated,
}) {
  const t = getAdminText(lang);
  const toast = useToast();
  const currentUser = getStoredCurrentUser();

  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [page, setPage] = useState(1);
  const [localRefreshKey, setLocalRefreshKey] = useState(0);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
  const [adminCount, setAdminCount] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingRoleId, setUpdatingRoleId] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (search !== debouncedSearch) {
        setLoading(true);
        setError("");
        setDebouncedSearch(search);
        setPage(1);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [search, debouncedSearch]);

  useEffect(() => {
    let cancelled = false;

    adminApi
      .getUsers({
        search: debouncedSearch || undefined,
        filter,
        page,
        per_page: 10,
      })
      .then((response) => {
        if (!cancelled) {
          const payload = response.data?.data || {};
          setItems(payload.items || []);
          setMeta(payload.meta || { current_page: 1, last_page: 1, per_page: 10, total: 0 });
          setAdminCount(Number(payload.summary?.admin_count ?? 1));
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(extractErrorMessage(err, t.users.loadError));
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
  }, [debouncedSearch, filter, page, localRefreshKey, parentRefreshKey, t.users.loadError]);

  const handleFilterClick = (nextFilter) => {
    if (nextFilter === filter) return;
    setLoading(true);
    setError("");
    setPage(1);
    onFilterChange(nextFilter);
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

  const handleRoleChange = async (user, nextRole) => {
    if (nextRole === user.role) return;
    setUpdatingRoleId(user.id);
    try {
      await adminApi.updateUserRole(user.id, nextRole);
      toast.success(t.users.roleUpdated(user.name, nextRole));
      setLoading(true);
      setLocalRefreshKey((k) => k + 1);
      onMutated?.();
    } catch (err) {
      toast.error(extractErrorMessage(err, t.users.roleUpdateError));
    } finally {
      setUpdatingRoleId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    setDeleting(true);
    try {
      await adminApi.deleteUser(userToDelete.id);
      toast.success(t.users.deletedSuccess(userToDelete.name));
      const nextPage = items.length === 1 && page > 1 ? page - 1 : page;
      setUserToDelete(null);
      setLoading(true);
      if (nextPage !== page) {
        setPage(nextPage);
      } else {
        setLocalRefreshKey((k) => k + 1);
      }
      onMutated?.();
    } catch (err) {
      toast.error(extractErrorMessage(err, t.users.deleteError));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className={styles.tableCard} aria-label={t.users.sectionAria}>
      <div className={styles.tableCardHeader}>
        <div className={styles.toolbar} style={{ width: "100%" }}>
          <div className={styles.filterGroup} role="group" aria-label={t.users.filterGroupAria}>
            {FILTER_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                className={`${styles.filterChip} ${filter === key ? styles.filterChipActive : ""}`}
                onClick={() => handleFilterClick(key)}
                aria-pressed={filter === key}
              >
                {t.users.filters[key]}
              </button>
            ))}
          </div>

          <div className={styles.searchWrap}>
            <label htmlFor="admin-users-search" className={styles.srOnly}>
              {t.users.searchLabel}
            </label>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.searchIcon} aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              id="admin-users-search"
              type="search"
              className={`${styles.inputControl} ${styles.inputControlWithIcon}`}
              placeholder={t.users.searchPlaceholder}
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        </div>
      </div>

      {loading && (
        <div className={styles.tableCardBodyPadded}>
          <LoadingSpinner text={t.users.loading} />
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
          <EmptyState
            title={t.users.emptyTitle}
            description={t.users.emptyDesc}
            actionLabel={filter !== "all" || search ? t.users.resetFilter : undefined}
            onAction={
              filter !== "all" || search
                ? () => {
                    setLoading(true);
                    setError("");
                    onFilterChange("all");
                    onSearchChange("");
                    setDebouncedSearch("");
                    setPage(1);
                  }
                : undefined
            }
          />
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{t.users.cols.user}</th>
                  <th>{t.users.cols.role}</th>
                  <th>{t.users.cols.lastActive}</th>
                  <th>{t.users.cols.cloudUsage}</th>
                  <th>{t.users.cols.actions}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((user) => {
                  const isSelf = currentUser && Number(currentUser.id) === Number(user.id);
                  const isLastAdmin = user.role === "admin" && adminCount <= 1;
                  const protectReason = isSelf
                    ? t.users.protectSelf
                    : isLastAdmin
                    ? t.users.protectLastAdmin
                    : "";
                  const actionDisabled = Boolean(isSelf || isLastAdmin);
                  const usedPct = Math.min(100, Math.max(0, Number(user.cloud_used_percent || 0)));
                  const nearFull = Number(user.cloud_used_percent) >= 90;
                  const lastActiveLabel = formatRelativeTime(user.last_active_at, lang);
                  const isJustNow = isRecentlyActive(user.last_active_at);
                  const neverActive = !user.last_active_at;

                  return (
                    <tr key={user.id} className={isSelf ? styles.selfRow : undefined}>
                      <td data-label={t.users.cols.user} className={styles.userCell}>
                        <div className={styles.identityCell}>
                          <span className={styles.avatar} aria-hidden="true">
                            {getInitials(user.name)}
                          </span>
                          <div style={{ minWidth: 0 }}>
                            <div className={styles.userNameRow}>
                              <span className={styles.userName}>{user.name}</span>
                              {isSelf && (
                                <span className={`${styles.pill} ${styles.pillSelf}`}>
                                  {t.users.youTag}
                                </span>
                              )}
                            </div>
                            <div className={styles.userEmail}>{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td data-label={t.users.cols.role}>
                        <span
                          className={`${styles.pill} ${
                            user.role === "admin" ? styles.pillInfo : styles.pillMuted
                          }`}
                        >
                          {user.role === "admin" ? t.common.roleAdmin : t.common.roleUser}
                        </span>
                      </td>
                      <td data-label={t.users.cols.lastActive}>
                        {isJustNow ? (
                          <span className={`${styles.pill} ${styles.pillSuccess}`}>
                            <span className={styles.statusDot} aria-hidden="true" />
                            {lastActiveLabel}
                          </span>
                        ) : (
                          <span className={neverActive ? styles.textMuted : undefined}>
                            {lastActiveLabel}
                          </span>
                        )}
                      </td>
                      <td data-label={t.users.cols.cloudUsage}>
                        <div className={styles.storageCell}>
                          <div className={styles.storageTextRow}>
                            <span>{formatStorageBytes(user.cloud_used_bytes, lang)}</span>
                            {nearFull && (
                              <span className={`${styles.pill} ${styles.pillWarning}`}>
                                {t.users.nearFull}
                              </span>
                            )}
                          </div>
                          <div className={styles.storageTrack} aria-hidden="true">
                            <div
                              className={`${styles.storageFill} ${nearFull ? styles.storageFillWarn : ""}`}
                              style={{ width: `${usedPct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td data-label={t.users.cols.actions}>
                        <div className={styles.actionsCell}>
                          <div className={styles.actionSelectWrap}>
                            <label htmlFor={`role-select-${user.id}`} className={styles.actionSelectLabel}>
                              {t.users.changeRoleLabel}
                            </label>
                            <select
                              id={`role-select-${user.id}`}
                              aria-label={t.users.changeRoleAria(user.name)}
                              className={styles.selectControl}
                              value={user.role}
                              disabled={actionDisabled || updatingRoleId === user.id}
                              title={protectReason || t.users.changeRoleAria(user.name)}
                              onChange={(e) => handleRoleChange(user, e.target.value)}
                            >
                              <option value="user">{t.common.roleUser}</option>
                              <option value="admin">{t.common.roleAdmin}</option>
                            </select>
                          </div>

                          <button
                            type="button"
                            className={styles.btnDangerOutline}
                            disabled={actionDisabled}
                            aria-label={t.users.deleteAria(user.name)}
                            title={protectReason || t.users.deleteAria(user.name)}
                            onClick={() => setUserToDelete(user)}
                          >
                            {t.users.deleteLabel}
                          </button>
                        </div>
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
            itemLabel={t.common.itemLabels.users}
            onPageChange={handlePageChange}
          />
        </>
      )}

      <AdminConfirmDialog
        lang={lang}
        open={userToDelete !== null}
        userName={userToDelete?.name}
        loading={deleting}
        onCancel={() => setUserToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}

export default UsersTab;
