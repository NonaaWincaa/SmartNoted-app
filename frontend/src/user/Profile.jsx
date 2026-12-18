import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { getInitialLang, logoutSession, toTitleCase } from "../services/api";
import { PROFILE_TRANSLATIONS } from "./profileTranslations";
import Noti from "../components/Noti";
import styles from "./Profile.module.css";

const NOTIF_PREFS_KEY = "sn_profile_notif_prefs";
const DEFAULT_NOTIF_PREFS = {
  calendarReminders: true,
  collabInvites: true,
};

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

const getStoredNotifPrefs = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(NOTIF_PREFS_KEY));
    if (!parsed || typeof parsed !== "object") {
      return DEFAULT_NOTIF_PREFS;
    }
    return {
      calendarReminders:
        typeof parsed.calendarReminders === "boolean"
          ? parsed.calendarReminders
          : true,
      collabInvites:
        typeof parsed.collabInvites === "boolean" ? parsed.collabInvites : true,
    };
  } catch {
    return DEFAULT_NOTIF_PREFS;
  }
};

const splitFullName = (fullName) => {
  const formatted = toTitleCase(fullName);
  if (!formatted) {
    return { firstName: "", lastName: "" };
  }
  const parts = formatted.split(" ");
  return {
    firstName: parts[0] || "",
    lastName: parts.slice(1).join(" "),
  };
};

