import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import AdminPagination from "./AdminPagination";
import styles from "./AdminDashboard.module.css";
import { adminApi, extractErrorMessage, formatDateTimeId, formatNumberId, formatStorageBytes } from "./adminApi";

const SUBTABS = [
  { key: "kalender", label: "Kalender" },
  { key: "cloud", label: "Cloud" },
  { key: "kolaborasi", label: "Kolaborasi" },
];

const PRIORITY_LABELS = {
  high: { label: "Tinggi", cls: styles.pillDanger },
  medium: { label: "Sedang", cls: styles.pillWarning },
  low: { label: "Rendah", cls: styles.pillMuted },
};

function ContentTab({ subtab, refreshKey: parentRefreshKey = 0, onSubtabChange }) {
  const [page, setPage] = useState(1);
  const [localRefreshKey, setLocalRefreshKey] = useState(0);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    adminApi
      .getContent(subtab, page, 10)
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
          setError(extractErrorMessage(err, "Gagal memuat konten modul."));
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
  }, [subtab, page, localRefreshKey, parentRefreshKey]);

  const handleSubtabSelect = (nextSubtab) => {
    if (nextSubtab === subtab) return;
    setLoading(true);
    setError("");
    setPage(1);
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

  const activeLabel = SUBTABS.find((t) => t.key === subtab)?.label || subtab;

  return (
    <section className={styles.tableCard} aria-label="Moderasi Konten Modul">
      <div className={styles.tableCardHeader}>
        <div className={styles.segmentedControl} role="group" aria-label="Pilih modul konten">
          {SUBTABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`${styles.segmentedBtn} ${subtab === tab.key ? styles.segmentedBtnActive : ""}`}
              onClick={() => handleSubtabSelect(tab.key)}
              aria-pressed={subtab === tab.key}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className={styles.paginationInfo}>
          Mode baca saja · {formatNumberId(meta.total)} item pada {activeLabel}
        </span>
      </div>

      {loading && (
        <div className={styles.tableCardBodyPadded}>
          <LoadingSpinner text="Memuat daftar konten..." />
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
          <EmptyState
            title="Belum ada konten"
            description={`Belum ada data pada modul ${activeLabel}.`}
          />
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <>
          <div className={styles.tableWrap}>
            {subtab === "kalender" && (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Judul</th>
                    <th>Pemilik</th>
                    <th>Prioritas</th>
                    <th>Dibuat</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => {
                    const pInfo = PRIORITY_LABELS[item.priority] || PRIORITY_LABELS.medium;
                    return (
                      <tr key={item.id}>
                        <td data-label="Judul">
                          <strong>{item.title}</strong>
                        </td>
                        <td data-label="Pemilik">{item.owner?.name || "-"}</td>
                        <td data-label="Prioritas">
                          <span className={`${styles.pill} ${pInfo.cls}`}>{pInfo.label}</span>
                        </td>
                        <td data-label="Dibuat">{formatDateTimeId(item.created_at)}</td>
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
                    <th>Judul</th>
                    <th>Pemilik</th>
                    <th>Tipe</th>
                    <th>Ukuran</th>
                    <th>Dibuat</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td data-label="Judul">
                        <strong>{item.title}</strong>
                      </td>
                      <td data-label="Pemilik">{item.owner?.name || "-"}</td>
                      <td data-label="Tipe">
                        <span className={`${styles.pill} ${styles.pillMuted}`}>{item.type}</span>
                      </td>
                      <td data-label="Ukuran">
                        {item.size_bytes > 0 ? formatStorageBytes(item.size_bytes) : item.size_label || "0 MB"}
                      </td>
                      <td data-label="Dibuat">{formatDateTimeId(item.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {subtab === "kolaborasi" && (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Judul room</th>
                    <th>Pemilik</th>
                    <th>Status</th>
                    <th>Anggota</th>
                    <th>Pesan terakhir</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td data-label="Judul room">
                        <strong>{item.title}</strong>
                      </td>
                      <td data-label="Pemilik">{item.owner?.name || "-"}</td>
                      <td data-label="Status">
                        <span
                          className={`${styles.pill} ${
                            item.is_active ? styles.pillSuccess : styles.pillMuted
                          }`}
                        >
                          <span className={styles.statusDot} aria-hidden="true" />
                          {item.is_active ? "Aktif" : "Nonaktif"}
                        </span>
                      </td>
                      <td data-label="Anggota">{formatNumberId(item.members_count)}</td>
                      <td data-label="Pesan terakhir">
                        {item.last_message_at ? formatDateTimeId(item.last_message_at) : "Belum ada pesan"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <AdminPagination
            meta={meta}
            itemLabel="item"
            onPageChange={handlePageChange}
          />
        </>
      )}
    </section>
  );
}

export default ContentTab;
