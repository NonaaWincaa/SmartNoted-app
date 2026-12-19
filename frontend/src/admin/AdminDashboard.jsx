import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./AdminDashboard.module.css";
import { adminApi, extractErrorMessage } from "./adminApi";
import OverviewTab from "./OverviewTab";
import UsersTab from "./UsersTab";
import ContentTab from "./ContentTab";
import MessagesTab from "./MessagesTab";
import LogsTab from "./LogsTab";
import Noti from "../components/Noti";
import useLang from "../hooks/useLang";
import { getAdminText } from "./adminTranslations";

function TabIcon({ tabKey }) {
  switch (tabKey) {
    case "ringkasan":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </svg>
      );
    case "pengguna":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "konten":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
        </svg>
      );
    case "pesan":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M22 2L11 13" />
          <polygon points="22 2 15 22 11 13 2 9 22 2" />
        </svg>
      );
    case "log":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      );
    default:
      return null;
  }
}

const TABS = [
  { key: "ringkasan", label: "Ringkasan" },
  { key: "pengguna", label: "Pengguna" },
  { key: "konten", label: "Konten" },
  { key: "pesan", label: "Pesan Admin" },
  { key: "log", label: "Log aktivitas" },
];

function parseTabFromHash() {
  const hash = window.location.hash.replace(/^#/, "").toLowerCase();
  return TABS.some((t) => t.key === hash) ? hash : "ringkasan";
}

/**
 * Halaman Panel Admin Smart Noted bergaya Konsol Admin terpadu.
 */
function AdminDashboard() {
  const lang = useLang();
  const t = getAdminText(lang);
  const [activeTab, setActiveTab] = useState(parseTabFromHash);
  const [usersFilter, setUsersFilter] = useState("all");
  const [usersSearch, setUsersSearch] = useState("");
  const [contentSubtab, setContentSubtab] = useState("kalender");
  const [manualRefreshKey, setManualRefreshKey] = useState(0);

  const [overviewData, setOverviewData] = useState(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState("");
  const [overviewRefreshKey, setOverviewRefreshKey] = useState(0);

  const tabRefs = useRef({});

  useEffect(() => {
    let cancelled = false;

    adminApi
      .getOverview()
      .then((response) => {
        if (!cancelled) {
          setOverviewData(response.data?.data || null);
          setOverviewError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setOverviewError(extractErrorMessage(err, t.overview.loadError));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setOverviewLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [overviewRefreshKey, t.overview.loadError]);

  useEffect(() => {
    const activeEl = tabRefs.current[activeTab];
    if (activeEl && typeof activeEl.scrollIntoView === "function") {
      activeEl.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
    }
  }, [activeTab]);

  const retryOverview = useCallback(() => {
    setOverviewLoading(true);
    setOverviewError("");
    setOverviewRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    const syncHash = () => {
      setActiveTab(parseTabFromHash());
    };
    if (!window.location.hash) {
      window.history.replaceState(null, "", "#ringkasan");
    }
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  const selectTab = useCallback((tabKey) => {
    setActiveTab(tabKey);
    if (window.location.hash !== `#${tabKey}`) {
      window.location.hash = `#${tabKey}`;
    }
  }, []);

  const handleTabKeyDown = (event, index) => {
    let nextIndex = null;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % TABS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + TABS.length) % TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = TABS.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const targetTab = TABS[nextIndex];
      selectTab(targetTab.key);
      tabRefs.current[targetTab.key]?.focus();
    }
  };

  const handleNavigateUsers = ({ filter = "all", search = "" } = {}) => {
    setUsersFilter(filter);
    setUsersSearch(search);
    selectTab("pengguna");
  };

  const handleNavigateContent = (subtab = "kolaborasi") => {
    setContentSubtab(subtab);
    selectTab("konten");
  };

  const handleDataMutated = () => {
    setOverviewLoading(true);
    setOverviewRefreshKey((k) => k + 1);
    setManualRefreshKey((k) => k + 1);
  };

  const handleManualRefresh = () => {
    if (activeTab === "ringkasan") {
      retryOverview();
    } else {
      setManualRefreshKey((k) => k + 1);
    }
  };

  const attentionCount = overviewData?.attention?.length || 0;

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <svg
            className={styles.headerDecor}
            viewBox="0 0 240 120"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="196" cy="24" r="46" fill="#dce8ff" fillOpacity="0.6" />
            <circle cx="142" cy="96" r="24" fill="#fde7b8" fillOpacity="0.65" />
            <rect
              x="168"
              y="62"
              width="38"
              height="38"
              rx="10"
              transform="rotate(-12 168 62)"
              fill="#e3f5ed"
              stroke="#bfd0ff"
              strokeWidth="1.5"
            />
          </svg>

          <div className={styles.headerContent}>
            <span className={styles.eyebrow}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              {t.eyebrow}
            </span>
            <h1 className={styles.title}>{t.title}</h1>
            <p className={styles.subtitle}>{t.subtitle}</p>
          </div>

          <div className={styles.headerActions}>
            <Noti expression="semangat" size={62} className={styles.headerNoti} />
            <span className={styles.periodPill}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              {t.period}
            </span>
            <button
              type="button"
              className={styles.btnOutline}
              onClick={handleManualRefresh}
              aria-label={t.refreshAria}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="23 4 23 10 17 10" />
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
              </svg>
              {t.refresh}
            </button>
          </div>
        </header>

        <nav className={styles.tabsNav} aria-label={t.tabsNavAria}>
          {TABS.map((tab, index) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                ref={(el) => {
                  tabRefs.current[tab.key] = el;
                }}
                type="button"
                aria-current={isActive ? "page" : undefined}
                className={`${styles.tabButton} ${isActive ? styles.tabButtonActive : ""}`}
                onClick={() => selectTab(tab.key)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
              >
                <TabIcon tabKey={tab.key} />
                <span>{t.tabs[tab.key] || tab.label}</span>
                {tab.key === "ringkasan" && attentionCount > 0 && (
                  <span
                    className={styles.tabBadge}
                    title={t.attentionBadgeAria(attentionCount)}
                    aria-label={t.attentionBadgeAria(attentionCount)}
                  >
                    {attentionCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {activeTab === "ringkasan" && (
          <OverviewTab
            lang={lang}
            data={overviewData}
            loading={overviewLoading}
            error={overviewError}
            onRetry={retryOverview}
            onNavigateUsers={handleNavigateUsers}
            onNavigateContent={handleNavigateContent}
          />
        )}

        {activeTab === "pengguna" && (
          <UsersTab
            lang={lang}
            filter={usersFilter}
            search={usersSearch}
            refreshKey={manualRefreshKey}
            onFilterChange={setUsersFilter}
            onSearchChange={setUsersSearch}
            onMutated={handleDataMutated}
          />
        )}

        {activeTab === "konten" && (
          <ContentTab
            lang={lang}
            subtab={contentSubtab}
            refreshKey={manualRefreshKey}
            onSubtabChange={setContentSubtab}
          />
        )}

        {activeTab === "pesan" && (
          <MessagesTab
            lang={lang}
            refreshKey={manualRefreshKey}
            onMutated={handleDataMutated}
          />
        )}

        {activeTab === "log" && <LogsTab lang={lang} refreshKey={manualRefreshKey} />}
      </div>
    </div>
  );
}

export default AdminDashboard;
