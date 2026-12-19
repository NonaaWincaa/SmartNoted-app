import styles from "./AdminDashboard.module.css";
import { formatNumberId } from "./adminApi";
import { getAdminText } from "./adminTranslations";

/**
 * Footer paginasi seragam untuk tabel Pengguna, Konten, dan Log aktivitas.
 */
function AdminPagination({ meta, itemLabel = "item", lang = "id", onPageChange }) {
  const t = getAdminText(lang);
  const currentPage = Number(meta?.current_page ?? 1);
  const lastPage = Number(meta?.last_page ?? 1);
  const perPage = Number(meta?.per_page ?? 10);
  const total = Number(meta?.total ?? 0);

  const start = total === 0 ? 0 : (currentPage - 1) * perPage + 1;
  const end = Math.min(total, currentPage * perPage);

  return (
    <div className={styles.pagination}>
      <span className={styles.paginationInfo}>
        {t.common.showingPrefix} <strong>{formatNumberId(start, 0, lang)}</strong>–
        <strong>{formatNumberId(end, 0, lang)}</strong> {t.common.of}{" "}
        <strong>{formatNumberId(total, 0, lang)}</strong> {itemLabel} ({t.common.page}{" "}
        {currentPage} {t.common.of} {lastPage})
      </span>
      <div className={styles.paginationButtons}>
        <button
          type="button"
          className={styles.btnOutline}
          disabled={currentPage <= 1}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          {t.common.prev}
        </button>
        <button
          type="button"
          className={styles.btnOutline}
          disabled={currentPage >= lastPage}
          onClick={() => onPageChange(currentPage + 1)}
        >
          {t.common.next}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default AdminPagination;