const Profile = () => {
  const navigate = useNavigate();
  const initialUser = getStoredUser();
  const initialNameParts = splitFullName(initialUser?.name);
  const hasSavedLocallyRef = useRef(false);
  const firstNameInputRef = useRef(null);

  const [lang, setLang] = useState(getInitialLang);
  const [user, setUser] = useState(initialUser);
  const [isEditing, setIsEditing] = useState(false);
  const [firstName, setFirstName] = useState(initialNameParts.firstName);
  const [lastName, setLastName] = useState(initialNameParts.lastName);
  const [baseline, setBaseline] = useState(initialNameParts);
  const [nameSaved, setNameSaved] = useState(false);

  const [notifPrefs, setNotifPrefs] = useState(getStoredNotifPrefs);
  const [notifSaved, setNotifSaved] = useState(false);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const handleLangChange = (e) => {
      if (e.detail === "en" || e.detail === "id") {
        setLang(e.detail);
      }
    };
    const handleStorage = (e) => {
      if (e.key === "lang" || e.key === "lang_manual") {
        setLang(getInitialLang());
      }
    };

    window.addEventListener("sn-lang-change", handleLangChange);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("sn-lang-change", handleLangChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get("/user")
      .then((res) => {
        if (!active || !res.data?.user) return;
        const freshUser = res.data.user;
        setUser(freshUser);
        if (!hasSavedLocallyRef.current) {
          const parts = splitFullName(freshUser.name);
          setFirstName(parts.firstName);
          setLastName(parts.lastName);
          setBaseline(parts);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isEditing) {
      firstNameInputRef.current?.focus();
    }
  }, [isEditing]);

  const t = PROFILE_TRANSLATIONS[lang] || PROFILE_TRANSLATIONS.id;
  const fullName = [baseline.firstName, baseline.lastName].filter(Boolean).join(" ");
  const displayName = toTitleCase(fullName) || t.defaultName;
  const userEmail = (user?.email || "").trim();
  const isVerified = Boolean(user?.email_verified_at);
  const isDirty = firstName !== baseline.firstName || lastName !== baseline.lastName;

  const handleStartEdit = () => {
    setFirstName(baseline.firstName);
    setLastName(baseline.lastName);
    setNameSaved(false);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setFirstName(baseline.firstName);
    setLastName(baseline.lastName);
    setIsEditing(false);
  };

  // TODO: Hubungkan simpan nama ke endpoint backend (mis. PUT /api/user/profile) jika sudah tersedia.
  const handleSubmitName = (e) => {
    e.preventDefault();
    const nextFirst = toTitleCase(firstName);
    const nextLast = toTitleCase(lastName);
    if (!nextFirst) return;
    hasSavedLocallyRef.current = true;
    setFirstName(nextFirst);
    setLastName(nextLast);
    setBaseline({ firstName: nextFirst, lastName: nextLast });
    setIsEditing(false);
    setNameSaved(true);
  };

  // TODO: Hubungkan preferensi notifikasi ke endpoint backend (mis. PUT /api/user/notifications) jika sudah tersedia.
  const handleToggleNotif = (key) => {
    const nextPrefs = {
      ...notifPrefs,
      [key]: !notifPrefs[key],
    };
    setNotifPrefs(nextPrefs);
    try {
      localStorage.setItem(NOTIF_PREFS_KEY, JSON.stringify(nextPrefs));
    } catch {
      // Abaikan kegagalan penulisan storage (mis. mode privat)
    }
    setNotifSaved(true);
  };

  const handleLogout = () => logoutSession(navigate);

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div className={styles.pageHeaderText}>
          <h1 className={styles.pageTitle}>{t.pageTitle}</h1>
          <p className={styles.pageSubtitle}>{t.pageSubtitle}</p>
        </div>
        <Noti expression="senang" size={68} className={styles.headerNoti} />
      </header>

      <div className={styles.stack}>
        {/* 1. Kartu Profil Utama */}
        <section
          className={`${styles.card} ${styles.profileCard}`}
          aria-label={t.identityLabel}
        >
          <div className={styles.coverBanner} aria-hidden="true">
            <span className={styles.decorCircleBlue} />
            <span className={styles.decorBlockAmber} />
            <span className={styles.decorCircleTosca} />
          </div>

          <div className={styles.profileBody}>
            <div className={styles.profileTopRow}>
              <div
                className={styles.avatar}
                role="img"
                aria-label={displayName}
              >
                {displayName
                  .split(/\s+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((w) => w.charAt(0).toUpperCase())
                  .join("") || "U"}
              </div>
              {!isEditing && (
                <button
                  type="button"
                  className={styles.outlineBtn}
                  onClick={handleStartEdit}
                >
                  {t.editNameBtn}
                </button>
              )}
            </div>

            <div className={styles.profileIdentity}>
              {isEditing ? (
                <form onSubmit={handleSubmitName} className={styles.nameForm}>
                  <div className={styles.nameGrid}>
                    <div className={styles.field}>
                      <label htmlFor="profile-first-name" className={styles.label}>
                        {t.firstNameLabel}
                      </label>
                      <input
                        ref={firstNameInputRef}
                        id="profile-first-name"
                        type="text"
                        className={styles.input}
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder={t.firstNamePlaceholder}
                        autoComplete="given-name"
                        required
                      />
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="profile-last-name" className={styles.label}>
                        {t.lastNameLabel}
                      </label>
                      <input
                        id="profile-last-name"
                        type="text"
                        className={styles.input}
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder={t.lastNamePlaceholder}
                        autoComplete="family-name"
                      />
                    </div>
                  </div>

                  <div className={styles.editActions}>
                    <button
                      type="submit"
                      className={styles.saveBtn}
                      disabled={!isDirty || !firstName.trim()}
                    >
                      {t.saveBtn}
                    </button>
                    <button
                      type="button"
                      className={styles.cancelBtn}
                      onClick={handleCancelEdit}
                    >
                      {t.cancelBtn}
                    </button>
                  </div>
                </form>
              ) : (
                <h2 className={styles.identityName}>{displayName}</h2>
              )}

              {userEmail && <p className={styles.identityEmail}>{userEmail}</p>}

              <div className={styles.identityBadges}>
                <span className={styles.roleBadge}>{t.roleLabel}</span>
                {isVerified && (
                  <span className={styles.verifiedBadge}>
                    <i className="ri-verified-badge-line" aria-hidden="true"></i>
                    <span>{t.verifiedLabel}</span>
                  </span>
                )}
                {nameSaved && (
                  <span className={styles.savedStatus} role="status" aria-live="polite">
                    <i className="ri-check-line" aria-hidden="true"></i>
                    <span>{t.savedStatus}</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 2. Dua Kolom Sejajar (Keamanan | Notifikasi) */}
        <div className={styles.twoCol}>
          <section
            className={`${styles.card} ${styles.topicCard}`}
            aria-labelledby="profile-security-heading"
          >
            <div className={styles.topicHeader}>
              <div className={styles.topicHeadingGroup}>
                <span className={`${styles.iconBox} ${styles.iconBlue}`} aria-hidden="true">
                  <i className="ri-lock-2-line"></i>
                </span>
                <div>
                  <h2 id="profile-security-heading" className={styles.cardTitle}>
                    {t.security.title}
                  </h2>
                  <p className={styles.cardDesc}>{t.security.desc}</p>
                </div>
              </div>
            </div>

            <div className={styles.cardControls}>
              {/* TODO: Aktifkan form ganti password setelah endpoint backend (mis. PUT /api/user/password) tersedia. */}
              <div className={styles.inlineControlGroup}>
                <button
                  type="button"
                  className={styles.outlineBtn}
                  disabled
                  aria-describedby="security-password-soon"
                >
                  {t.security.changePasswordBtn}
                </button>
                <span id="security-password-soon" className={styles.comingSoon}>
                  {t.security.comingSoon}
                </span>
              </div>

              <button
                type="button"
                className={styles.dangerTextBtn}
                onClick={handleLogout}
              >
                <i className="ri-logout-box-r-line" aria-hidden="true"></i>
                <span>{t.security.logoutBtn}</span>
              </button>
            </div>
          </section>

          <section
            className={`${styles.card} ${styles.topicCard}`}
            aria-labelledby="profile-notif-heading"
          >
            <div className={styles.topicHeader}>
              <div className={styles.topicHeadingGroup}>
                <span className={`${styles.iconBox} ${styles.iconAmber}`} aria-hidden="true">
                  <i className="ri-notification-3-line"></i>
                </span>
                <div>
                  <h2 id="profile-notif-heading" className={styles.cardTitle}>
                    {t.notifications.title}
                  </h2>
                  <p className={styles.cardDesc}>{t.notifications.desc}</p>
                </div>
              </div>
              {notifSaved && (
                <span className={styles.savedStatus} role="status" aria-live="polite">
                  <i className="ri-check-line" aria-hidden="true"></i>
                  <span>{t.savedStatus}</span>
                </span>
              )}
            </div>

            <div className={styles.switchList}>
              <div className={styles.switchRow}>
                <div className={styles.switchInfo}>
                  <span id="notif-calendar-label" className={styles.switchLabel}>
                    {t.notifications.calendarLabel}
                  </span>
                  <p id="notif-calendar-desc" className={styles.switchDesc}>
                    {t.notifications.calendarDesc}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={notifPrefs.calendarReminders}
                  aria-labelledby="notif-calendar-label"
                  aria-describedby="notif-calendar-desc"
                  className={styles.switchBtn}
                  onClick={() => handleToggleNotif("calendarReminders")}
                >
                  <span
                    className={`${styles.switchTrack} ${
                      notifPrefs.calendarReminders ? styles.switchTrackOn : ""
                    }`}
                    aria-hidden="true"
                  >
                    <span className={styles.switchThumb} />
                  </span>
                </button>
              </div>

              <div className={styles.switchRow}>
                <div className={styles.switchInfo}>
                  <span id="notif-collab-label" className={styles.switchLabel}>
                    {t.notifications.collabLabel}
                  </span>
                  <p id="notif-collab-desc" className={styles.switchDesc}>
                    {t.notifications.collabDesc}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={notifPrefs.collabInvites}
                  aria-labelledby="notif-collab-label"
                  aria-describedby="notif-collab-desc"
                  className={styles.switchBtn}
                  onClick={() => handleToggleNotif("collabInvites")}
                >
                  <span
                    className={`${styles.switchTrack} ${
                      notifPrefs.collabInvites ? styles.switchTrackOn : ""
                    }`}
                    aria-hidden="true"
                  >
                    <span className={styles.switchThumb} />
                  </span>
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* 3. Kartu Privasi Lebar Penuh */}
        <section className={styles.card} aria-labelledby="profile-privacy-heading">
          <div className={styles.privacyRow}>
            <div className={styles.topicHeadingGroup}>
              <span className={`${styles.iconBox} ${styles.iconTosca}`} aria-hidden="true">
                <i className="ri-shield-check-line"></i>
              </span>
              <div>
                <h2 id="profile-privacy-heading" className={styles.cardTitle}>
                  {t.privacy.title}
                </h2>
                <p className={styles.cardDesc}>{t.privacy.desc}</p>
              </div>
            </div>

            <Link to="/cloud" className={styles.linkBtn}>
              <span>{t.privacy.viewFilesLink}</span>
              <i className="ri-arrow-right-s-line" aria-hidden="true"></i>
            </Link>
          </div>
        </section>
      </div>

      <p className={styles.aboutNote}>{t.aboutLine}</p>
    </div>
  );
};

export default Profile;
