import React from "react";
import "../styles/mainhomepage.css";
import logo from "../assets/logo.jpeg";
import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div className="home-page">
      <section className="hero-section" style={{ flexDirection: "column", textAlign: "center", alignItems: "center", justifyContent: "center", padding: "4rem 5% 3rem", gap: "1.5rem" }}>
        <div className="hero-content" style={{ maxWidth: "800px", margin: "0 auto" }}>
          <h1 style={{ fontSize: "6rem", fontWeight: 900, color: "var(--secondary-ui)", letterSpacing: "-2px", lineHeight: 1, marginBottom: "0.75rem", textShadow: "0 8px 24px rgba(99, 102, 241, 0.18)" }}>
            Smart <span style={{ color: "var(--accent-color)", background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Noted</span>
          </h1>
          <div style={{ width: "90px", height: "6px", background: "linear-gradient(90deg, var(--secondary-ui), var(--accent-color))", borderRadius: "999px", margin: "0 auto 1.25rem" }}></div>
          <div className="section-tag" style={{ display: "inline-block", fontSize: "1.35rem", fontWeight: 700, padding: "0.5rem 1.5rem", marginBottom: "1.5rem" }}>
            Platform Belajar All-in-One
          </div>
          <h2 style={{ fontSize: "2.1rem", fontWeight: 700, color: "var(--text-main)", lineHeight: 1.25, marginBottom: "1rem" }}>
            Belajar Lebih <span style={{ color: "var(--accent-color)" }}>Cerdas</span> Bukan Lebih Keras.
          </h2>
          <p style={{ fontSize: "1.2rem", maxWidth: "650px", margin: "0 auto 2rem" }}>Kelola catatan, tugas, dan kolaborasi tim dalam satu platform modern yang dirancang untuk meningkatkan produktivitas akademik Anda.</p>
          <div className="hero-btns" style={{ justifyContent: "center", gap: "1rem" }}>
            <Link to="/register" className="btn-primary" style={{ padding: "1rem 2.2rem", fontSize: "1.05rem" }}>Mulai Sekarang / Register</Link>
            <Link to="/login" className="btn-secondary" style={{ padding: "1rem 2.2rem", fontSize: "1.05rem" }}>Masuk / Login</Link>
          </div>
        </div>
      </section>

      <section id="features" className="features-section" style={{ padding: "1.5rem 5% 1.5rem" }}>
        <span className="section-tag">Kenapa Smart Noted?</span>
        <h2 className="section-title">Fitur Yang Membantu Anda Berhasil</h2>

        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-icon"><i className="ri-layout-masonry-fill"></i></div>
            <h4>Dashboard Terpadu</h4>
            <p>Pantau semua progres belajar, notifikasi, dan tugas mendatang dalam satu tampilan bersih.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><i className="ri-calendar-todo-fill"></i></div>
            <h4>Kalender Pintar</h4>
            <p>Atur jadwal kuliah, deadline tugas, dan sesi belajar kelompok tanpa takut terlewat.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><i className="ri-cloud-fill"></i></div>
            <h4>Penyimpanan Cloud</h4>
            <p>Simpan semua materi PDF, gambar, dan dokumen Anda secara aman dan akses di mana saja.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><i className="ri-team-fill"></i></div>
            <h4>Ruang Kolaborasi</h4>
            <p>Diskusi real-time dan kerja kelompok lebih efektif dengan fitur kolaborasi video & chat.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><i className="ri-shield-check-fill"></i></div>
            <h4>Keamanan Data</h4>
            <p>Privasi Anda adalah prioritas kami. Semua data catatan dan dokumen Anda terenkripsi dengan aman.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><i className="ri-smartphone-fill"></i></div>
            <h4>Akses Multi-Device</h4>
            <p>Beralih dari laptop ke smartphone dengan sinkronisasi instan yang mulus.</p>
          </div>
        </div>
      </section>

      <div className="trust-bar" style={{ margin: "1rem auto 1.5rem", padding: "1.5rem 2rem", borderRadius: "1rem", maxWidth: "1000px", boxShadow: "var(--shadow)" }}>
        <div className="trust-item"><h3>10k+</h3><p>Pengguna Aktif</p></div>
        <div className="trust-item"><h3>50k+</h3><p>Catatan Dibuat</p></div>
        <div className="trust-item"><h3>99%</h3><p>Kepuasan Siswa</p></div>
      </div>

      <section className="cta-banner" style={{ padding: "1.5rem 5% 2.5rem", marginTop: "0.5rem" }}>
        <div className="cta-box">
          <h2>Siap Untuk Meningkatkan Nilai Anda?</h2>
          <p>Bergabunglah dengan ribuan pelajar lainnya yang telah bertransformasi dengan Smart Noted.</p>
          <Link to="/dashboard" className="btn-primary" style={{ background: "white", color: "var(--secondary-ui)" }}>Mulai Belajar Gratis</Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
