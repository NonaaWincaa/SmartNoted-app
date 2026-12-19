import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import Noti from "../components/Noti";
import styles from "./AdminDashboard.module.css";
import { formatNumberId } from "./adminApi";
import { getAdminText } from "./adminTranslations";

function FeatureModuleIcon({ featureKey }) {
  if (featureKey === "cloud") {
    return (
      <span className={`${styles.featureIconBox} ${styles.toneAmber}`} aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
        </svg>
      </span>
    );
  }
  if (featureKey === "kolaborasi") {
    return (
      <span className={`${styles.featureIconBox} ${styles.toneTosca}`} aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      </span>
    );
  }
  return (
    <span className={`${styles.featureIconBox} ${styles.toneBlue}`} aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    </span>
  );
}

function OverviewTab({
  lang = "id",
  data,
  loading,
  error,
  onRetry,
  onNavigateUsers,
  onNavigateContent,
}) {
  const t = getAdminText(lang);

  if (loading && !data) {
    return (
      <div className={styles.card}>
        <LoadingSpinner text={t.overview.loading} />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className={styles.card}>
        <div className={styles.errorBox} role="alert">
          <span>{error}</span>
          <button type="button" className={styles.btnOutline} onClick={onRetry}>
            {t.common.retry}
          </button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className={styles.card}>
        <EmptyState title={t.overview.emptyTitle} description={t.overview.emptyDesc} />
      </div>
    );
  }

  const { kpi, attention = [], features = [] } = data;
  const newUsersDelta = Number(kpi?.new_users?.delta ?? 0);
  const newUsersTrendLabel =
    newUsersDelta > 0 ? `+${newUsersDelta}` : newUsersDelta < 0 ? `${newUsersDelta}` : "0";
  const newUsersTrendClass =
    newUsersDelta > 0
      ? styles.trendPositive
      : newUsersDelta < 0
      ? styles.trendNegative
      : styles.trendNeutral;

  const addedGbLabel = `+${formatNumberId(kpi?.cloud_storage?.added_gb_7d ?? 0, 1, lang)} GB`;
  const roomsCreatedLabel = t.overview.createdRooms(kpi?.active_rooms?.created_7d ?? 0);

  return (
    <div className={styles.stack}>
      {error && (
        <div className={styles.errorBox} role="alert">
          <span>{error}</span>
          <button type="button" className={styles.btnOutline} onClick={onRetry}>
            {t.common.retry}
          </button>
        </div>
      )}

      {/* Baris 1: 4 Kartu Statistik Utama */}
      <section aria-label={t.overview.kpiSectionAria} className={styles.kpiGrid}>
        <article className={`${styles.kpiCard} ${styles.kpiCardBlue}`}>
          <div className={styles.kpiBanner}>
            <svg className={styles.kpiDecor} viewBox="0 0 120 72" fill="none" aria-hidden="true">
              <circle cx="98" cy="14" r="30" fill="#ffffff" fillOpacity="0.14" />
              <circle cx="62" cy="58" r="18" fill="#ffffff" fillOpacity="0.1" />
            </svg>
            <div className={styles.kpiTop}>
              <span className={styles.kpiLabel}>{t.overview.activeUsers}</span>
              <span className={styles.kpiIcon} aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <polyline points="16 11 18 13 22 9" />
                </svg>
              </span>
            </div>
            <div className={styles.kpiValue}>{formatNumberId(kpi?.active_users?.count ?? 0, 0, lang)}</div>
          </div>
          <div className={styles.kpiBody}>
            <div className={styles.kpiMeta}>
              <span>{t.overview.activeUsersMeta(formatNumberId(kpi?.active_users?.total_users ?? 0, 0, lang))}</span>
            </div>
          </div>
        </article>

        <article className={`${styles.kpiCard} ${styles.kpiCardAmber}`}>
          <div className={styles.kpiBanner}>
            <svg className={styles.kpiDecor} viewBox="0 0 120 72" fill="none" aria-hidden="true">
              <circle cx="98" cy="14" r="30" fill="#ffffff" fillOpacity="0.16" />
              <rect x="64" y="42" width="24" height="24" rx="6" transform="rotate(-14 64 42)" fill="#ffffff" fillOpacity="0.12" />
            </svg>
            <div className={styles.kpiTop}>
              <span className={styles.kpiLabel}>{t.overview.newUsers}</span>
              <span className={styles.kpiIcon} aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="8.5" cy="7" r="4" />
                  <line x1="20" y1="8" x2="20" y2="14" />
                  <line x1="23" y1="11" x2="17" y2="11" />
                </svg>
              </span>
            </div>
            <div className={styles.kpiValue}>{formatNumberId(kpi?.new_users?.count ?? 0, 0, lang)}</div>
          </div>
          <div className={styles.kpiBody}>
            <div className={styles.kpiMeta}>
              <span className={`${styles.trendChip} ${newUsersTrendClass}`}>{newUsersTrendLabel}</span>
              <span>{t.overview.vsLastWeek}</span>
            </div>
          </div>
        </article>

        <article className={`${styles.kpiCard} ${styles.kpiCardTosca}`}>
          <div className={styles.kpiBanner}>
            <svg className={styles.kpiDecor} viewBox="0 0 120 72" fill="none" aria-hidden="true">
              <circle cx="98" cy="14" r="30" fill="#ffffff" fillOpacity="0.14" />
              <circle cx="58" cy="60" r="16" fill="#ffffff" fillOpacity="0.1" />
            </svg>
            <div className={styles.kpiTop}>
              <span className={styles.kpiLabel}>{t.overview.cloudStorage}</span>
              <span className={styles.kpiIcon} aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
                </svg>
              </span>
            </div>
            <div className={styles.kpiValue}>{formatNumberId(kpi?.cloud_storage?.total_gb ?? 0, 1, lang)} GB</div>
          </div>
          <div className={styles.kpiBody}>
            <div className={styles.kpiMeta}>
              <span className={`${styles.trendChip} ${styles.trendInfo}`}>{addedGbLabel}</span>
              <span>
                {t.overview.nearFullCount(formatNumberId(kpi?.cloud_storage?.near_full_count ?? 0, 0, lang))}
              </span>
            </div>
          </div>
        </article>

        <article className={`${styles.kpiCard} ${styles.kpiCardNavy}`}>
          <div className={styles.kpiBanner}>
            <svg className={styles.kpiDecor} viewBox="0 0 120 72" fill="none" aria-hidden="true">
              <circle cx="98" cy="14" r="30" fill="#ffffff" fillOpacity="0.13" />
              <rect x="64" y="42" width="24" height="24" rx="6" transform="rotate(12 64 42)" fill="#ffffff" fillOpacity="0.1" />
            </svg>
            <div className={styles.kpiTop}>
              <span className={styles.kpiLabel}>{t.overview.activeRooms}</span>
              <span className={styles.kpiIcon} aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </span>
            </div>
            <div className={styles.kpiValue}>{formatNumberId(kpi?.active_rooms?.count ?? 0, 0, lang)}</div>
          </div>
          <div className={styles.kpiBody}>
            <div className={styles.kpiMeta}>
              <span className={`${styles.trendChip} ${styles.trendPositive}`}>{roomsCreatedLabel}</span>
              <span>{t.overview.fromTotalRooms(formatNumberId(kpi?.active_rooms?.total_rooms ?? 0, 0, lang))}</span>
            </div>
          </div>
        </article>
      </section>

      {/* Baris 2: Tindak lanjut penting & Statistik penggunaan per fitur */}
      <div className={styles.twoColGrid}>
        <section className={styles.card} aria-labelledby="attention-heading">
          <div className={styles.cardHeader}>
            <div className={styles.cardTitleGroup}>
              <h2 id="attention-heading" className={styles.cardTitle}>
                {t.overview.attentionHeading}
              </h2>
              <p className={styles.cardCaption}>{t.overview.attentionCaption}</p>
            </div>
            <button
              type="button"
              className={styles.linkButton}
              onClick={() => onNavigateUsers({ filter: "all" })}
            >
              <span>{t.overview.manageUsers}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>

          {attention.length === 0 ? (
            <div className={styles.allClear}>
              <Noti expression="senang" size={52} decorative />
              <div className={styles.allClearText}>
                <strong>{t.overview.allClearTitle}</strong>
                <span>{t.overview.allClearDesc}</span>
              </div>
            </div>
          ) : (
            <div className={styles.attentionList}>
              {attention.map((item) => {
                const isImportant = item.severity === "important";
                const translated = t.overview.attentionItems[item.key];
                const badgeLabel = translated ? translated.badge : item.badge_label;
                const itemTitle = translated ? translated.title(item.count) : item.title;
                const itemDesc =
                  translated && lang === "en" ? translated.description : item.description;
                const actionLabel = translated ? translated.action : item.action_label;
                return (
                  <div
                    key={item.key}
                    className={styles.attentionItem}
                    title={itemDesc || undefined}
                  >
                    <div className={styles.attentionBody}>
                      <div className={styles.attentionTopRow}>
                        <span
                          className={`${styles.pill} ${
                            isImportant ? styles.pillWarning : styles.pillInfo
                          }`}
                        >
                          {badgeLabel}
                        </span>
                        <h3 className={styles.attentionTitle}>{itemTitle}</h3>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={styles.btnPrimary}
                      onClick={() => {
                        if (item.target_tab === "users") {
                          onNavigateUsers({ filter: item.target_filter || "all" });
                        } else if (item.target_tab === "content") {
                          onNavigateContent(item.target_subtab || "kolaborasi");
                        }
                      }}
                    >
                      {actionLabel}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className={styles.card} aria-labelledby="features-heading">
          <div className={styles.cardHeader}>
            <div className={styles.cardTitleGroup}>
              <h2 id="features-heading" className={styles.cardTitle}>
                {t.overview.featuresHeading}
              </h2>
              <p className={styles.cardCaption}>{t.overview.featuresCaption}</p>
            </div>
          </div>

          {features.length === 0 ? (
            <div className={styles.compactEmpty}>
              <Noti expression="tidur" size={52} decorative />
              <strong>{t.overview.featuresEmptyTitle}</strong>
              <span>{t.overview.featuresEmptyDesc}</span>
            </div>
          ) : (
            <div className={styles.featureList}>
              {features.map((feat) => {
                const series = feat.daily_series || [];
                const maxVal = Math.max(...series, 1);
                const featText = t.overview.features[feat.key];
                const featLabel = featText ? featText.label : feat.label;
                const featUnit = featText ? featText.unit : feat.unit;
                const barToneClass =
                  feat.key === "cloud"
                    ? styles.sparkBarAmber
                    : feat.key === "kolaborasi"
                      ? styles.sparkBarTosca
                      : styles.sparkBarBlue;

                let changeText = "";
                let changeClass = styles.textMuted;
                if (feat.change_type === "up") {
                  changeText = `+${Math.round(feat.change_percent)}%`;
                  changeClass = styles.textPositive;
                } else if (feat.change_type === "down") {
                  changeText = `${Math.round(feat.change_percent)}%`;
                  changeClass = styles.textNegative;
                }

                return (
                  <div key={feat.key} className={styles.featureRow}>
                    <div className={styles.featureMain}>
                      <FeatureModuleIcon featureKey={feat.key} />
                      <div>
                        <div className={styles.featureName}>{featLabel}</div>
                        <div className={styles.featureCaption}>
                          {formatNumberId(feat.count_7d, 0, lang)} {featUnit}
                        </div>
                      </div>
                    </div>

                    <div className={styles.sparkline} aria-hidden="true">
                      {series.map((val, idx) => {
                        const barHeight = val === 0 ? 4 : Math.max(5, Math.round((val / maxVal) * 28));
                        return (
                          <div
                            key={idx}
                            className={`${styles.sparkBar} ${val === 0 ? styles.sparkBarZero : barToneClass}`}
                            style={{ height: `${barHeight}px` }}
                          />
                        );
                      })}
                    </div>

                    {changeText ? (
                      <div className={`${styles.featureChange} ${changeClass}`}>{changeText}</div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default OverviewTab;
