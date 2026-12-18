import React, { useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import Brand from "../components/Brand";
import Footer from "../components/Footer";
import Noti from "../components/Noti";
import Button from "../components/Button";
import Card from "../components/Card";
import { AuthDrawer } from "../auth/AuthShell";
import Login from "../auth/Login";
import Register from "../auth/Register";
import styles from "./Home.module.css";

const FEATURES = [
  {
    title: "Kalender Tugas",
    text: "Catat deadline kuliahmu dan lihat semua tugas dalam satu pandangan rapi. Gak ada lagi tugas yang terlewat!",
    variant: "blue",
    icon: "ri-calendar-todo-line",
    expression: "semangat"
  },
  {
    title: "Cloud Materi",
    text: "Simpan modul PDF, foto papan tulis, sampai catatan penting. Cari file jadi secepat kilat!",
    variant: "amber",
    icon: "ri-cloud-line",
    expression: "senang"
  },
  {
    title: "Ruang Kolaborasi",
    text: "Kerja kelompok makin seru. Bagikan kode room, diskusi di chat, dan selesaikan misi bareng teman.",
    variant: "mint",
    icon: "ri-group-line",
    expression: "semangat"
  },
  {
    title: "Catatan Pintar",
    text: "Tulis materi kuliah dengan editor simpel. Bisa di-pin, dikasih tag, dan link langsung ke file Cloud-mu.",
    variant: "purple",
    icon: "ri-book-open-line",
    expression: "senang"
  }
];

const Home = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const authMode = searchParams.get("auth");
  const scrollRefs = useRef([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.visible);
          }
        });
      },
      { threshold: 0.1 }
    );

    scrollRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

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
            <a href="#fitur">Fitur</a>
            <a href="#cara-kerja">Cara Kerja</a>
          </nav>
          <div className={styles.authActions}>
            <button onClick={() => openAuth("login")} className={styles.loginBtn}>Masuk</button>
            <Button variant="accent" onClick={() => openAuth("register")}>Daftar</Button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <div className={styles.badge}>
              <span className={styles.badgePulse}></span>
              Ruang Belajar Mahasiswa #1
            </div>
            <h1 className={styles.heroTitle}>
              Bikin Kuliah <span className={styles.highlight}>Makin Seru</span> <br />
              dan Gak Berantakan.
            </h1>
            <p className={styles.heroSubtitle}>
              Smart Noted bantu kamu rapihin tugas, materi, dan diskusi kelompok 
              dalam satu tempat yang asik. Fokus belajar, biar Noti yang jagain jadwalmu!
            </p>
            <div className={styles.heroBtns}>
              <Button size="lg" onClick={() => openAuth("register")}>Mulai Sekarang — Gratis!</Button>
              <a href="#fitur" className={styles.secondaryLink}>Lihat cara kerjanya</a>
            </div>
          </div>
          <div className={styles.heroImage}>
            <div className={styles.notiWrapper}>
              <Noti size={240} expression="semangat" className={styles.notiMain} />
              <Card className={styles.floatingCard1}>
                <i className="ri-check-double-line"></i> Tugas Beres!
              </Card>
              <Card className={styles.floatingCard2}>
                <i className="ri-file-pdf-fill"></i> Materi.pdf
              </Card>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="fitur" className={styles.features}>
          <div className={styles.sectionHeader} ref={(el) => (scrollRefs.current[0] = el)}>
            <h2 className={styles.sectionTitle}>Semua yang Kamu Butuhin</h2>
            <p className={styles.sectionSubtitle}>Didesain khusus buat mahasiswa yang pengen hidup lebih teratur.</p>
          </div>
          
          <div className={styles.featureGrid}>
            {FEATURES.map((f, i) => (
              <Card 
                key={i} 
                className={styles.featureCard} 
                hoverable 
                ref={(el) => (scrollRefs.current[i + 1] = el)}
              >
                <div className={`${styles.iconBox} ${styles[f.variant]}`}>
                  <i className={f.icon}></i>
                </div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
                <Noti size={60} expression={f.expression} className={styles.featureNoti} />
              </Card>
            ))}
          </div>
        </section>

        {/* Steps Section */}
        <section id="cara-kerja" className={styles.steps}>
          <div className={styles.stepsInner}>
             <div className={styles.stepsText} ref={(el) => (scrollRefs.current[5] = el)}>
                <h2 className={styles.sectionTitle}>Gak Pakai Ribet</h2>
                <div className={styles.stepList}>
                  <div className={styles.stepItem}>
                    <div className={styles.stepNum}>1</div>
                    <div>
                      <h4>Buat Akun</h4>
                      <p>Cuma butuh 30 detik. Noti siap nyambut kamu!</p>
                    </div>
                  </div>
                  <div className={styles.stepItem}>
                    <div className={styles.stepNum}>2</div>
                    <div>
                      <h4>Input Data Kuliah</h4>
                      <p>Masukin jadwal tugas dan materi yang numpuk di galeri.</p>
                    </div>
                  </div>
                  <div className={styles.stepItem}>
                    <div className={styles.stepNum}>3</div>
                    <div>
                      <h4>Nikmati Progresmu</h4>
                      <p>Pantau semua dari dashboard dan dapetkan XP setiap kamu rajin!</p>
                    </div>
                  </div>
                </div>
             </div>
             <div className={styles.stepsMedia} ref={(el) => (scrollRefs.current[6] = el)}>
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
