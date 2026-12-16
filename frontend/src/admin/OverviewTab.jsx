import { useMemo, useState } from "react";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import styles from "./AdminDashboard.module.css";
import { formatNumberId, formatRelativeTime, formatStorageBytes, getInitials } from "./adminApi";

function OverviewTab({
  data,
  loading,
  error,
  onRetry,
  onNavigateUsers,
  onNavigateContent,
}) {
  const [compactSearch, setCompactSearch] = useState("");

  const filteredRecentUsers = useMemo(() => {
    const list = data?.recent_users || [];
    const term = compactSearch.trim().toLowerCase();
    if (!term) return list;
    return list.filter(
      (u) =>
        u.name?.toLowerCase().includes(term) ||
        u.email?.toLowerCase().includes(term)
    );
  }, [data, compactSearch]);

  if (loading && !data) {
    return (
      <div className={styles.card}>
        <LoadingSpinner text="Memuat ringkasan panel admin..." />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className={styles.card}>
        <div className={styles.errorBox} role="alert">
          <span>{error}</span>
          <button type="button" className={styles.btnOutline} onClick={onRetry}>
            Coba lagi
          </button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className={styles.card}>
        <EmptyState title="Ringkasan belum tersedia" description="Data pemantauan tidak ditemukan." />
      </div>
    );
  }

  const { kpi, attention = [], features = [], activity = [] } = data;
  const newUsersDelta = Number(kpi?.new_users?.delta ?? 0);
  const newUsersTrendLabel =
    newUsersDelta > 0 ? `+${newUsersDelta}` : newUsersDelta < 0 ? `${newUsersDelta}` : "0";
  const newUsersTrendClass =
    newUsersDelta > 0
      ? styles.trendPositive
      : newUsersDelta < 0
      ? styles.trendNegative
      : styles.trendNeutral;

  const addedGbLabel = `+${formatNumberId(kpi?.cloud_storage?.added_gb_7d ?? 0, 1)} GB`;
  const roomsCreatedLabel = `+${kpi?.active_rooms?.created_7d ?? 0} baru`;

  return (
    <div className={styles.stack}>
      {error && (
        <div className={styles.errorBox} role="alert">
          <span>{error}</span>
          <button type="button" className={styles.btnOutline} onClick={onRetry}>
            Coba lagi
          </button>
        </div>
      )}

      {/* Baris 1: 4 Kartu KPI */}
      <section aria-label="Ringkasan metrik utama" className={styles.kpiGrid}>
        <article className={styles.card}>
          <div className={styles.kpiLabel}>Pengguna aktif</div>
          <div className={styles.kpiValue}>{formatNumberId(kpi?.active_users?.count ?? 0)}</div>
          <div className={styles.kpiMeta}>
            <span>dari {formatNumberId(kpi?.active_users?.total_users ?? 0)} pengguna</span>
          </div>
        </article>

        <article className={styles.card}>
          <div className={styles.kpiLabel}>Pengguna baru</div>
          <div className={styles.kpiValue}>{formatNumberId(kpi?.new_users?.count ?? 0)}</div>
          <div className={styles.kpiMeta}>
            <span className={`${styles.trendChip} ${newUsersTrendClass}`}>{newUsersTrendLabel}</span>
            <span>dibanding minggu lalu</span>
          </div>
        </article>

        <article className={styles.card}>
          <div className={styles.kpiLabel}>Penyimpanan Cloud</div>
          <div className={styles.kpiValue}>{formatNumberId(kpi?.cloud_storage?.total_gb ?? 0, 1)} GB</div>
          <div className={styles.kpiMeta}>
            <span className={`${styles.trendChip} ${styles.trendInfo}`}>{addedGbLabel}</span>
            <span>
              terpakai, {formatNumberId(kpi?.cloud_storage?.near_full_count ?? 0)} hampir penuh
            </span>
          </div>
        </article>

        <article className={styles.card}>
          <div className={styles.kpiLabel}>Room aktif</div>
          <div className={styles.kpiValue}>{formatNumberId(kpi?.active_rooms?.count ?? 0)}</div>
          <div className={styles.kpiMeta}>
            <span className={`${styles.trendChip} ${styles.trendPositive}`}>{roomsCreatedLabel}</span>
            <span>dari {formatNumberId(kpi?.active_rooms?.total_rooms ?? 0)} room</span>
          </div>
        </article>
      </section>

      {/* Baris 2: Perlu ditindaklanjuti + Penggunaan per fitur */}
      <div className={styles.twoColGrid}>
        <section className={styles.card} aria-labelledby="attention-heading">
          <div className={styles.cardHeader}>
            <h2 id="attention-heading" className={styles.cardTitle}>
              Perlu ditindaklanjuti
            </h2>
          </div>

          {attention.length === 0 ? (
            <div className={styles.allClear}>
              Semua beres. Tidak ada yang perlu ditindaklanjuti.
            </div>
          ) : (
            <div className={styles.attentionList}>
              {attention.map((item) => (
                <div key={item.key} className={styles.attentionItem}>
                  <div className={styles.attentionBody}>
                    <div className={styles.attentionTopRow}>
                      <span
                        className={`${styles.pill} ${
                          item.severity === "important" ? styles.pillWarning : styles.pillInfo
                        }`}
                      >
                        {item.badge_label}
                      </span>
                      <h3 className={styles.attentionTitle}>{item.title}</h3>
                    </div>
                    <p className={styles.attentionDesc}>{item.description}</p>
                  </div>
                  <button
                    type="button"
                    className={styles.btnOutline}
                    onClick={() => {
                      if (item.target_tab === "users") {
                        onNavigateUsers({ filter: item.target_filter || "all" });
                      } else if (item.target_tab === "content") {
                        onNavigateContent(item.target_subtab || "kolaborasi");
                      }
                    }}
                  >
                    {item.action_label}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className={styles.card} aria-labelledby="features-heading">
          <div className={styles.cardHeader}>
            <h2 id="features-heading" className={styles.cardTitle}>
              Penggunaan per fitur
            </h2>
          </div>

          {features.length === 0 ? (
            <EmptyState title="Belum ada statistik fitur" />
          ) : (
            <div className={styles.featureList}>
              {features.map((feat) => {
                const series = feat.daily_series || [];
                const maxVal = Math.max(...series, 1);

                let changeText = "0%";
                let changeClass = styles.textMuted;
                if (feat.change_type === "new") {
                  changeText = "baru";
                  changeClass = styles.textPositive;
                } else if (feat.change_type === "up") {
                  changeText = `+${feat.change_percent}%`;
                  changeClass = styles.textPositive;
                } else if (feat.change_type === "down") {
                  changeText = `${feat.change_percent}%`;
                  changeClass = styles.textNegative;
                }

                return (
                  <div key={feat.key} className={styles.featureRow}>
                    <div>
                      <div className={styles.featureName}>{feat.label}</div>
                      <div className={styles.featureCaption}>
                        {formatNumberId(feat.count_7d)} {feat.unit}
                      </div>
                    </div>

                    <div className={styles.sparkline} aria-hidden="true">
                      {series.map((val, idx) => {
                        const barHeight = val === 0 ? 3 : Math.max(4, Math.round((val / maxVal) * 28));
                        return (
                          <div
                            key={idx}
                            className={`${styles.sparkBar} ${val === 0 ? styles.sparkBarZero : ""}`}
                            style={{ height: `${barHeight}px` }}
                          />
                        );
                      })}
                    </div>

                    <div className={`${styles.featureChange} ${changeClass}`}>{changeText}</div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Baris 3: Pengguna ringkas + Aktivitas terbaru */}
      <div className={styles.twoColGrid}>
        <section className={styles.card} aria-labelledby="recent-users-heading">
          <div className={styles.cardHeader}>
            <h2 id="recent-users-heading" className={styles.cardTitle}>
              Pengguna
            </h2>
            <button
              type="button"
              className={styles.linkButton}
              onClick={() => onNavigateUsers({ search: compactSearch.trim(), filter: "all" })}
            >
              Kelola semua pengguna
            </button>
          </div>

          <div className={styles.toolbar}>
            <label htmlFor="overview-user-search" className={styles.srOnly}>
              Cari pengguna terbaru aktif
            </label>
            <input
              id="overview-user-search"
              type="search"
              className={styles.inputControl}
              style={{ width: "100%" }}
              placeholder="Cari nama atau email..."
              value={compactSearch}
              onChange={(e) => setCompactSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && compactSearch.trim()) {
                  onNavigateUsers({ search: compactSearch.trim(), filter: "all" });
                }
              }}
            />
          </div>

          {filteredRecentUsers.length === 0 ? (
            <EmptyState
              title="Pengguna tidak ditemukan"
              description="Coba kata kunci lain atau buka daftar lengkap pengguna."
            />
          ) : (
            <div className={styles.userCompactList}>
              {filteredRecentUsers.map((user) => (
                <div key={user.id} className={styles.userCompactRow}>
                  <div className={styles.identityCell}>
                    <span className={styles.avatar} aria-hidden="true">
                      {getInitials(user.name)}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div className={styles.userName}>{user.name}</div>
                      <div className={styles.userEmail}>{user.email}</div>
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div className={styles.activityTime}>
                      {formatRelativeTime(user.last_active_at)}
                    </div>
                    <div className={styles.userEmail}>
                      {formatStorageBytes(user.cloud_used_bytes)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className={styles.card} aria-labelledby="activity-heading">
          <div className={styles.cardHeader}>
            <h2 id="activity-heading" className={styles.cardTitle}>
              Aktivitas terbaru
            </h2>
          </div>

          {activity.length === 0 ? (
            <EmptyState title="Belum ada aktivitas" description="Kejadian terbaru akan tampil di sini." />
          ) : (
            <div className={styles.activityList}>
              {activity.map((event) => (
                <div key={event.id} className={styles.activityRow}>
                  <div className={styles.activityMain}>
                    <span className={styles.avatar} aria-hidden="true">
                      {getInitials(event.actor_name)}
                    </span>
                    <div className={styles.activityText}>
                      <strong>{event.actor_name}</strong> {event.action_text}
                      {event.target_name ? (
                        <>
                          {" "}
                          <strong>{event.target_name}</strong>
                        </>
                      ) : null}
                    </div>
                  </div>
                  <span className={styles.activityTime}>
                    {formatRelativeTime(event.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default OverviewTab;
