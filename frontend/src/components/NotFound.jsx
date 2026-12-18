import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getInitialLang } from "../services/api";
import Noti from "./Noti";
import Button from "./Button";
import styles from "./NotFound.module.css";

const TEXT = {
  id: {
    badge: "404 · Nyasar Nih",
    title: "Waduh, halamannya gak ketemu!",
    desc: "Kayaknya alamat yang kamu tuju salah ketik, udah pindah, atau lagi istirahat dulu.",
    homeBtn: "Kembali ke Beranda",
    dashboardBtn: "Buka Dashboard",
  },
  en: {
    badge: "404 · Lost in Space",
    title: "Oops, we couldn't find that page!",
    desc: "The link might be misspelled, moved somewhere else, or taking a quick nap.",
    homeBtn: "Back to Home",
    dashboardBtn: "Go to Dashboard",
  },
};

function NotFound() {
  const navigate = useNavigate();
  const [lang, setLang] = useState(getInitialLang);
  const t = TEXT[lang] || TEXT.id;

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
    <div className={styles.page}>
      <div className={styles.card}>
        <span className={styles.codeBadge}>{t.badge}</span>
        <Noti expression="bingung" size={124} className={styles.noti} />
        <h1 className={styles.title}>{t.title}</h1>
        <p className={styles.text}>{t.desc}</p>
        <div className={styles.actions}>
          <Button
            variant="primary"
            className={styles.ctaBtn}
            onClick={() => navigate("/dashboard")}
          >
            <i className="ri-dashboard-line" aria-hidden="true" />
            <span>{t.dashboardBtn}</span>
          </Button>
          <Button
            variant="secondary"
            className={styles.ctaBtn}
            onClick={() => navigate("/")}
          >
            <i className="ri-home-4-line" aria-hidden="true" />
            <span>{t.homeBtn}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
