import { useEffect, useState } from "react";
import LoadingSpinner from "../components/LoadingSpinner";
import AdminPagination from "./AdminPagination";
import styles from "./AdminDashboard.module.css";
import { adminApi, extractErrorMessage, formatDateTimeId, formatNumberId } from "./adminApi";

function renderLogDescription(log) {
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
    return `Peran terakhir: ${meta.role || "-"}${meta.target_email ? ` (${meta.target_email})` : ""}`;
  }
  return "-";
}

function LogsTab({ refreshKey }) {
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
          setError(extractErrorMessage(err, "Gagal memuat log aktivitas admin."));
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
  }, [page, refreshKey, localRefresh]);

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
    <section className={styles.tableCard} aria-label="Log Aktivitas Admin">
      <div className={styles.tableCardHeader}>
        <div className={styles.cardTitleGroup}>
          <h2 className={styles.cardTitle}>Riwayat Tindakan Admin</h2>
          <p className={styles.cardCaption}>Audit perubahan peran dan penghapusan akun pengguna</p>
        </div>
        <span className={styles.paginationInfo}>Total {formatNumberId(meta.total)} catatan</span>
      </div>

      {loading && (
        <div className={styles.tableCardBodyPadded}>
          <LoadingSpinner text="Memuat log aktivitas..." />
        </div>
      )}

      {!loading && error && (
        <div className={styles.tableCardBodyPadded}>
          <div className={styles.errorBox} role="alert">
            <span>{error}</span>
            <button type="button" className={styles.btnOutline} onClick={handleRetry}>
              Coba lagi
            </button>
          </div>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className={styles.tableCardBodyPadded}>
          <div className={styles.dashedEmpty}>
            <span className={styles.dashedEmptyIcon} aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <circle cx="12" cy="14" r="3" />
                <polyline points="12 12.8 12 14 13 14.5" />
              </svg>
            </span>
            <h3 className={styles.dashedEmptyTitle}>Belum ada log aktivitas</h3>
            <p className={styles.dashedEmptyDesc}>
              Perubahan peran dan penghapusan pengguna oleh admin akan tercatat di sini.
            </p>
          </div>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Admin</th>
                  <th>Tindakan</th>
                  <th>Sasaran</th>
                  <th>Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {items.map((log) => (
                  <tr key={log.id}>
                    <td data-label="Waktu">{formatDateTimeId(log.created_at)}</td>
                    <td data-label="Admin">{log.admin_name}</td>
                    <td data-label="Tindakan">
                      <span
                        className={`${styles.pill} ${
                          log.action === "delete_user" ? styles.pillDanger : styles.pillInfo
                        }`}
                      >
                        {log.action_label}
                      </span>
                    </td>
                    <td data-label="Sasaran">
                      <strong>{log.target_name}</strong>
                    </td>
                    <td data-label="Keterangan">{renderLogDescription(log)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <AdminPagination
            meta={meta}
            itemLabel="catatan"
            onPageChange={handlePageChange}
          />
        </>
      )}
    </section>
  );
}

export default LogsTab;
