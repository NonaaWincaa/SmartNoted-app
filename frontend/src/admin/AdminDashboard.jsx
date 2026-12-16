import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./AdminDashboard.module.css";
import { adminApi, extractErrorMessage } from "./adminApi";
import OverviewTab from "./OverviewTab";
import UsersTab from "./UsersTab";
import ContentTab from "./ContentTab";
import LogsTab from "./LogsTab";

const TABS = [
  { key: "ringkasan", label: "Ringkasan" },
  { key: "pengguna", label: "Pengguna" },
  { key: "konten", label: "Konten" },
  { key: "log", label: "Log aktivitas" },
];

function parseTabFromHash() {
  const hash = window.location.hash.replace(/^#/, "").toLowerCase();
  return TABS.some((t) => t.key === hash) ? hash : "ringkasan";
}

/**
 * Halaman Panel Admin Smart Noted.
 */
function AdminDashboard() {
  const [activeTab, setActiveTab] = useState(parseTabFromHash);
  const [usersFilter, setUsersFilter] = useState("all");
  const [usersSearch, setUsersSearch] = useState("");
  const [contentSubtab, setContentSubtab] = useState("kalender");
  const [logsRefreshKey, setLogsRefreshKey] = useState(0);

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
          setOverviewError(extractErrorMessage(err, "Gagal memuat ringkasan panel admin."));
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
  }, [overviewRefreshKey]);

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
    setLogsRefreshKey((k) => k + 1);
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>Panel Admin</h1>
            <p className={styles.subtitle}>
              Pantau penggunaan, tindak lanjuti masalah, dan kelola pengguna.
            </p>
          </div>
          <span className={styles.periodPill}>7 hari terakhir</span>
        </header>

        <nav className={styles.tabsNav} aria-label="Navigasi Panel Admin">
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
                {tab.label}
              </button>
            );
          })}
        </nav>

        {activeTab === "ringkasan" && (
          <OverviewTab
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
            filter={usersFilter}
            search={usersSearch}
            onFilterChange={setUsersFilter}
            onSearchChange={setUsersSearch}
            onMutated={handleDataMutated}
          />
        )}

        {activeTab === "konten" && (
          <ContentTab subtab={contentSubtab} onSubtabChange={setContentSubtab} />
        )}

        {activeTab === "log" && <LogsTab refreshKey={logsRefreshKey} />}
      </div>
    </div>
  );
}

export default AdminDashboard;
