import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import styles from "./AdminDashboard.module.css";
import { adminApi, extractErrorMessage, formatDateTimeId, formatNumberId } from "./adminApi";

function formatLogDescription(log) {
  const meta = log.meta || {};
  if (log.action === "update_role") {
    return `${meta.old_role || "-"} -> ${meta.new_role || "-"}`;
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
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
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
          setMeta(payload.meta || { current_page: 1, last_page: 1, total: 0 });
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
    <section className={styles.card} aria-label="Log Aktivitas Admin">
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>Riwayat Tindakan Admin</h2>
        <span className={styles.paginationInfo}>Total {formatNumberId(meta.total)} catatan</span>
      </div>

      {loading && <LoadingSpinner text="Memuat log aktivitas..." />}

      {!loading && error && (
        <div className={styles.errorBox} role="alert">
          <span>{error}</span>
          <button type="button" className={styles.btnOutline} onClick={handleRetry}>
            Coba lagi
          </button>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <EmptyState
          title="Belum ada log aktivitas"
          description="Perubahan peran dan penghapusan pengguna oleh admin akan tercatat di sini."
        />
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
                    <td data-label="Keterangan">{formatLogDescription(log)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.pagination}>
            <span className={styles.paginationInfo}>
              Halaman {meta.current_page} dari {meta.last_page}
            </span>
            <div className={styles.paginationButtons}>
              <button
                type="button"
                className={styles.btnOutline}
                disabled={meta.current_page <= 1}
                onClick={() => handlePageChange(Math.max(1, page - 1))}
              >
                Sebelumnya
              </button>
              <button
                type="button"
                className={styles.btnOutline}
                disabled={meta.current_page >= meta.last_page}
                onClick={() => handlePageChange(page + 1)}
              >
                Berikutnya
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export default LogsTab;
