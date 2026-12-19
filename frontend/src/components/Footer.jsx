import { useEffect, useState } from "react";
import { getInitialLang } from "../services/api";
import Brand from "./Brand";
import styles from "./Footer.module.css";

const CONTACT_EMAIL = "halo@smartnoted.id";
const CONTACT_PHONE = {
  display: "0851-9921-3852",
  href: "tel:+6285199213852",
};

// TODO: Ganti URL placeholder berikut dengan tautan akun resmi Smart Noted
const SOCIAL_LINKS = [
  {
    id: "instagram",
    name: "Instagram",
    href: "https://instagram.com/", // TODO: isi akun resmi Instagram
    icon: "ri-instagram-line",
  },
  {
    id: "facebook",
    name: "Facebook",
    href: "https://facebook.com/", // TODO: isi akun resmi Facebook
    icon: "ri-facebook-fill",
  },
  {
    id: "x",
    name: "X",
    href: "https://x.com/", // TODO: isi akun resmi X/Twitter
    icon: "ri-twitter-x-fill",
  },
  {
    id: "youtube",
    name: "YouTube",
    href: "https://youtube.com/", // TODO: isi channel resmi YouTube
    icon: "ri-youtube-fill",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    href: "https://linkedin.com/", // TODO: isi halaman resmi LinkedIn
    icon: "ri-linkedin-fill",
  },
  {
    id: "tiktok",
    name: "TikTok",
    href: "https://tiktok.com/", // TODO: isi akun resmi TikTok
    icon: "ri-tiktok-fill",
  },
];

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
    contactHeading: "Kontak",
    followHeading: "Ikuti Kami",
  },
  en: {
    desc: "A notes, task calendar, study cloud, and collaboration platform made for students.",
    contactHeading: "Contact",
    followHeading: "Follow Us",
  },
};

const Footer = ({ variant = "publik" }) => {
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

          <div className={styles.footerInfoCol}>
            <section aria-labelledby="footer-contact-heading" className={styles.footerSection}>
              <h3 id="footer-contact-heading" className={styles.footerHeading}>
                {t.contactHeading}
              </h3>
              <ul className={styles.contactList}>
                <li>
                  <a href={`mailto:${CONTACT_EMAIL}`} className={styles.contactLink}>
                    <span className={styles.iconCircle} aria-hidden="true">
                      <i className="ri-mail-line" />
                    </span>
                    <span className={styles.contactText}>{CONTACT_EMAIL}</span>
                  </a>
                </li>
                <li>
                  <a href={CONTACT_PHONE.href} className={styles.contactLink}>
                    <span className={styles.iconCircle} aria-hidden="true">
                      <i className="ri-phone-line" />
                    </span>
                    <span className={styles.contactText}>{CONTACT_PHONE.display}</span>
                  </a>
                </li>
              </ul>
            </section>

            <section aria-labelledby="footer-follow-heading" className={styles.footerSection}>
              <h3 id="footer-follow-heading" className={styles.footerHeading}>
                {t.followHeading}
              </h3>
              <ul className={styles.socialList}>
                {SOCIAL_LINKS.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${item.name} Smart Noted`}
                      className={styles.socialLink}
                    >
                      <i className={item.icon} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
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
