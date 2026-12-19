import { useEffect, useRef } from "react";
import useLang from "../hooks/useLang";
import styles from "./ConfirmDialog.module.css";

const DEFAULT_TEXT = {
  id: {
    title: "Konfirmasi Hapus",
    message: "Apakah Anda yakin ingin menghapus data ini?",
    cancelLabel: "Batal",
    confirmLabel: "Hapus",
  },
  en: {
    title: "Confirm Delete",
    message: "Are you sure you want to delete this item?",
    cancelLabel: "Cancel",
    confirmLabel: "Delete",
  },
};

/**
 * Dialog konfirmasi kustom di dalam aplikasi untuk aksi penghapusan data.
 */
const ConfirmDialog = ({
  open,
  title,
  message,
  cancelLabel,
  confirmLabel,
  loading = false,
  icon = "ri-delete-bin-6-line",
  tone = "danger",
  onCancel,
  onConfirm,
}) => {
  const lang = useLang();
  const d = DEFAULT_TEXT[lang] || DEFAULT_TEXT.id;
  const resolvedTitle = title ?? d.title;
  const resolvedMessage = message ?? d.message;
  const resolvedCancel = cancelLabel ?? d.cancelLabel;
  const resolvedConfirm = confirmLabel ?? d.confirmLabel;
  const cancelBtnRef = useRef(null);
  const previousFocusRef = useRef(null);
  const onCancelRef = useRef(onCancel);
  const loadingRef = useRef(loading);

  useEffect(() => {
    onCancelRef.current = onCancel;
    loadingRef.current = loading;
  }, [onCancel, loading]);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement;
    cancelBtnRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !loadingRef.current) {
        onCancelRef.current?.();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocusRef.current instanceof HTMLElement) {
        previousFocusRef.current.focus();
      }
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className={styles.backdrop}
      onClick={() => {
        if (!loading) onCancel?.();
      }}
    >
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-message"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.header}>
          <span
            className={`${styles.iconWrap} ${tone === "primary" ? styles.iconWrapPrimary : ""}`}
            aria-hidden="true"
          >
            <i className={icon}></i>
          </span>
          <h3 id="confirm-dialog-title" className={styles.title}>
            {resolvedTitle}
          </h3>
        </div>

        <p id="confirm-dialog-message" className={styles.message}>
          {resolvedMessage}
        </p>

        <div className={styles.actions}>
          <button
            ref={cancelBtnRef}
            type="button"
            className={styles.cancelBtn}
            onClick={onCancel}
            disabled={loading}
          >
            {resolvedCancel}
          </button>
          <button
            type="button"
            className={`${styles.confirmBtn} ${tone === "primary" ? styles.confirmBtnPrimary : ""}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {resolvedConfirm}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
