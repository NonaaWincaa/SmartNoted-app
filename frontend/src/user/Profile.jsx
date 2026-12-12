import React, { useState } from "react";
import Sidebar from "../components/Sidebar";
import "../styles/main.css";

const Profile = () => {
  const [activeTab, setActiveTab] = useState("edit");

  return (
    <div className="profile-container" style={{ maxWidth: "900px", margin: "40px auto", padding: "0 20px" }}>
        <div className="profile-card" style={{ background: "white", borderRadius: "20px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
            <div className="profile-hero" style={{ background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)", height: "160px", position: "relative" }}></div>
            
            <div className="profile-info-header" style={{ padding: "0 40px", marginTop: "-60px", display: "flex", alignItems: "flex-end", gap: "24px", marginBottom: "30px", position: "relative", zIndex: 10 }}>
                <div className="profile-avatar-wrapper">
                    <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=wincarlinn" alt="Avatar" className="profile-avatar" style={{ width: "120px", height: "120px", borderRadius: "24px", border: "4px solid white", background: "white", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)" }} />
                </div>
                <div className="profile-name-section">
                    <h1 style={{ fontSize: "1.75rem", color: "#111827", marginBottom: "4px" }}>Wincarlinn</h1>
                    <p style={{ color: "#6b7280", fontSize: "0.95rem" }}>Mahasiswa • Akun terverifikasi</p>
                </div>
            </div>

            <div className="profile-body" style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: "40px", padding: "0 40px 40px" }}>
                <aside className="profile-nav" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {[
                      { id: "edit", icon: "ri-user-3-line", label: "Info Pribadi" },
                      { id: "security", icon: "ri-lock-password-line", label: "Keamanan" },
                      { id: "notif", icon: "ri-notification-3-line", label: "Notifikasi" },
                      { id: "privacy", icon: "ri-shield-user-line", label: "Privasi" },
                      { id: "about", icon: "ri-information-line", label: "Tentang" }
                    ].map(item => (
                      <button 
                        key={item.id}
                        className={`profile-nav-btn ${activeTab === item.id ? "active" : ""}`}
                        onClick={() => setActiveTab(item.id)}
                        style={{
                          display: "flex", alignItems: "center", gap: "12px", padding: "12px 16px", borderRadius: "12px", border: "none", 
                          background: activeTab === item.id ? "#eef2ff" : "transparent", color: activeTab === item.id ? "#4f46e5" : "#4b5563",
                          fontWeight: "500", cursor: "pointer", textAlign: "left"
                        }}
                      >
                        <i className={item.icon} style={{ fontSize: "1.2rem" }}></i> {item.label}
                      </button>
                    ))}
                </aside>

                <main className="profile-content">
                    <div className="profile-content-box" style={{ background: "#f9fafb", borderRadius: "16px", padding: "32px", border: "1px solid #f3f4f6" }}>
                        {activeTab === "edit" && (
                          <form onSubmit={(e) => { e.preventDefault(); alert("Berhasil Disimpan!"); }}>
                              <div className="form-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
                                  <div className="form-item" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                      <label style={{ fontSize: "0.875rem", fontWeight: "600", color: "#374151" }}>Nama Depan</label>
                                      <input type="text" defaultValue="Wincarlinn" style={{ padding: "12px 16px", borderRadius: "10px", border: "1.5px solid #e5e7eb" }} />
                                  </div>
                                  <div className="form-item" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                      <label style={{ fontSize: "0.875rem", fontWeight: "600", color: "#374151" }}>Nama Belakang</label>
                                      <input type="text" defaultValue="" style={{ padding: "12px 16px", borderRadius: "10px", border: "1.5px solid #e5e7eb" }} />
                                  </div>
                                  <div className="form-item full" style={{ gridColumn: "span 2", display: "flex", flexDirection: "column", gap: "8px" }}>
                                      <label style={{ fontSize: "0.875rem", fontWeight: "600", color: "#374151" }}>Alamat Email</label>
                                      <input type="email" defaultValue="wincarlinn@gmail.com" disabled style={{ padding: "12px 16px", borderRadius: "10px", border: "1.5px solid #e5e7eb" }} />
                                  </div>
                              </div>

                              <div className="profile-actions" style={{ marginTop: "32px", display: "flex", justifyContent: "flex-end", gap: "12px" }}>
                                  <button type="submit" className="btn-save" style={{ padding: "12px 28px", borderRadius: "10px", border: "none", background: "#4f46e5", color: "white", fontWeight: "600", cursor: "pointer" }}>Simpan Perubahan</button>
                              </div>
                          </form>
                        )}

                        {activeTab === "security" && (
                          <div>
                            <h3 style={{ color: "#111827", marginBottom: "0.75rem" }}>Keamanan Akun</h3>
                            <p style={{ color: "#6b7280", fontSize: "0.95rem", marginBottom: "1rem" }}>
                              Akun Anda dilindungi dengan autentikasi token <strong>Laravel Sanctum</strong> dan enkripsi password <strong>Bcrypt</strong>.
                            </p>
                          </div>
                        )}

                        {activeTab === "notif" && (
                          <div>
                            <h3 style={{ color: "#111827", marginBottom: "0.75rem" }}>Pengaturan Notifikasi</h3>
                            <p style={{ color: "#6b7280", fontSize: "0.95rem" }}>
                              Notifikasi pengingat tugas Kalender dan undangan Ruang Kolaborasi aktif secara default.
                            </p>
                          </div>
                        )}

                        {activeTab === "privacy" && (
                          <div>
                            <h3 style={{ color: "#111827", marginBottom: "0.75rem" }}>Privasi Data</h3>
                            <p style={{ color: "#6b7280", fontSize: "0.95rem" }}>
                              Setiap catatan kalender dan file di Ruang Cloud hanya dapat diakses oleh pemilik akun masing-masing.
                            </p>
                          </div>
                        )}

                        {activeTab === "about" && (
                          <div>
                            <h3 style={{ color: "#1e3a8a", marginBottom: "0.75rem" }}>Tentang Smart Noted</h3>
                            <p style={{ color: "#374151", fontSize: "0.95rem", lineHeight: 1.7, marginBottom: "1rem" }}>
                              <strong>Smart Noted</strong> adalah aplikasi web manajemen belajar dan kolaborasi akademik yang kami buat untuk membantu pelajar/mahasiswa mengatur jadwal tugas (<strong>Kalender</strong>), menyimpan dan mengelola materi belajar (<strong>Ruang Cloud</strong>), serta berdiskusi dan melakukan rapat kelompok (<strong>Ruang Kolaborasi</strong>) dalam satu platform terpadu.
                            </p>
                            <h4 style={{ color: "#111827", marginBottom: "0.5rem" }}>Teknologi yang Digunakan:</h4>
                            <ul style={{ color: "#4b5563", fontSize: "0.9rem", paddingLeft: "1.25rem", lineHeight: 1.8 }}>
                              <li><strong>Backend</strong>: Laravel 12 (Arsitektur HMVC <code>nwidart/laravel-modules</code>) + Laravel Sanctum REST API</li>
                              <li><strong>Database</strong>: MySQL (XAMPP)</li>
                              <li><strong>Frontend</strong>: ReactJS + Vite + React Router + Axios</li>
                            </ul>
                          </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    </div>
  );
};

export default Profile;
