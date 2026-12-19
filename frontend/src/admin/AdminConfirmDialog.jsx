import { useEffect, useRef } from "react";
import styles from "./AdminDashboard.module.css";
import { getAdminText } from "./adminTranslations";

/**
 * Dialog konfirmasi penghapusan pengguna di dalam halaman (tanpa window.confirm).
 */
function AdminConfirmDialog({ open, userName, loading = false, lang = "id", onCancel, onConfirm }) {
  const t = getAdminText(lang);
  const cancelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    cancelRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !loading) {
        onCancel?.();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className={styles.modalBackdrop}
      onClick={() => {
        if (!loading) onCancel?.();
      }}
    >
      <div
        className={styles.modalDialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-delete-dialog-title"
        aria-describedby="admin-delete-dialog-desc"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.modalHeader}>
          <span className={styles.modalIcon} aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6" />
              <path d="M14 11v6" />
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            </svg>
          </span>
          <h2 id="admin-delete-dialog-title" className={styles.modalTitle}>
            {t.users.confirmDeleteTitle}
          </h2>
        </div>

        <p id="admin-delete-dialog-desc" className={styles.modalMessage}>
          {t.users.confirmDeleteMessagePrefix}{" "}
          <strong>{userName || t.users.confirmDeleteFallbackName}</strong>
          {t.users.confirmDeleteMessageSuffix}
        </p>

        <div className={styles.modalActions}>
          <button
            ref={cancelRef}
            type="button"
            className={styles.btnOutline}
            onClick={onCancel}
            disabled={loading}
          >
            {t.common.cancel}
          </button>
          <button
            type="button"
            className={styles.btnDangerSolid}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? t.users.deletingBtn : t.users.confirmDeleteBtn}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminConfirmDialog;
