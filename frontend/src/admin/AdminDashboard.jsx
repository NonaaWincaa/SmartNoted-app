import React, { useState, useEffect } from "react";
import "../styles/maindashboar.css";
import api from "../services/api";

/**
 * Halaman Panel Admin untuk memantau statistik, mengelola pengguna, dan moderasi modul lintas user.
 */
const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [modulesData, setModulesData] = useState({ kalender: [], cloud: [], kolaborasi: [] });
  const [activeTab, setActiveTab] = useState("users");

  const fetchAdminData = async () => {
    try {
      const [statsRes, usersRes, modRes] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/users"),
        api.get("/admin/modules-data"),
      ]);
      setStats(statsRes.data.data);
      setUsers(usersRes.data.data || []);
      setModulesData(modRes.data.data || { kalender: [], cloud: [], kolaborasi: [] });
    } catch (err) {
      console.error("Gagal memuat data admin:", err);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.put(`/admin/users/${userId}/role`, { role: newRole });
      setUsers(users.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
    } catch (err) {
      alert(err.response?.data?.message || "Gagal mengubah role.");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Yakin ingin menghapus pengguna ini?")) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      setUsers(users.filter((u) => u.id !== userId));
    } catch (err) {
      alert(err.response?.data?.message || "Gagal menghapus pengguna.");
    }
  };

  return (
    <div className="dashboard-container">
      <div className="welcome-section">
        <div className="welcome-text">
          <h2>Panel Admin Smart Noted</h2>
          <p>Kelola pengguna, pantau statistik, dan moderasi seluruh modul aplikasi.</p>
        </div>
      </div>

      {/* Kartu Statistik */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.25rem", marginBottom: "2rem" }}>
        {[
          { label: "Total Pengguna", value: stats?.total_users ?? 0, icon: "ri-user-3-line" },
          { label: "Tugas Kalender", value: stats?.total_tasks ?? 0, icon: "ri-calendar-todo-line" },
          { label: "File Cloud", value: stats?.total_files ?? 0, icon: "ri-cloud-line" },
          { label: "Ruang Kolaborasi", value: stats?.total_rooms ?? 0, icon: "ri-team-line" },
        ].map((item, idx) => (
          <div key={idx} style={{ background: "var(--white)", padding: "1.5rem", borderRadius: "1rem", boxShadow: "var(--shadow)", display: "flex", alignItems: "center", gap: "1rem" }}>
            <div style={{ width: "48px", height: "48px", borderRadius: "0.75rem", background: "var(--accent-color)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem" }}>
              <i className={item.icon}></i>
            </div>
            <div>
              <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{item.label}</div>
              <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--secondary-ui)" }}>{item.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tab Navigasi Moderasi */}
      <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
        {[
          { key: "users", label: "Kelola Pengguna" },
          { key: "kalender", label: "Moderasi Kalender" },
          { key: "cloud", label: "Moderasi Cloud" },
          { key: "kolaborasi", label: "Moderasi Kolaborasi" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: "0.6rem 1.25rem",
              borderRadius: "0.5rem",
              border: "none",
              cursor: "pointer",
              fontWeight: 600,
              background: activeTab === tab.key ? "var(--accent-color)" : "var(--white)",
              color: activeTab === tab.key ? "white" : "var(--text-main)",
              boxShadow: "var(--shadow)",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Konten Tab */}
      <div style={{ background: "var(--white)", padding: "1.5rem", borderRadius: "1rem", boxShadow: "var(--shadow)", overflowX: "auto" }}>
        {activeTab === "users" && (
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #e2e8f0", color: "var(--secondary-ui)" }}>
                <th style={{ padding: "0.75rem" }}>Nama</th>
                <th style={{ padding: "0.75rem" }}>Email</th>
                <th style={{ padding: "0.75rem" }}>Role</th>
                <th style={{ padding: "0.75rem" }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "0.75rem", fontWeight: 500 }}>{u.name}</td>
                  <td style={{ padding: "0.75rem", color: "var(--text-muted)" }}>{u.email}</td>
                  <td style={{ padding: "0.75rem" }}>
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      style={{ padding: "0.35rem 0.6rem", borderRadius: "0.4rem", border: "1px solid #cbd5e1" }}
                    >
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td style={{ padding: "0.75rem" }}>
                    <button
                      onClick={() => handleDeleteUser(u.id)}
                      style={{ padding: "0.35rem 0.75rem", borderRadius: "0.4rem", border: "1px solid #ef4444", color: "#ef4444", background: "white", cursor: "pointer" }}
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === "kalender" && (
          <div>
            <h3 style={{ marginBottom: "1rem", color: "var(--secondary-ui)" }}>Semua Tugas Kalender ({modulesData.kalender.length})</h3>
            {modulesData.kalender.map((t) => (
              <div key={t.id} style={{ padding: "0.75rem", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between" }}>
                <div>
                  <strong>{t.title}</strong> <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>({t.date})</span>
                </div>
                <span style={{ fontSize: "0.85rem", color: "var(--accent-color)" }}>User: {t.user?.name || "-"}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === "cloud" && (
          <div>
            <h3 style={{ marginBottom: "1rem", color: "var(--secondary-ui)" }}>Semua File Cloud ({modulesData.cloud.length})</h3>
            {modulesData.cloud.map((f) => (
              <div key={f.id} style={{ padding: "0.75rem", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between" }}>
                <div>
                  <strong>{f.title}</strong> <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>({f.type} - {f.size_label})</span>
                </div>
                <span style={{ fontSize: "0.85rem", color: "var(--accent-color)" }}>User: {f.user?.name || "-"}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === "kolaborasi" && (
          <div>
            <h3 style={{ marginBottom: "1rem", color: "var(--secondary-ui)" }}>Semua Ruang Kolaborasi ({modulesData.kolaborasi.length})</h3>
            {modulesData.kolaborasi.map((r) => (
              <div key={r.id} style={{ padding: "0.75rem", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between" }}>
                <div>
                  <strong>{r.title}</strong> <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>({r.meeting_code})</span>
                </div>
                <span style={{ fontSize: "0.85rem", color: "var(--accent-color)" }}>Pembuat: {r.user?.name || "-"}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
