import { useEffect, useRef, useState } from "react";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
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
function ContentInspectModal({ item, module, onClose }) {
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

  const pInfo = PRIORITY_LABELS[item.priority] || PRIORITY_LABELS.medium;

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
            Detail Metadata Konten
          </h2>
        </div>

        <div className={styles.detailList}>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Judul</span>
            <span className={styles.detailValue}>{item.title}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Pemilik</span>
            <span className={styles.detailValue}>
              {item.owner?.name || "-"} {item.owner?.email ? `(${item.owner.email})` : ""}
            </span>
          </div>

          {module === "kalender" && (
            <>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Prioritas</span>
                <span className={styles.detailValue}>{pInfo.label}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Jadwal</span>
                <span className={styles.detailValue}>
                  {item.date || "-"}{item.time ? ` · ${item.time}` : ""}
                </span>
              </div>
            </>
          )}

          {module === "cloud" && (
            <>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Tipe file</span>
                <span className={styles.detailValue}>{item.type}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Ukuran</span>
                <span className={styles.detailValue}>
                  {item.size_bytes > 0 ? formatStorageBytes(item.size_bytes) : item.size_label || "0 MB"}
                </span>
              </div>
            </>
          )}

          {module === "kolaborasi" && (
            <>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Kode room</span>
                <span className={styles.detailValue}>{item.meeting_code}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Status</span>
                <span className={styles.detailValue}>{item.is_active ? "Aktif" : "Nonaktif"}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Jumlah anggota</span>
                <span className={styles.detailValue}>{formatNumberId(item.members_count)}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Pesan terakhir</span>
                <span className={styles.detailValue}>
                  {item.last_message_at ? formatDateTimeId(item.last_message_at) : "Belum ada pesan"}
                </span>
              </div>
            </>
          )}

          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Dibuat</span>
            <span className={styles.detailValue}>{formatDateTimeId(item.created_at)}</span>
          </div>
        </div>

        <p className={styles.cardCaption} style={{ marginBottom: "16px" }}>
          Mode baca saja: isi catatan tugas dan isi pesan chat disembunyikan demi privasi pengguna.
        </p>

        <div className={styles.modalActions}>
          <button ref={closeBtnRef} type="button" className={styles.btnPrimary} onClick={onClose}>
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

function ContentTab({ subtab, refreshKey: parentRefreshKey = 0, onSubtabChange }) {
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
  }, [subtab, page, debouncedSearch, localRefreshKey, parentRefreshKey]);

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

  const activeLabel = SUBTABS.find((t) => t.key === subtab)?.label || subtab;

  return (
    <section className={styles.tableCard} aria-label="Moderasi Konten Modul">
      <div className={styles.tableCardHeader}>
        <div className={styles.toolbar} style={{ width: "100%" }}>
          <div className={styles.filterGroup} role="group" aria-label="Pilih modul konten">
            {SUBTABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`${styles.filterChip} ${subtab === tab.key ? styles.filterChipActive : ""}`}
                onClick={() => handleSubtabSelect(tab.key)}
                aria-pressed={subtab === tab.key}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className={styles.toolbarRight}>
            <span className={styles.paginationInfo}>
              Total {formatNumberId(meta.total)} item (read-only)
            </span>
            <div className={styles.searchWrap}>
              <label htmlFor="admin-content-search" className={styles.srOnly}>
                Cari konten modul
              </label>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.searchIcon} aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                id="admin-content-search"
                type="search"
                className={`${styles.inputControl} ${styles.inputControlWithIcon}`}
                placeholder="Cari konten..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
          </div>
        </div>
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
            description={
              debouncedSearch
                ? `Tidak ada item ${activeLabel} yang cocok dengan pencarian "${debouncedSearch}".`
                : `Belum ada data pada modul ${activeLabel}.`
            }
            actionLabel={debouncedSearch ? "Reset pencarian" : undefined}
            onAction={
              debouncedSearch
                ? () => {
                    setLoading(true);
                    setSearchInput("");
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
            {subtab === "kalender" && (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Judul</th>
                    <th>Pemilik</th>
                    <th>Prioritas</th>
                    <th>Dibuat</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => {
                    const pInfo = PRIORITY_LABELS[item.priority] || PRIORITY_LABELS.medium;
                    return (
                      <tr key={item.id}>
                        <td data-label="Judul">
                          <div className={styles.identityCell}>
                            <ContentTypeIcon module="kalender" />
                            <strong>{item.title}</strong>
                          </div>
                        </td>
                        <td data-label="Pemilik">
                          <div className={styles.identityCell}>
                            <span className={`${styles.avatar} ${styles.avatarSm}`} aria-hidden="true">
                              {getInitials(item.owner?.name)}
                            </span>
                            <span>{item.owner?.name || "-"}</span>
                          </div>
                        </td>
                        <td data-label="Prioritas">
                          <span className={`${styles.pill} ${pInfo.cls}`}>{pInfo.label}</span>
                        </td>
                        <td data-label="Dibuat">{formatDateTimeId(item.created_at)}</td>
                        <td data-label="Aksi">
                          <button
                            type="button"
                            className={styles.btnIcon}
                            onClick={() => setInspectedItem(item)}
                            aria-label={`Lihat detail ${item.title}`}
                            title="Lihat detail metadata"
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
                    <th>Judul</th>
                    <th>Pemilik</th>
                    <th>Tipe</th>
                    <th>Ukuran</th>
                    <th>Dibuat</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td data-label="Judul">
                        <div className={styles.identityCell}>
                          <ContentTypeIcon module="cloud" />
                          <strong>{item.title}</strong>
                        </div>
                      </td>
                      <td data-label="Pemilik">
                        <div className={styles.identityCell}>
                          <span className={`${styles.avatar} ${styles.avatarSm}`} aria-hidden="true">
                            {getInitials(item.owner?.name)}
                          </span>
                          <span>{item.owner?.name || "-"}</span>
                        </div>
                      </td>
                      <td data-label="Tipe">
                        <span className={`${styles.pill} ${styles.pillMuted}`}>{item.type}</span>
                      </td>
                      <td data-label="Ukuran">
                        {item.size_bytes > 0 ? formatStorageBytes(item.size_bytes) : item.size_label || "0 MB"}
                      </td>
                      <td data-label="Dibuat">{formatDateTimeId(item.created_at)}</td>
                      <td data-label="Aksi">
                        <button
                          type="button"
                          className={styles.btnIcon}
                          onClick={() => setInspectedItem(item)}
                          aria-label={`Lihat detail ${item.title}`}
                          title="Lihat detail metadata"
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
                    <th>Judul room</th>
                    <th>Pemilik</th>
                    <th>Status</th>
                    <th>Anggota</th>
                    <th>Pesan terakhir</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td data-label="Judul room">
                        <div className={styles.identityCell}>
                          <ContentTypeIcon module="kolaborasi" />
                          <strong>{item.title}</strong>
                        </div>
                      </td>
                      <td data-label="Pemilik">
                        <div className={styles.identityCell}>
                          <span className={`${styles.avatar} ${styles.avatarSm}`} aria-hidden="true">
                            {getInitials(item.owner?.name)}
                          </span>
                          <span>{item.owner?.name || "-"}</span>
                        </div>
                      </td>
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
                      <td data-label="Aksi">
                        <button
                          type="button"
                          className={styles.btnIcon}
                          onClick={() => setInspectedItem(item)}
                          aria-label={`Lihat detail ${item.title}`}
                          title="Lihat detail metadata"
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
            meta={meta}
            itemLabel="item"
            onPageChange={handlePageChange}
          />
        </>
      )}

      <ContentInspectModal
        item={inspectedItem}
        module={subtab}
        onClose={() => setInspectedItem(null)}
      />
    </section>
  );
}

export default ContentTab;
