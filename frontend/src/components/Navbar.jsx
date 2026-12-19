import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api, { getInitialLang, logoutSession, toTitleCase } from "../services/api";
import Brand from "./Brand";
import Noti from "./Noti";
import styles from "./Navbar.module.css";

const NOTIF_POLL_MS = 60000;
const NOTIF_PER_PAGE = 10;

const NOTIF_TYPE_META = {
  pengumuman: { icon: "ri-megaphone-line", toneClass: "notifToneBlue" },
  pemberitahuan: { icon: "ri-notification-3-line", toneClass: "notifToneAmber" },
  saran: { icon: "ri-lightbulb-line", toneClass: "notifToneMint" },
  system: { icon: "ri-information-line", toneClass: "notifToneSystem" },
};

const NOTIF_TEXT = {
  id: {
    bellLabel: "Notifikasi",
    bellLabelUnread: (n) => `Notifikasi, ${n} belum dibaca`,
    heading: "Notifikasi",
    markAll: "Tandai semua dibaca",
    markingAll: "Menandai...",
    emptyTitle: "Belum ada notifikasi",
    emptyDesc: "Semua pesan dari admin dan info sistem akan muncul di sini.",
    loadMore: "Muat lagi",
    loadingMore: "Memuat...",
    loading: "Memuat notifikasi...",
    loadError: "Gagal memuat notifikasi.",
    retry: "Coba lagi",
    readStatusUnread: "Belum dibaca",
    readStatusRead: "Sudah dibaca",
    types: {
      pengumuman: "Pengumuman",
      pemberitahuan: "Pemberitahuan",
      saran: "Saran / Tips",
      system: "Sistem",
    },
    levelImportant: "Penting",
    justNow: "Baru saja",
    minutesAgo: (m) => `${m} mnt lalu`,
    hoursAgo: (h) => `${h} jam lalu`,
    yesterday: "Kemarin",
    daysAgo: (d) => `${d} hari lalu`,
  },
  en: {
    bellLabel: "Notifications",
    bellLabelUnread: (n) => `Notifications, ${n} unread`,
    heading: "Notifications",
    markAll: "Mark all as read",
    markingAll: "Updating...",
    emptyTitle: "No notifications yet",
    emptyDesc: "Admin messages and system alerts will show up here.",
    loadMore: "Load more",
    loadingMore: "Loading...",
    loading: "Loading notifications...",
    loadError: "Failed to load notifications.",
    retry: "Retry",
    readStatusUnread: "Unread",
    readStatusRead: "Read",
    types: {
      pengumuman: "Announcement",
      pemberitahuan: "Notice",
      saran: "Tips",
      system: "System",
    },
    levelImportant: "Important",
    justNow: "Just now",
    minutesAgo: (m) => `${m}m ago`,
    hoursAgo: (h) => `${h}h ago`,
    yesterday: "Yesterday",
    daysAgo: (d) => `${d}d ago`,
  },
};

const getSystemSeenStorageKey = (userId) => `sn:system-notif-seen:${userId || "anon"}`;

