import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api, { getInitialLang, logoutSession, toTitleCase } from "../services/api";
import Brand from "./Brand";
import styles from "./Navbar.module.css";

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
  const profileWrapRef = useRef(null);
  const profileBtnRef = useRef(null);
  const profileItemRefs = useRef([]);
  const pendingProfileFocusRef = useRef(null);

  const [storedUser, setStoredUser] = useState(getStoredUser);
  const [lang, setLang] = useState(getInitialLang);
  const [notifications, setNotifications] = useState([]);
  const [showTranslate, setShowTranslate] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isEn = lang === "en";
  const isActive = (path) => location.pathname === path;
  const isDashboardPage = location.pathname === "/dashboard" || location.pathname === "/dashboard/";
  const displayName = toTitleCase(storedUser?.name) || (isEn ? "User" : "Pengguna");
  const userEmail = (storedUser?.email || "").trim();
  const homePath = storedUser?.role === "admin" ? "/admin" : "/dashboard";

  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    let active = true;
    api.get("/dashboard-summary")
      .then((res) => {
        if (!active) return;
        if (res.data?.user) {
          setStoredUser(res.data.user);
        }
        if (Array.isArray(res.data?.notifications)) {
          setNotifications(res.data.notifications);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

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
        setShowTranslate(false);
        setShowNotif(false);
        setShowProfile(false);
        setMenuOpen(false);
        if (shouldRestoreProfileFocus) {
          profileBtnRef.current?.focus();
        }
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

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

            <div className={styles.dropdownWrap}>
              <button
                type="button"
                className={styles.utilBtn}
                aria-label={isEn ? "Notifications" : "Notifikasi"}
                aria-expanded={showNotif}
                onClick={() => {
                  setShowNotif((prev) => !prev);
                  setShowTranslate(false);
                  setShowProfile(false);
                  setMenuOpen(false);
                }}
              >
                <i className="ri-notification-3-line" aria-hidden="true"></i>
                {notifications.length > 0 && (
                  <span className={styles.notifBadge}>{notifications.length}</span>
                )}
              </button>

              {showNotif && (
                <div className={`${styles.dropdown} ${styles.notifDropdown}`}>
                  <div className={styles.dropdownHeader}>
                    {isEn ? "Latest Notifications" : "Notifikasi Terbaru"}
                  </div>
                  {notifications.length === 0 ? (
                    <p className={styles.notifEmpty}>
                      {isEn ? "No new notifications yet." : "Belum ada notifikasi baru."}
                    </p>
                  ) : (
                    <div className={styles.notifList}>
                      {notifications.map((item) => (
                        <div key={item.id} className={styles.notifItem}>
                          <i
                            className={`ri-notification-2-line ${styles.notifIcon}`}
                            aria-hidden="true"
                          ></i>
                          <div className={styles.notifBody}>
                            <p>{item.text}</p>
                            <span>{item.time}</span>
                          </div>
                        </div>
                      ))}
                    </div>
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
