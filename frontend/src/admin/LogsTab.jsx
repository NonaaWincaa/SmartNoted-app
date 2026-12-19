import { useEffect, useState } from "react";
import LoadingSpinner from "../components/LoadingSpinner";
import Noti from "../components/Noti";
import AdminPagination from "./AdminPagination";
import styles from "./AdminDashboard.module.css";
import { adminApi, extractErrorMessage, formatDateTimeId, formatNumberId } from "./adminApi";
import { getAdminText } from "./adminTranslations";

function renderLogDescription(log, t) {
  const meta = log.meta || {};
  if (log.action === "update_role") {
    return (
      <span className={styles.logTransition}>
        <span className={`${styles.pill} ${styles.pillMuted}`}>{meta.old_role || "-"}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        </svg>
        <span className={`${styles.pill} ${styles.pillInfo}`}>{meta.new_role || "-"}</span>
      </span>
    );
  }
  if (log.action === "delete_user") {
    return t.logs.lastRole(meta.role, meta.target_email);
  }
  if (log.action === "send_announcement" || log.action === "revoke_announcement") {
    const typeLabel = t.messages.types[meta.type]?.label || meta.type || "-";
    return t.logs.announcementMeta(typeLabel, meta.recipients_count ?? 0);
  }
  return "-";
}

function LogsTab({ lang = "id", refreshKey }) {
  const t = getAdminText(lang);
  const [page, setPage] = useState(1);
  const [localRefresh, setLocalRefresh] = useState(0);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    adminApi
      .getLogs(page, 10)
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
          setError(extractErrorMessage(err, t.logs.loadError));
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
  }, [page, refreshKey, localRefresh, t.logs.loadError]);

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

  return (
    <section className={styles.tableCard} aria-label={t.logs.sectionAria}>
      <div className={styles.tableCardHeader}>
        <div className={styles.cardTitleGroup}>
          <h2 className={styles.cardTitle}>{t.logs.heading}</h2>
          <p className={styles.cardCaption}>{t.logs.caption}</p>
        </div>
        <span className={styles.paginationInfo}>
          {t.logs.totalRecords(formatNumberId(meta.total, 0, lang))}
        </span>
      </div>

      {loading && (
        <div className={styles.tableCardBodyPadded}>
          <LoadingSpinner text={t.logs.loading} />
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
            <h3 className={styles.dashedEmptyTitle}>{t.logs.emptyTitle}</h3>
            <p className={styles.dashedEmptyDesc}>{t.logs.emptyDesc}</p>
          </div>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <>
          <div className={`${styles.tableWrap} ${styles.logsTableWrap}`}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{t.logs.cols.time}</th>
                  <th>{t.logs.cols.admin}</th>
                  <th>{t.logs.cols.action}</th>
                  <th>{t.logs.cols.target}</th>
                  <th>{t.logs.cols.description}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((log) => (
                  <tr key={log.id}>
                    <td data-label={t.logs.cols.time}>{formatDateTimeId(log.created_at, lang)}</td>
                    <td data-label={t.logs.cols.admin}>{log.admin_name}</td>
                    <td data-label={t.logs.cols.action}>
                      <span
                        className={`${styles.pill} ${
                          log.action === "delete_user" ? styles.pillDanger : styles.pillInfo
                        }`}
                      >
                        {t.logs.actionLabels[log.action] || log.action_label}
                      </span>
                    </td>
                    <td data-label={t.logs.cols.target}>
                      <strong>{log.target_name}</strong>
                    </td>
                    <td data-label={t.logs.cols.description}>{renderLogDescription(log, t)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <AdminPagination
            lang={lang}
            meta={meta}
            itemLabel={t.common.itemLabels.logs}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </section>
  );
}

export default LogsTab;