const readSeenSystemIds = (userId) => {
  try {
    const raw = localStorage.getItem(getSystemSeenStorageKey(userId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveSeenSystemIds = (userId, ids) => {
  try {
    localStorage.setItem(getSystemSeenStorageKey(userId), JSON.stringify(ids));
  } catch {
    // abaikan jika storage penuh / diblokir
  }
};

const formatNotifRelativeTime = (isoString, lang, nt) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  const diffMinutes = Math.floor((Date.now() - date.getTime()) / 60000);
  if (diffMinutes < 1) return nt.justNow;
  if (diffMinutes < 60) return nt.minutesAgo(diffMinutes);
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return nt.hoursAgo(diffHours);
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return nt.yesterday;
  if (diffDays < 30) return nt.daysAgo(diffDays);
  return date.toLocaleDateString(lang === "en" ? "en-US" : "id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const actionsRef = useRef(null);
  const notifWrapRef = useRef(null);
  const notifBtnRef = useRef(null);
  const profileWrapRef = useRef(null);
  const profileBtnRef = useRef(null);
  const profileItemRefs = useRef([]);
  const pendingProfileFocusRef = useRef(null);

  const [storedUser, setStoredUser] = useState(getStoredUser);
  const [lang, setLang] = useState(getInitialLang);
  const [systemNotifications, setSystemNotifications] = useState([]);
  const [seenSystemIds, setSeenSystemIds] = useState(() =>
    readSeenSystemIds(getStoredUser()?.id)
  );
  const [apiNotifications, setApiNotifications] = useState([]);
  const [apiUnreadCount, setApiUnreadCount] = useState(0);
  const [notifMeta, setNotifMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [notifLoading, setNotifLoading] = useState(false);
  const [notifLoadingMore, setNotifLoadingMore] = useState(false);
  const [notifError, setNotifError] = useState("");
  const [markingAll, setMarkingAll] = useState(false);
  const [showTranslate, setShowTranslate] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isEn = lang === "en";
  const nt = NOTIF_TEXT[lang] || NOTIF_TEXT.id;
  const currentUserId = storedUser?.id ?? null;
  const isActive = (path) => location.pathname === path;
  const isDashboardPage = location.pathname === "/dashboard" || location.pathname === "/dashboard/";
  const displayName = toTitleCase(storedUser?.name) || (isEn ? "User" : "Pengguna");
  const userEmail = (storedUser?.email || "").trim();
  const homePath = storedUser?.role === "admin" ? "/admin" : "/dashboard";

  const fetchNotifications = useCallback(
    async (page = 1, { append = false, silent = false } = {}) => {
      if (!localStorage.getItem("token")) return;
      if (append) {
        setNotifLoadingMore(true);
      } else if (!silent) {
        setNotifLoading(true);
      }

      try {
        const res = await api.get("/notifications", {
          params: { page, per_page: NOTIF_PER_PAGE },
        });
        const payload = res.data?.data || {};
        const incoming = Array.isArray(payload.items) ? payload.items : [];
        const incomingMeta = payload.meta || {
          current_page: page,
          last_page: 1,
          total: incoming.length,
        };

        setApiUnreadCount(Number(payload.unread_count || 0));
        setNotifMeta(incomingMeta);
        setNotifError("");

        if (append) {
          setApiNotifications((prev) => {
            const seen = new Set(prev.map((item) => item.id));
            const extra = incoming.filter((item) => !seen.has(item.id));
            return [...prev, ...extra];
          });
        } else {
          setApiNotifications(incoming);
        }
      } catch {
        if (!silent) {
          setNotifError(nt.loadError);
        }
      } finally {
        if (append) {
          setNotifLoadingMore(false);
        } else if (!silent) {
          setNotifLoading(false);
        }
      }
    },
    [nt.loadError]
  );

  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    let active = true;
    api.get("/dashboard-summary")
      .then((res) => {
        if (!active) return;
        if (res.data?.user) {
          setStoredUser(res.data.user);
          setSeenSystemIds(readSeenSystemIds(res.data.user.id));
        }
        if (Array.isArray(res.data?.notifications)) {
          setSystemNotifications(
            res.data.notifications.map((item) => ({
              ...item,
              id: `sys-${item.id}`,
              source: "system",
              kind: "system",
              level: "info",
              title: item.text || "",
              body: "",
              legacyTime: item.time || "",
            }))
          );
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  // Polling notifikasi setiap 60 detik, berhenti saat tab tidak aktif
  useEffect(() => {
    if (!localStorage.getItem("token")) return undefined;

    let active = true;
    let intervalId = null;

    const loadInitialSilent = () => {
      api
        .get("/notifications", { params: { page: 1, per_page: NOTIF_PER_PAGE } })
        .then((res) => {
          if (!active) return;
          const payload = res.data?.data || {};
          const incoming = Array.isArray(payload.items) ? payload.items : [];
          setApiUnreadCount(Number(payload.unread_count || 0));
          setNotifMeta(
            payload.meta || {
              current_page: 1,
              last_page: 1,
              total: incoming.length,
            }
          );
          setNotifError("");
          setApiNotifications(incoming);
        })
        .catch(() => {});
    };

    const startPolling = () => {
      if (intervalId !== null || document.hidden) return;
      intervalId = window.setInterval(() => {
        if (!document.hidden) {
          loadInitialSilent();
        }
      }, NOTIF_POLL_MS);
    };

    const stopPolling = () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopPolling();
      } else {
        loadInitialSilent();
        startPolling();
      }
    };

    loadInitialSilent();
    startPolling();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      active = false;
      stopPolling();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  const unseenSystemCount = useMemo(
    () => systemNotifications.filter((item) => !seenSystemIds.includes(item.id)).length,
    [systemNotifications, seenSystemIds]
  );

  const totalUnreadCount = apiUnreadCount + unseenSystemCount;

  const mergedNotifications = useMemo(() => {
    const backendItems = apiNotifications.map((item) => ({
      ...item,
      source: "backend",
    }));
    const sysItems = systemNotifications.map((item) => ({
      ...item,
      read_at: seenSystemIds.includes(item.id) ? "seen" : null,
    }));
    return [...backendItems, ...sysItems];
  }, [apiNotifications, systemNotifications, seenSystemIds]);

  const handleNotifItemClick = async (item) => {
    if (item.source === "system") {
      if (!seenSystemIds.includes(item.id)) {
        const nextIds = [...seenSystemIds, item.id];
        setSeenSystemIds(nextIds);
        saveSeenSystemIds(currentUserId, nextIds);
      }
      return;
    }

    if (item.read_at) return;

    try {
      const res = await api.post(`/notifications/${item.id}/read`);
      const data = res.data?.data || {};
      const readAt = data.read_at || new Date().toISOString();
      setApiNotifications((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, read_at: readAt } : n))
      );
      if (typeof data.unread_count === "number") {
        setApiUnreadCount(data.unread_count);
      } else {
        setApiUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch {
      // biarkan state tidak berubah jika request gagal
    }
  };

  const handleMarkAllRead = async () => {
    if (markingAll || totalUnreadCount === 0) return;
    setMarkingAll(true);

    try {
      if (apiUnreadCount > 0) {
        await api.post("/notifications/read-all");
        const nowIso = new Date().toISOString();
        setApiNotifications((prev) =>
          prev.map((n) => (n.read_at ? n : { ...n, read_at: nowIso }))
        );
        setApiUnreadCount(0);
      }
      if (systemNotifications.length > 0) {
        const allSysIds = Array.from(
          new Set([...seenSystemIds, ...systemNotifications.map((s) => s.id)])
        );
        setSeenSystemIds(allSysIds);
        saveSeenSystemIds(currentUserId, allSysIds);
      }
    } catch {
      // abaikan, biarkan user coba lagi
    } finally {
      setMarkingAll(false);
    }
  };

  const handleLoadMoreNotifs = () => {
    if (notifLoadingMore || notifMeta.current_page >= notifMeta.last_page) return;
    fetchNotifications(notifMeta.current_page + 1, { append: true });
  };

  const closeAllMenus = () => {
    setShowTranslate(false);
    setShowNotif(false);
    setShowProfile(false);
    setMenuOpen(false);
  };

  useEffect(() => {
    const handlePointerDown = (e) => {
      if (actionsRef.current && !actionsRef.current.contains(e.target)) {
        setShowTranslate(false);
        setShowNotif(false);
        setShowProfile(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        const shouldRestoreProfileFocus =
          profileWrapRef.current && profileWrapRef.current.contains(document.activeElement);
        const shouldRestoreNotifFocus =
          showNotif ||
          (notifWrapRef.current && notifWrapRef.current.contains(document.activeElement));
        setShowTranslate(false);
        setShowNotif(false);
        setShowProfile(false);
        setMenuOpen(false);
        if (shouldRestoreProfileFocus) {
          profileBtnRef.current?.focus();
        } else if (shouldRestoreNotifFocus) {
          notifBtnRef.current?.focus();
        }
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showNotif]);

  useEffect(() => {
    if (showProfile && pendingProfileFocusRef.current !== null) {
      const index = pendingProfileFocusRef.current;
      pendingProfileFocusRef.current = null;
      profileItemRefs.current[index]?.focus();
    }
  }, [showProfile]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === "lang" || e.key === "lang_manual") {
        setLang(getInitialLang());
      }
    };
    const handleLangChange = (e) => {
      if (e.detail === "id" || e.detail === "en") {
        setLang(e.detail);
      }
    };
    window.addEventListener("storage", handleStorage);
    window.addEventListener("sn-lang-change", handleLangChange);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("sn-lang-change", handleLangChange);
    };
  }, []);

  const handleSelectLang = (code) => {
    localStorage.setItem("lang_manual", "1");
    localStorage.setItem("lang", code);
    setLang(code);
    setShowTranslate(false);
    window.dispatchEvent(new CustomEvent("sn-lang-change", { detail: code }));
  };

  const handleLogout = () => logoutSession(navigate);

  const handleProfileButtonKeyDown = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const targetIndex = e.key === "ArrowUp" ? 1 : 0;
      if (showProfile) {
        profileItemRefs.current[targetIndex]?.focus();
      } else {
        pendingProfileFocusRef.current = targetIndex;
        setShowProfile(true);
        setShowTranslate(false);
        setShowNotif(false);
        setMenuOpen(false);
      }
    }
  };

  const handleProfileMenuKeyDown = (e) => {
    const items = profileItemRefs.current.filter(Boolean);
    if (items.length === 0) return;

    const currentIndex = items.indexOf(document.activeElement);

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % items.length;
      items[nextIndex]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prevIndex = currentIndex <= 0 ? items.length - 1 : currentIndex - 1;
      items[prevIndex]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items[items.length - 1]?.focus();
    }
  };

  const handleProfileBlur = (e) => {
    if (
      e.relatedTarget &&
      profileWrapRef.current &&
      !profileWrapRef.current.contains(e.relatedTarget)
    ) {
      setShowProfile(false);
    }
  };

  const navItems = [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/calendar", label: isEn ? "Calendar" : "Kalender" },
    { to: "/cloud", label: "Cloud" },
    { to: "/collaboration", label: isEn ? "Collaboration" : "Kolaborasi" },
    ...(storedUser?.role === "admin" ? [{ to: "/admin", label: isEn ? "Admin Panel" : "Panel Admin" }] : []),
  ];

  const bottomNavItems = [
    { to: "/dashboard", label: "Dashboard", icon: "ri-home-5-line", activeIcon: "ri-home-5-fill" },
    { to: "/calendar", label: isEn ? "Calendar" : "Kalender", icon: "ri-calendar-event-line", activeIcon: "ri-calendar-event-fill" },
    { to: "/cloud", label: "Cloud", icon: "ri-cloud-line", activeIcon: "ri-cloud-fill" },
    { to: "/collaboration", label: isEn ? "Collaboration" : "Kolaborasi", icon: "ri-team-line", activeIcon: "ri-team-fill" },
  ];

  return (
    <>
    <header className={styles.header}>
      <nav className={styles.inner} aria-label={isEn ? "Main navigation" : "Navigasi utama"}>
        <Brand to={homePath} onClick={closeAllMenus} />

        {!isDashboardPage && (
          <ul className={styles.links}>
            {navItems.map((item) => {
              const active = isActive(item.to);
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className={`${styles.link} ${active ? styles.active : ""}`}
                    aria-current={active ? "page" : undefined}
                    onClick={closeAllMenus}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        <div className={styles.actions} ref={actionsRef}>
          <div className={styles.utilGroup}>
            <div className={styles.dropdownWrap}>
              <button
                type="button"
                className={styles.utilBtn}
                aria-label={isEn ? "Select Language" : "Pilih Bahasa"}
                aria-expanded={showTranslate}
                onClick={() => {
                  setShowTranslate((prev) => !prev);
                  setShowNotif(false);
                  setShowProfile(false);
                  setMenuOpen(false);
                }}
              >
                <i className="ri-translate-2" aria-hidden="true"></i>
              </button>

              {showTranslate && (
                <div className={styles.dropdown} role="menu">
                  <div className={styles.dropdownHeader}>
                    {isEn ? "Select Language" : "Pilih Bahasa"}
                  </div>
                  {[
                    { code: "id", label: "Indonesia", flag: "id" },
                    { code: "en", label: "English", flag: "gb" },
                  ].map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      role="menuitem"
                      className={styles.dropdownItem}
                      onClick={() => handleSelectLang(opt.code)}
                    >
                      <img
                        src={`https://flagcdn.com/w20/${opt.flag}.png`}
                        alt=""
                        className={styles.flag}
                      />
                      <span>{opt.label}</span>
                      {lang === opt.code && <span className={styles.langCheck}>✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className={styles.dropdownWrap} ref={notifWrapRef}>
              <button
                ref={notifBtnRef}
                id="navbar-notif-button"
                type="button"
                className={styles.utilBtn}
                aria-label={
                  totalUnreadCount > 0
                    ? nt.bellLabelUnread(totalUnreadCount)
                    : nt.bellLabel
                }
                aria-expanded={showNotif}
                aria-controls="navbar-notif-panel"
                onClick={() => {
                  const nextOpen = !showNotif;
                  setShowNotif(nextOpen);
                  setShowTranslate(false);
                  setShowProfile(false);
                  setMenuOpen(false);
                  if (nextOpen) {
                    fetchNotifications(1);
                  }
                }}
              >
                <i className="ri-notification-3-line" aria-hidden="true"></i>
                {totalUnreadCount > 0 && (
                  <span className={styles.notifBadge} aria-hidden="true">
                    {totalUnreadCount > 99 ? "99+" : totalUnreadCount}
                  </span>
                )}
              </button>

              {showNotif && (
                <div
                  id="navbar-notif-panel"
                  className={`${styles.dropdown} ${styles.notifDropdown}`}
                  role="region"
                  aria-labelledby="navbar-notif-heading"
                >
                  <div className={styles.notifHeader}>
                    <span id="navbar-notif-heading" className={styles.notifHeading}>
                      {nt.heading}
                    </span>
                    {totalUnreadCount > 0 && (
                      <button
                        type="button"
                        className={styles.notifMarkAllBtn}
                        onClick={handleMarkAllRead}
                        disabled={markingAll}
                      >
                        {markingAll ? nt.markingAll : nt.markAll}
                      </button>
                    )}
                  </div>

                  {notifLoading && mergedNotifications.length === 0 ? (
                    <div className={styles.notifState}>
                      <span className={styles.notifStateText}>{nt.loading}</span>
                    </div>
                  ) : notifError && mergedNotifications.length === 0 ? (
                    <div className={styles.notifState} role="alert">
                      <span className={styles.notifStateText}>{notifError}</span>
                      <button
                        type="button"
                        className={styles.notifActionBtn}
                        onClick={() => fetchNotifications(1)}
                      >
                        {nt.retry}
                      </button>
                    </div>
                  ) : mergedNotifications.length === 0 ? (
                    <div className={styles.notifEmptyWrap}>
                      <Noti expression="tidur" size={56} decorative />
                      <strong className={styles.notifEmptyTitle}>{nt.emptyTitle}</strong>
                      <p className={styles.notifEmptyDesc}>{nt.emptyDesc}</p>
                    </div>
                  ) : (
                    <>
                      <div className={styles.notifList}>
                        {mergedNotifications.map((item) => {
                          const isImportant = item.level === "penting";
                          const isUnread = !item.read_at;
                          const typeKey =
                            item.source === "system"
                              ? "system"
                              : NOTIF_TYPE_META[item.kind]
                                ? item.kind
                                : "pengumuman";
                          const metaInfo = NOTIF_TYPE_META[typeKey];
                          const toneCls = isImportant
                            ? styles.notifToneCoral
                            : styles[metaInfo.toneClass];
                          const timeLabel =
                            item.source === "system"
                              ? item.legacyTime
                              : formatNotifRelativeTime(item.created_at, lang, nt);

                          return (
                            <button
                              key={item.id}
                              type="button"
                              className={`${styles.notifCard} ${toneCls} ${
                                isUnread ? styles.notifCardUnread : styles.notifCardRead
                              }`}
                              onClick={() => handleNotifItemClick(item)}
                            >
                              <span className={styles.notifIconWrap} aria-hidden="true">
                                <i className={metaInfo.icon} />
                              </span>
                              <span className={styles.notifBody}>
                                <span className={styles.notifMetaRow}>
                                  <span className={styles.notifKindBadge}>
                                    {nt.types[typeKey]}
                                  </span>
                                  {isImportant && (
                                    <span className={styles.notifImportantBadge}>
                                      {nt.levelImportant}
                                    </span>
                                  )}
                                  {isUnread && (
                                    <span
                                      className={styles.notifUnreadDot}
                                      aria-label={nt.readStatusUnread}
                                    />
                                  )}
                                </span>
                                <span className={styles.notifTitle}>{item.title}</span>
                                {item.body && (
                                  <span className={styles.notifText}>{item.body}</span>
                                )}
                                {timeLabel && (
                                  <span className={styles.notifTime}>{timeLabel}</span>
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {notifMeta.current_page < notifMeta.last_page && (
                        <div className={styles.notifFooter}>
                          <button
                            type="button"
                            className={styles.notifActionBtn}
                            onClick={handleLoadMoreNotifs}
                            disabled={notifLoadingMore}
                          >
                            {notifLoadingMore ? nt.loadingMore : nt.loadMore}
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
            <div
              className={styles.dropdownWrap}
              ref={profileWrapRef}
              onBlur={handleProfileBlur}
            >
              <button
                ref={profileBtnRef}
                id="navbar-profile-button"
                type="button"
                className={`${styles.utilBtn} ${styles.profileBtn} ${
                  isActive("/profile") || showProfile ? styles.profileBtnActive : ""
                }`}
                aria-label={isEn ? "Profile menu" : "Menu profil"}
                aria-expanded={showProfile}
                aria-haspopup="menu"
                aria-controls="navbar-profile-menu"
                onClick={() => {
                  setShowProfile((prev) => !prev);
                  setShowTranslate(false);
                  setShowNotif(false);
                  setMenuOpen(false);
                }}
                onKeyDown={handleProfileButtonKeyDown}
              >
                <i className="ri-user-3-line" aria-hidden="true"></i>
              </button>

              {showProfile && (
                <div
                  id="navbar-profile-menu"
                  className={`${styles.dropdown} ${styles.profileDropdown}`}
                  role="menu"
                  aria-labelledby="navbar-profile-button"
                  onKeyDown={handleProfileMenuKeyDown}
                >
                  <div className={styles.profileMenuHeader}>
                    <div className={styles.profileMenuName} title={displayName}>
                      {displayName}
                    </div>
                    {userEmail && (
                      <div className={styles.profileMenuEmail} title={userEmail}>
                        {userEmail}
                      </div>
                    )}
                  </div>

                  <div className={styles.profileMenuDivider} role="separator" />

                  <Link
                    ref={(el) => {
                      profileItemRefs.current[0] = el;
                    }}
                    to="/profile"
                    role="menuitem"
                    className={`${styles.profileMenuItem} ${
                      isActive("/profile") ? styles.profileMenuItemActive : ""
                    }`}
                    aria-current={isActive("/profile") ? "page" : undefined}
                    onClick={closeAllMenus}
                  >
                    <i className="ri-user-3-line" aria-hidden="true"></i>
                    <span>{isEn ? "Profile" : "Profil"}</span>
                  </Link>

                  <div className={styles.profileMenuDivider} role="separator" />

                  <button
                    ref={(el) => {
                      profileItemRefs.current[1] = el;
                    }}
                    type="button"
                    role="menuitem"
                    className={`${styles.profileMenuItem} ${styles.profileMenuLogout}`}
                    onClick={() => {
                      closeAllMenus();
                      handleLogout();
                    }}
                  >
                    <i className="ri-logout-box-r-line" aria-hidden="true"></i>
                    <span>{isEn ? "Logout" : "Keluar"}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {!isDashboardPage && storedUser?.role === "admin" && (
            <button
              type="button"
              className={styles.menuToggle}
              aria-label={
                menuOpen
                  ? isEn
                    ? "Close navigation menu"
                    : "Tutup menu navigasi"
                  : isEn
                    ? "Open navigation menu"
                    : "Buka menu navigasi"
              }
              aria-expanded={menuOpen}
              aria-controls="navbar-mobile-drawer"
              onClick={() => {
                setShowTranslate(false);
                setShowNotif(false);
                setShowProfile(false);
                setMenuOpen((prev) => !prev);
              }}
            >
              <i className={menuOpen ? "ri-close-line" : "ri-menu-line"} aria-hidden="true"></i>
            </button>
          )}
        </div>
      </nav>

      {!isDashboardPage && storedUser?.role === "admin" && menuOpen && (
        <>
          <div
            className={styles.drawerBackdrop}
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <div id="navbar-mobile-drawer" className={styles.mobileDrawer}>
            <ul className={styles.drawerList}>
              {navItems.map((item) => {
                const active = isActive(item.to);
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className={`${styles.drawerLink} ${active ? styles.drawerActive : ""}`}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMenuOpen(false)}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className={styles.drawerFooter}>
              <button
                type="button"
                onClick={() => {
                  closeAllMenus();
                  handleLogout();
                }}
                className={styles.drawerLogout}
              >
                {isEn ? "Logout" : "Keluar"}
              </button>
            </div>
          </div>
        </>
      )}
    </header>

    <nav className={styles.bottomNav} aria-label={isEn ? "Mobile navigation" : "Navigasi bawah"}>
      <ul className={styles.bottomNavList}>
        {bottomNavItems.map((item) => {
          const active = isActive(item.to);
          return (
            <li key={item.to} className={styles.bottomNavItem}>
              <Link
                to={item.to}
                className={`${styles.bottomNavLink} ${active ? styles.bottomNavActive : ""}`}
                aria-current={active ? "page" : undefined}
                onClick={closeAllMenus}
              >
                <i className={active ? item.activeIcon : item.icon} aria-hidden="true"></i>
                <span className={styles.bottomNavLabel}>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
    </>
  );
};

export default Navbar;
