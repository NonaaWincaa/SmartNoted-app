import styles from "./PageBackground.module.css";

const PAGE_ICONS = {
  dashboard: ["ri-book-open-line", "ri-sparkling-line"],
  calendar: ["ri-calendar-check-line", "ri-alarm-line"],
  cloud: ["ri-cloud-line", "ri-folder-open-line"],
  collab: ["ri-team-line", "ri-chat-smile-2-line"],
  profile: ["ri-user-smile-line", "ri-award-line"],
  admin: ["ri-shield-star-line", "ri-bar-chart-box-line"],
};

/**
 * Latar dekoratif ringan per halaman (pola titik, blob organik, & ikon samar).
 * Selalu aria-hidden, pointer-events: none, dan tanpa memicu scroll horizontal.
 */
const PageBackground = ({ page = "dashboard" }) => {
  const [iconTop, iconBottom] = PAGE_ICONS[page] || PAGE_ICONS.dashboard;

  return (
    <div className={styles.layer} aria-hidden="true">
      <div className={styles.dotPattern} />
      <span className={`${styles.blob} ${styles.blobTopRight}`} />
      <span className={`${styles.blob} ${styles.blobBottomLeft}`} />
      <span className={`${styles.blob} ${styles.blobMidRight}`} />
      <i className={`${iconTop} ${styles.watermark} ${styles.watermarkTop}`} />
      <i className={`${iconBottom} ${styles.watermark} ${styles.watermarkBottom}`} />
    </div>
  );
};

export default PageBackground;
