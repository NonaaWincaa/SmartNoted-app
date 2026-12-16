import { useMemo, useState } from "react";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import styles from "./AdminDashboard.module.css";
import { formatNumberId, formatRelativeTime, getInitials } from "./adminApi";

function isActiveWithin7Days(isoString) {
  if (!isoString) return false;
  const ts = new Date(isoString).getTime();
  if (Number.isNaN(ts)) return false;
  return Date.now() - ts <= 7 * 24 * 60 * 60 * 1000;
}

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

      {/* Baris 1: 4 Kartu KPI Konsol */}
      <section aria-label="Ringkasan metrik utama" className={styles.kpiGrid}>
        <article className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiLabel}>Pengguna aktif</span>
            <span className={styles.kpiIcon} aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <polyline points="16 11 18 13 22 9" />
              </svg>
            </span>
          </div>
          <div className={styles.kpiValue}>{formatNumberId(kpi?.active_users?.count ?? 0)}</div>
          <div className={styles.kpiMeta}>
            <span>dari {formatNumberId(kpi?.active_users?.total_users ?? 0)} pengguna</span>
          </div>
        </article>

        <article className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiLabel}>Pengguna baru</span>
            <span className={styles.kpiIcon} aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="8.5" cy="7" r="4" />
                <line x1="20" y1="8" x2="20" y2="14" />
                <line x1="23" y1="11" x2="17" y2="11" />
              </svg>
            </span>
          </div>
          <div className={styles.kpiValue}>{formatNumberId(kpi?.new_users?.count ?? 0)}</div>
          <div className={styles.kpiMeta}>
            <span className={`${styles.trendChip} ${newUsersTrendClass}`}>{newUsersTrendLabel}</span>
            <span>dibanding minggu lalu</span>
          </div>
        </article>

        <article className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiLabel}>Penyimpanan Cloud</span>
            <span className={styles.kpiIcon} aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
              </svg>
            </span>
          </div>
          <div className={styles.kpiValue}>{formatNumberId(kpi?.cloud_storage?.total_gb ?? 0, 1)} GB</div>
          <div className={styles.kpiMeta}>
            <span className={`${styles.trendChip} ${styles.trendInfo}`}>{addedGbLabel}</span>
            <span>
              terpakai, {formatNumberId(kpi?.cloud_storage?.near_full_count ?? 0)} hampir penuh
            </span>
          </div>
        </article>

        <article className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiLabel}>Room aktif</span>
            <span className={styles.kpiIcon} aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </span>
          </div>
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
            <div className={styles.cardTitleGroup}>
              <h2 id="attention-heading" className={styles.cardTitle}>
                Perlu ditindaklanjuti
              </h2>
              <p className={styles.cardCaption}>
                Peringatan kapasitas, ruang tidak aktif, dan aktivasi akun
              </p>
            </div>
          </div>

          {attention.length === 0 ? (
            <div className={styles.allClear}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.allClearIcon} aria-hidden="true">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              <span>Semua beres. Tidak ada yang perlu ditindaklanjuti.</span>
            </div>
          ) : (
            <div className={styles.attentionList}>
              {attention.map((item) => {
                const isImportant = item.severity === "important";
                return (
                  <div key={item.key} className={styles.attentionItem}>
                    <div className={styles.attentionBody}>
                      <div className={styles.attentionTopRow}>
                        <span
                          className={`${styles.pill} ${
                            isImportant ? styles.pillWarning : styles.pillInfo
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
                      className={styles.btnPrimary}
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
                );
              })}
            </div>
          )}
        </section>

        <section className={styles.card} aria-labelledby="features-heading">
          <div className={styles.cardHeader}>
            <div className={styles.cardTitleGroup}>
              <h2 id="features-heading" className={styles.cardTitle}>
                Penggunaan per fitur
              </h2>
              <p className={styles.cardCaption}>Aktivitas harian 7 hari terakhir</p>
            </div>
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
                        const barHeight = val === 0 ? 3 : Math.max(4, Math.round((val / maxVal) * 26));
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
            <div className={styles.cardTitleGroup}>
              <h2 id="recent-users-heading" className={styles.cardTitle}>
                Pengguna
              </h2>
              <p className={styles.cardCaption}>4 pengguna terakhir aktif</p>
            </div>
            <button
              type="button"
              className={styles.linkButton}
              onClick={() => onNavigateUsers({ search: compactSearch.trim(), filter: "all" })}
            >
              <span>Kelola semua pengguna</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>

          <div style={{ marginBottom: "12px" }}>
            <label htmlFor="overview-user-search" className={styles.srOnly}>
              Cari pengguna terbaru aktif
            </label>
            <div className={styles.searchWrap}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.searchIcon} aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                id="overview-user-search"
                type="search"
                className={`${styles.inputControl} ${styles.inputControlWithIcon}`}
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
          </div>

          {filteredRecentUsers.length === 0 ? (
            <EmptyState
              title="Pengguna tidak ditemukan"
              description="Coba kata kunci lain atau buka daftar lengkap pengguna."
            />
          ) : (
            <div className={styles.userCompactList}>
              {filteredRecentUsers.map((user) => {
                const activeRecent = isActiveWithin7Days(user.last_active_at);
                return (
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
                    <div className={styles.userCompactMeta}>
                      <span
                        className={`${styles.pill} ${
                          user.role === "admin" ? styles.pillInfo : styles.pillMuted
                        }`}
                      >
                        {user.role === "admin" ? "Admin" : "User"}
                      </span>
                      {activeRecent ? (
                        <span className={`${styles.pill} ${styles.pillSuccess}`}>Aktif</span>
                      ) : (
                        <span className={styles.activityTime}>
                          {formatRelativeTime(user.last_active_at)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className={styles.card} aria-labelledby="activity-heading">
          <div className={styles.cardHeader}>
            <div className={styles.cardTitleGroup}>
              <h2 id="activity-heading" className={styles.cardTitle}>
                Aktivitas terbaru
              </h2>
              <p className={styles.cardCaption}>5 kejadian terakhir lintas modul</p>
            </div>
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
