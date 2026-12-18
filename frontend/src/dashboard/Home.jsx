import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Brand from "../components/Brand";
import Footer from "../components/Footer";
import Noti from "../components/Noti";
import Button from "../components/Button";
import Card from "../components/Card";
import { AuthDrawer } from "../auth/AuthShell";
import Login from "../auth/Login";
import Register from "../auth/Register";
import { getInitialLang } from "../services/api";
import { HOME_TRANSLATIONS } from "./homeTranslations";
import styles from "./Home.module.css";

const Home = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [lang, setLang] = useState(getInitialLang);
  const t = HOME_TRANSLATIONS[lang] || HOME_TRANSLATIONS.id;
  const authMode = searchParams.get("auth");
  const scrollRefs = useRef([]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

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

  useEffect(() => {
    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
    ) {
      return undefined;
    }

    const targets = scrollRefs.current.filter(Boolean);
    if (targets.length === 0) return undefined;

    // Progressive enhancement: elemen default terlihat; hanya sembunyikan sementara
    // elemen yang masih jauh di bawah lipatan layar dan didukung observer.
    const viewportHeight = window.innerHeight || 0;
    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > viewportHeight * 0.92) {
        el.classList.add(styles.revealInit);
      }
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.visible);
            entry.target.classList.remove(styles.revealInit);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -24px 0px" }
    );

    targets.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const openAuth = (mode) => {
    const next = new URLSearchParams(searchParams);
    next.set("auth", mode);
    setSearchParams(next);
  };

  const closeAuth = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("auth");
    setSearchParams(next);
  };

  const switchAuthMode = (nextMode) => {
    const next = new URLSearchParams(searchParams);
    next.set("auth", nextMode);
    setSearchParams(next);
  };

  return (
    <div className={styles.page}>
      {/* Organic Blobs */}
      <div className={styles.blob1}></div>
      <div className={styles.blob2}></div>

      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Brand />
          <nav className={styles.nav}>
            <a href="#fitur">{t.navFeatures}</a>
            <a href="#cara-kerja">{t.navSteps}</a>
          </nav>
          <div className={styles.authActions}>
            <button onClick={() => openAuth("login")} className={styles.loginBtn}>
              {t.loginBtn}
            </button>
            <Button variant="accent" onClick={() => openAuth("register")}>
              {t.registerBtn}
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <div className={styles.badge}>
              <span className={styles.badgePulse}></span>
              {t.heroBadge}
            </div>
            <h1 className={styles.heroTitle}>
              {t.heroTitleBefore}{" "}
              <span className={styles.highlight}>{t.heroTitleHighlight}</span> <br />
              {t.heroTitleAfter}
            </h1>
            <p className={styles.heroSubtitle}>{t.heroSubtitle}</p>
            <div className={styles.heroBtns}>
              <Button size="lg" onClick={() => openAuth("register")}>
                {t.heroCta}
              </Button>
              <a href="#fitur" className={styles.secondaryLink}>
                {t.heroSecondary}
              </a>
            </div>
          </div>
          <div className={styles.heroImage}>
            <div className={styles.notiWrapper}>
              <Noti size={240} expression="semangat" className={styles.notiMain} />
              <Card className={styles.floatingCard1}>
                <i className="ri-check-double-line" aria-hidden="true"></i> {t.floatDone}
              </Card>
              <Card className={styles.floatingCard2}>
                <i className="ri-file-pdf-fill" aria-hidden="true"></i> {t.floatFile}
              </Card>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="fitur" className={styles.features}>
          <div
            className={styles.sectionHeader}
            ref={(el) => {
              scrollRefs.current[0] = el;
            }}
          >
            <h2 className={styles.sectionTitle}>{t.featuresTitle}</h2>
            <p className={styles.sectionSubtitle}>{t.featuresSubtitle}</p>
          </div>

          <div className={styles.featureGrid}>
            {t.features.map((f, i) => (
              <Card
                key={f.key}
                className={`${styles.featureCard} ${styles[`featureCard_${f.variant}`]} ${i === 0 || i === 3 ? styles.featureWide : styles.featureCompact}`}
                ref={(el) => {
                  scrollRefs.current[i + 1] = el;
                }}
              >
                <div className={styles.featureCardTop}>
                  <div className={`${styles.iconBox} ${styles[f.variant]}`}>
                    <i className={f.icon} aria-hidden="true"></i>
                  </div>
                  <div className={styles.featureFloatWrap}>
                    <span className={`${styles.featureFloatChip} ${styles[`chip_${f.variant}`]}`}>
                      <i className={f.chipIcon} aria-hidden="true"></i>
                      <span>{f.chip}</span>
                    </span>
                  </div>
                </div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
                <Noti
                  size={60}
                  expression={f.expression}
                  className={styles.featureNoti}
                />
              </Card>
            ))}
          </div>
        </section>

        {/* Steps Section */}
        <section id="cara-kerja" className={styles.steps}>
          <div className={styles.stepsInner}>
            <div
              className={styles.stepsText}
              ref={(el) => {
                scrollRefs.current[5] = el;
              }}
            >
              <h2 className={styles.sectionTitle}>{t.stepsTitle}</h2>
              <div className={styles.stepList}>
                {t.steps.map((step) => (
                  <div key={step.num} className={styles.stepItem}>
                    <div className={styles.stepNum}>{step.num}</div>
                    <div>
                      <h4>{step.title}</h4>
                      <p>{step.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div
              className={styles.stepsMedia}
              ref={(el) => {
                scrollRefs.current[6] = el;
              }}
            >
              <Noti size={300} expression="senang" />
            </div>
          </div>
        </section>
      </main>

      <Footer variant="publik" />

      {authMode && (
        <AuthDrawer mode={authMode} onClose={closeAuth}>
          {authMode === "login" ? (
            <Login onSwitchMode={() => switchAuthMode("register")} onClose={closeAuth} />
          ) : (
            <Register onSwitchMode={() => switchAuthMode("login")} onClose={closeAuth} />
          )}
        </AuthDrawer>
      )}
    </div>
  );
};

export default Home;
