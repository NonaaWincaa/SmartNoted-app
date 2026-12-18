import { Link, useNavigate } from "react-router-dom";
import { logoutSession } from "../services/api";
import Brand from "./Brand";
import styles from "./Footer.module.css";

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

const PUBLIC_FEATURES = [
  { href: "#fitur", label: "Kalender tugas" },
  { href: "#fitur", label: "Cloud materi" },
  { href: "#fitur", label: "Ruang kolaborasi" },
  { href: "#tampilan", label: "Tampilan layar" },
];

const APP_FEATURES = [
  { to: "/calendar", label: "Kalender" },
  { to: "/cloud", label: "Cloud" },
  { to: "/collaboration", label: "Kolaborasi" },
  { to: "/dashboard", label: "Dashboard" },
];

const Footer = ({ variant = "publik" }) => {
  const navigate = useNavigate();
  const isApp = variant === "aplikasi";
  const user = isApp ? getStoredUser() : null;
  const brandTo = isApp ? (user?.role === "admin" ? "/admin" : "/dashboard") : "/";

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.footerGrid}>
          <div className={styles.footerBrandCol}>
            <Brand to={brandTo} tone="dark" className={styles.footerBrand} />
            <p className={styles.footerDesc}>
              Platform catatan, jadwal tugas, penyimpanan materi, dan ruang kolaborasi untuk mahasiswa.
            </p>
          </div>

          <div>
            <h3 className={styles.footerHeading}>Fitur</h3>
            <ul className={styles.footerList}>
              {isApp
                ? APP_FEATURES.map((item) => (
                    <li key={item.to}>
                      <Link to={item.to} className={styles.footerLink}>
                        {item.label}
                      </Link>
                    </li>
                  ))
                : PUBLIC_FEATURES.map((item) => (
                    <li key={item.label}>
                      <a href={item.href} className={styles.footerLink}>
                        {item.label}
                      </a>
                    </li>
                  ))}
            </ul>
          </div>

          <div>
            <h3 className={styles.footerHeading}>Akun</h3>
            <ul className={styles.footerList}>
              {isApp ? (
                <>
                  <li>
                    <Link to="/profile" className={styles.footerLink}>
                      Profil
                    </Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => logoutSession(navigate)}
                      className={`${styles.footerLink} ${styles.footerLinkBtn}`}
                    >
                      Keluar
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/login" className={styles.footerLink}>
                      Masuk
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className={styles.footerLink}>
                      Daftar
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div>
            <h3 className={styles.footerHeading}>Kontak</h3>
            <ul className={styles.footerList}>
              <li>
                <a href="mailto:halo@smartnoted.id" className={styles.footerLink}>
                  halo@smartnoted.id
                </a>
              </li>
              <li className={styles.footerNote}>Platform belajar mahasiswa</li>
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
