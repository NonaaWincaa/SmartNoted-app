import { useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import Brand from "../components/Brand";
import Footer from "../components/Footer";
import { AuthDrawer } from "../auth/AuthShell";
import Login from "../auth/Login";
import Register from "../auth/Register";
import styles from "./Home.module.css";

/* Ikon berupa SVG langsung di halaman, jadi tidak bergantung pada font ikon dari internet. */
const Icon = ({ children }) => (
  <svg
    className={styles.featureIcon}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const FEATURES = [
  {
    title: "Kalender tugas",
    text: "Catat tugas dengan tenggat dan prioritas, lalu lihat semuanya per bulan.",
    tone: "iconBlue",
    icon: (
      <Icon>
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4" />
      </Icon>
    ),
  },
  {
    title: "Cloud materi",
    text: "Simpan PDF, gambar, dan dokumen kuliah. Cari dan kelola dari satu daftar.",
    tone: "iconAmber",
    icon: (
      <Icon>
        <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
      </Icon>
    ),
  },
  {
    title: "Ruang kolaborasi",
    text: "Buat room, bagikan kodenya ke teman, dan diskusi kelompok lewat chat.",
    tone: "iconTosca",
    icon: (
      <Icon>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
        <circle cx="17.5" cy="9" r="2.5" />
        <path d="M17 14.2c2.6.3 4.5 2.2 4.5 5.3" />
      </Icon>
    ),
  },
  {
    title: "Dashboard ringkas",
    text: "Lihat tugas terdekat, file terbaru, dan room aktif begitu kamu masuk.",
    tone: "iconPurple",
    icon: (
      <Icon>
        <rect x="3" y="3" width="8" height="10" rx="2" />
        <rect x="13" y="3" width="8" height="6" rx="2" />
        <rect x="13" y="11" width="8" height="10" rx="2" />
        <rect x="3" y="15" width="8" height="6" rx="2" />
      </Icon>
    ),
  },
];

const PRODUCT_POINTS = [
  {
    title: "Kalender per bulan",
    text: "Lihat jadwal dan tenggat setiap mata kuliah dalam satu tampilan bulanan.",
  },
  {
    title: "Materi tersimpan di Cloud",
    text: "Modul PDF, catatan, dan berkas tugas tersimpan rapi dan mudah ditemukan.",
  },
  {
    title: "Diskusi kelompok",
    text: "Bahas progres tugas bersama anggota tim lewat room kolaborasi.",
  },
];

const STEPS = [
  { title: "Buat akun", text: "Cukup nama, email, dan password. Tidak butuh pengaturan rumit." },
  { title: "Catat tugas, simpan materi", text: "Isi kalender dengan tugasmu dan unggah file kuliah ke Cloud." },
  { title: "Ajak teman bekerja bareng", text: "Buat room, bagikan kodenya, lalu diskusi di chat kelompok." },
];

const parseAuthParam = (value) =>
  value === "login" || value === "register" ? value : null;

const Home = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const authMode = parseAuthParam(searchParams.get("auth"));

  const triggerRef = useRef(null);
  const shouldRestoreFocusRef = useRef(false);
  const firstInputRef = useRef(null);

  useEffect(() => {
    if (!authMode && shouldRestoreFocusRef.current) {
      shouldRestoreFocusRef.current = false;
      if (
        triggerRef.current instanceof HTMLElement &&
        triggerRef.current.isConnected
      ) {
        triggerRef.current.focus();
      }
    }
  }, [authMode]);

  const openAuth = (mode, triggerEl) => {
    if (triggerEl instanceof HTMLElement) {
      triggerRef.current = triggerEl;
    }
    shouldRestoreFocusRef.current = false;

    const next = new URLSearchParams(searchParams);
    next.set("auth", mode);
    setSearchParams(next);
  };

  const switchAuthMode = (nextMode) => {
    const next = new URLSearchParams(searchParams);
    next.set("auth", nextMode);
    setSearchParams(next);
  };

  const closeAuth = () => {
    shouldRestoreFocusRef.current = true;
    const next = new URLSearchParams(searchParams);
    next.delete("auth");
    setSearchParams(next);
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Brand />
          <nav className={styles.headerLinks} aria-label="Menu halaman awal">
            <a href="#fitur" className={styles.navLink}>Fitur</a>
            <a href="#cara-kerja" className={styles.navLink}>Cara kerja</a>
          </nav>
          <div className={styles.headerActions}>
            <button
              type="button"
              onClick={(e) => openAuth("login", e.currentTarget)}
              className={`${styles.navLink} ${styles.navBtn} ${
                authMode === "login" ? styles.navBtnActive : ""
              }`}
              aria-expanded={authMode === "login"}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={(e) => openAuth("register", e.currentTarget)}
              className={`${styles.btn} ${styles.btnAmber}`}
              aria-expanded={authMode === "register"}
            >
              Daftar
            </button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <section className={styles.heroSection}>
          <div className={styles.hero}>
            <div className={styles.heroText}>
              <h1 className={styles.title}>Semua catatan dan tugas kuliah, rapi di satu tempat.</h1>
              <p className={styles.lead}>
                Smart Noted menyatukan jadwal tugas, penyimpanan materi, dan ruang diskusi kelompok,
                jadi kamu tidak perlu berpindah-pindah aplikasi.
              </p>
              <div className={styles.heroButtons}>
                <button
                  type="button"
                  onClick={(e) => openAuth("register", e.currentTarget)}
                  className={`${styles.btn} ${styles.btnAmber} ${styles.btnLg}`}
                  aria-expanded={authMode === "register"}
                >
                  Mulai sekarang
                </button>
                <a href="#fitur" className={`${styles.btn} ${styles.btnOutline} ${styles.btnLg}`}>
                  Lihat fitur
                </a>
              </div>
            </div>
            <div className={styles.heroMedia}>
              <img
                src="/assets/hero-mahasiswa.svg"
                alt="Mahasiswa membawa tumpukan buku dengan kartu kalender tugas, Cloud materi, dan obrolan kelompok Smart Noted"
                width={600}
                height={600}
                className={styles.heroImage}
              />
            </div>
          </div>
        </section>

      <section id="fitur" className={styles.features}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Yang ada di dalam Smart Noted</h2>
            <p className={styles.sectionLead}>Empat bagian yang saling terhubung, dalam satu akun.</p>
          </div>
          <ul className={styles.featureGrid}>
            {FEATURES.map((f) => (
              <li key={f.title} className={styles.feature}>
                <div className={`${styles.featureIconBox} ${styles[f.tone]}`}>
                  {f.icon}
                </div>
                <h3 className={styles.featureTitle}>{f.title}</h3>
                <p className={styles.featureText}>{f.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="tampilan" className={styles.product} aria-labelledby="tampilan-heading">
        <div className={styles.container}>
          <div className={styles.productLayout}>
            <div className={styles.productIntro}>
              <h2 id="tampilan-heading" className={`${styles.sectionTitle} ${styles.productTitle}`}>
                Semua tugas dan materimu, satu layar
              </h2>
              <p className={`${styles.sectionLead} ${styles.productLead}`}>
                Pantau jadwal kuliah, dokumen PDF, dan catatan penting dalam ruang kerja yang rapi dan mudah dijangkau.
              </p>
            </div>

            <div className={styles.productMedia}>
              <img
                src="/assets/hero-meja-belajar.svg"
                alt="Tampilan meja belajar dengan laptop menampilkan kalender tugas Smart Noted, catatan deadline, dan kartu materi PDF di Cloud"
                width={720}
                height={560}
                loading="lazy"
                className={styles.productImage}
              />
            </div>

            <ol className={styles.productList}>
              {PRODUCT_POINTS.map((point, index) => (
                <li key={point.title} className={styles.productItem}>
                  <span className={styles.productNumber}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className={styles.productItemBody}>
                    <h3 className={styles.productItemTitle}>{point.title}</h3>
                    <p className={styles.productItemText}>{point.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section id="cara-kerja" className={styles.steps}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Cara mulainya</h2>
            <p className={styles.sectionLead}>Tiga langkah singkat untuk mulai menata kuliahmu hari ini.</p>
          </div>
          <ol className={styles.stepList}>
            {STEPS.map((s, i) => (
              <li key={s.title} className={styles.step}>
                <span className={styles.stepNumber}>{i + 1}</span>
                <h3 className={styles.stepTitle}>{s.title}</h3>
                <p className={styles.stepText}>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>

    <Footer variant="publik" />

    {authMode && (
      <AuthDrawer
        mode={authMode}
        onClose={closeAuth}
        firstInputRef={firstInputRef}
      >
        {authMode === "login" ? (
          <Login
            onSwitchMode={() => switchAuthMode("register")}
            onClose={closeAuth}
            firstInputRef={firstInputRef}
          />
        ) : (
          <Register
            onSwitchMode={() => switchAuthMode("login")}
            onClose={closeAuth}
            firstInputRef={firstInputRef}
          />
        )}
      </AuthDrawer>
    )}
  </div>
  );
};

export default Home;
