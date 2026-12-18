import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getInitialLang, logoutSession } from "../services/api";
import Brand from "./Brand";
import styles from "./Footer.module.css";

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

const FOOTER_TEXT = {
  id: {
    desc: "Platform catatan, jadwal tugas, penyimpanan materi, dan ruang kolaborasi untuk mahasiswa.",
    featuresHeading: "Fitur",
    accountHeading: "Akun",
    contactHeading: "Kontak",
    contactNote: "Platform belajar mahasiswa",
    publicFeatures: [
      { href: "#fitur", label: "Kalender tugas" },
      { href: "#fitur", label: "Cloud materi" },
      { href: "#fitur", label: "Ruang kolaborasi" },
      { href: "#cara-kerja", label: "Cara kerja" },
    ],
    appFeatures: [
      { to: "/calendar", label: "Kalender" },
      { to: "/cloud", label: "Cloud" },
      { to: "/collaboration", label: "Kolaborasi" },
      { to: "/dashboard", label: "Dashboard" },
    ],
    profile: "Profil",
    logout: "Keluar",
    login: "Masuk",
    register: "Daftar",
  },
  en: {
    desc: "A notes, task calendar, study cloud, and collaboration platform made for students.",
    featuresHeading: "Features",
    accountHeading: "Account",
    contactHeading: "Contact",
    contactNote: "Student study platform",
    publicFeatures: [
      { href: "#fitur", label: "Task calendar" },
      { href: "#fitur", label: "Material cloud" },
      { href: "#fitur", label: "Study rooms" },
      { href: "#cara-kerja", label: "How it works" },
    ],
    appFeatures: [
      { to: "/calendar", label: "Calendar" },
      { to: "/cloud", label: "Cloud" },
      { to: "/collaboration", label: "Collaboration" },
      { to: "/dashboard", label: "Dashboard" },
    ],
    profile: "Profile",
    logout: "Logout",
    login: "Sign In",
    register: "Sign Up",
  },
};

const Footer = ({ variant = "publik" }) => {
  const navigate = useNavigate();
  const [lang, setLang] = useState(getInitialLang);
  const t = FOOTER_TEXT[lang] || FOOTER_TEXT.id;
  const isApp = variant === "aplikasi";
  const user = isApp ? getStoredUser() : null;
  const brandTo = isApp ? (user?.role === "admin" ? "/admin" : "/dashboard") : "/";

  useEffect(() => {
    const handleLangChange = (e) => {
      if (e.detail === "id" || e.detail === "en") setLang(e.detail);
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

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.footerGrid}>
          <div className={styles.footerBrandCol}>
            <Brand to={brandTo} tone="dark" className={styles.footerBrand} />
            <p className={styles.footerDesc}>{t.desc}</p>
          </div>

          <div>
            <h3 className={styles.footerHeading}>{t.featuresHeading}</h3>
            <ul className={styles.footerList}>
              {isApp
                ? t.appFeatures.map((item) => (
                    <li key={item.to}>
                      <Link to={item.to} className={styles.footerLink}>
                        {item.label}
                      </Link>
                    </li>
                  ))
                : t.publicFeatures.map((item) => (
                    <li key={item.label}>
                      <a href={item.href} className={styles.footerLink}>
                        {item.label}
                      </a>
                    </li>
                  ))}
            </ul>
          </div>

          <div>
            <h3 className={styles.footerHeading}>{t.accountHeading}</h3>
            <ul className={styles.footerList}>
              {isApp ? (
                <>
                  <li>
                    <Link to="/profile" className={styles.footerLink}>
                      {t.profile}
                    </Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => logoutSession(navigate)}
                      className={`${styles.footerLink} ${styles.footerLinkBtn}`}
                    >
                      {t.logout}
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/login" className={styles.footerLink}>
                      {t.login}
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className={styles.footerLink}>
                      {t.register}
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div>
            <h3 className={styles.footerHeading}>{t.contactHeading}</h3>
            <ul className={styles.footerList}>
              <li>
                <a href="mailto:halo@smartnoted.id" className={styles.footerLink}>
                  halo@smartnoted.id
                </a>
              </li>
              <li className={styles.footerNote}>{t.contactNote}</li>
            </ul>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <p>&copy; 2026 Smart Noted</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
