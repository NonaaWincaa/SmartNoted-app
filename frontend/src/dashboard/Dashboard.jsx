import React, { useState, useEffect } from "react";
import "../styles/maindashboar.css";
import { Link } from "react-router-dom";
import api from "../services/api";

const Dashboard = () => {
  const [showNotif, setShowNotif] = useState(false);
  const [showTranslate, setShowTranslate] = useState(false);
  const [lang, setLang] = useState(() => localStorage.getItem("lang") || (navigator.language?.startsWith("en") ? "en" : "id"));
  const [userName, setUserName] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"))?.name || "John Doe";
    } catch {
      return "John Doe";
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem("lang", lang);
  }, [lang]);

  useEffect(() => {
    api.get("/dashboard-summary")
      .then((res) => {
        if (res.data?.user?.name) {
          setUserName(res.data.user.name);
        }
      })
      .catch(() => {});
  }, []);

  const isEn = lang === "en";

  return (
    <div className="dashboard-container">
      <div className="welcome-section">
        <div className="welcome-text">
          <h2>{isEn ? `Hello, ${userName}!` : `Halo, ${userName}!`}</h2>
          <p>{isEn ? "Let's continue your learning today." : "Ayo lanjutkan belajarmu hari ini."}</p>
        </div>

        <div className="header-actions">
          <div className="translate-center">
            <div className="translate-btn" onClick={() => { setShowTranslate(!showTranslate); setShowNotif(false); }}>
              <i className="ri-translate-2"></i>
            </div>
            {showTranslate && (
              <div className="translate-dropdown show">
                <div className="translate-header">{isEn ? "Select Language" : "Pilih Bahasa"}</div>
                {["en", "id"].map(code => (
                  <div key={code} className="lang-item" onClick={() => { setLang(code); setShowTranslate(false); }}>
                    <img src={`https://flagcdn.com/w20/${code === "en" ? "gb" : "id"}.png`} alt={code} />
                    <span>{code === "en" ? "English" : "Indonesia"} {lang === code ? "✓" : ""}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="notification-center">
            <div className="notif-btn" onClick={() => { setShowNotif(!showNotif); setShowTranslate(false); }}>
              <i className="ri-notification-3-line"></i>
              <span className="notif-badge">3</span>
            </div>

            {showNotif && (
              <div className="notif-dropdown show">
                <div className="notif-header">Notifikasi Terbaru</div>
                <div className="notif-item">
                  <i className="ri-team-line"></i>
                  <div className="notif-content">
                    <p><strong>Arief</strong> mengundang Anda ke Room Matematika.</p>
                    <span>5 menit yang lalu</span>
                  </div>
                </div>
                <div className="notif-item">
                  <i className="ri-calendar-event-line"></i>
                  <div className="notif-content">
                    <p>Tugas <strong>Fisika</strong> besok sudah jatuh tempo!</p>
                    <span>2 jam yang lalu</span>
                  </div>
                </div>
                <div style={{ padding: "0.8rem", textAlign: "center", fontSize: "0.8rem" }}>
                  <a href="#" style={{ color: "var(--accent-color)", textDecoration: "none", fontWeight: 600 }}>Lihat Semua</a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="stats-row">
        <div className="stat-card-simple">
          <h3>24</h3>
          <p>Catatan Tersimpan</p>
        </div>
        <div className="stat-card-simple" style={{ borderLeftColor: "#10b981" }}>
          <h3>8</h3>
          <p>Tugas Minggu Ini</p>
        </div>
        <div className="stat-card-simple" style={{ borderLeftColor: "#f59e0b" }}>
          <h3>1.2 GB</h3>
          <p>Cloud Digunakan</p>
        </div>
      </div>

      <h3 style={{ color: "var(--secondary-ui)", marginBottom: "1.5rem" }}>Akses Cepat</h3>
      <div className="feature-grid">
        <Link to="/calendar" className="feature-box">
          <i className="ri-calendar-todo-line"></i>
          <h4>Cek Jadwal</h4>
          <p>Lihat deadline dan agenda belajar harianmu.</p>
        </Link>
        <Link to="/cloud" className="feature-box">
          <i className="ri-folder-open-line"></i>
          <h4>Buka Cloud</h4>
          <p>Akses semua materi dan file pembelajaran.</p>
        </Link>
        <Link to="/collaboration" className="feature-box">
          <i className="ri-group-line"></i>
          <h4>Kolaborasi</h4>
          <p>Belajar bareng teman di ruang diskusi.</p>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
