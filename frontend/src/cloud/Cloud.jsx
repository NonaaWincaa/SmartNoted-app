import React, { useState, useEffect, useRef } from "react";
import "../styles/maincloud.css";
import api from "../services/api";

const Cloud = () => {
  const [files, setFiles] = useState([]);
  const [storage, setStorage] = useState({ used_bytes: 0, quota_bytes: 20 * 1024 * 1024 * 1024, used_percent: 0 });
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("ALL");
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef(null);

  const fetchFiles = () => {
    api.get("/cloud")
      .then((res) => {
        setFiles(res.data.data || []);
        if (res.data.storage) setStorage(res.data.storage);
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("title", file.name);
    formData.append("file", file);

    setUploading(true);
    setErrorMsg("");
    try {
      const res = await api.post("/cloud", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setFiles([res.data.data, ...files]);
      alert("File berhasil diunggah!");
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Gagal mengunggah file. Pastikan Anda sudah login.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleEdit = async (file) => {
    const newTitle = window.prompt("Ubah nama file:", file.title);
    if (!newTitle || newTitle.trim() === "" || newTitle === file.title) return;
    try {
      const res = await api.put(`/cloud/${file.id}`, { title: newTitle.trim() });
      setFiles(files.map((f) => (f.id === file.id ? res.data.data : f)));
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Gagal memperbarui nama file.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Hapus file ini?")) return;
    try {
      await api.delete(`/cloud/${id}`);
      fetchFiles();
    } catch (err) {
      alert("Gagal menghapus file.");
    }
  };

  const handleResetAll = async () => {
    if (!window.confirm("Kosongkan seluruh ruang penyimpanan ke 0? Semua file Anda akan dihapus permanen.")) return;
    try {
      await api.delete("/cloud/reset");
      setFiles([]);
      setStorage({ used_bytes: 0, quota_bytes: 20 * 1024 * 1024 * 1024, used_percent: 0 });
    } catch (err) {
      setErrorMsg("Gagal mengosongkan ruang penyimpanan.");
    }
  };

  const usedMB = (storage.used_bytes / (1024 * 1024)).toFixed(2);

  return (
    <div className="container">
        <div className="hero" style={{ background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)", padding: "2rem", borderRadius: "1rem", color: "white", marginBottom: "2rem" }}>
            <h2 style={{ margin: 0 }}>Ruang Cloud</h2>
            <p style={{ margin: 0, opacity: 0.85 }}>Simpan, kelola, dan akses file belajarmu dengan aman dan mudah.</p>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleUpload}
              style={{ display: "none" }}
            />
            <button
              className="upload-btn"
              style={{ marginTop: "1rem", padding: "0.5rem 1.5rem", borderRadius: "0.5rem", border: "none", cursor: "pointer" }}
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
                <i className="ri-cloud-upload-line"></i> {uploading ? "Mengunggah..." : "Upload File"}
            </button>
        </div>

        <div className="item" style={{ textAlign: "left", margin: "2rem 0", background: "white", padding: "1.5rem", borderRadius: "1rem", boxShadow: "var(--shadow)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                <strong><i className="ri-database-2-line" style={{ color: "var(--accent-color)", marginRight: "6px" }}></i>Penyimpanan Digunakan</strong>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <span style={{ fontWeight: 600, color: "var(--accent-color)" }}>{usedMB} MB / 20 GB ({storage.used_percent}%)</span>
                  <button
                    onClick={handleResetAll}
                    style={{ padding: "0.35rem 0.75rem", borderRadius: "0.4rem", border: "1px solid #ef4444", color: "#ef4444", background: "white", cursor: "pointer", fontSize: "0.8rem", fontWeight: 600 }}
                  >
                    <i className="ri-refresh-line"></i> Reset ke 0
                  </button>
                </div>
            </div>
            <div className="progress-container" style={{ background: "#e2e8f0", height: "12px", borderRadius: "6px", margin: "1rem 0" }}>
              <div className="progress-bar" style={{ background: "var(--accent-color)", height: "100%", width: `${Math.min(storage.used_percent, 100)}%`, borderRadius: "6px", transition: "width 0.3s ease" }}></div>
            </div>
            <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", margin: 0 }}>{files.length} file tersimpan dari kuota 20 GB</p>  
        </div>

        {errorMsg && (
          <div style={{ background: "#fee2e2", color: "#b91c1c", padding: "0.75rem 1rem", borderRadius: "0.5rem", marginBottom: "1rem", fontSize: "0.9rem" }}>
            {errorMsg}
          </div>
        )}

        {/* Live Search & Filter */}
        <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
          <input
            type="text"
            placeholder="Cari nama file..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ flex: 1, minWidth: "200px", padding: "0.6rem 1rem", borderRadius: "0.5rem", border: "1px solid #cbd5e1", outline: "none" }}
          />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            style={{ padding: "0.6rem 1rem", borderRadius: "0.5rem", border: "1px solid #cbd5e1", background: "white" }}
          >
            <option value="ALL">Semua Tipe</option>
            <option value="PDF">PDF</option>
            <option value="PNG">PNG</option>
            <option value="Files">Files</option>
          </select>
        </div>

        <div className="cloud-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1.5rem" }}>
            {files
              .filter((f) => (filterType === "ALL" || f.type === filterType) && f.title.toLowerCase().includes(searchQuery.toLowerCase()))
              .map((file) => (
              <div key={file.id} className="cloud-card" style={{ background: "white", padding: "1.5rem", borderRadius: "1rem", textAlign: "center", boxShadow: "var(--shadow)" }}>
                <div className={`file-icon-wrap ${file.icon_class || "icon-fold"}`} style={{ width: "64px", height: "64px", borderRadius: "1rem", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem", background: "var(--accent-color)", color: "white", fontSize: "2rem" }}>
                    <i className={file.icon || "ri-file-3-line"}></i>
                </div>
                <h4>{file.title}</h4>
                <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>{file.type} &bull; {file.size_label}</p>
                <div className="cloud-actions" style={{ marginTop: "1rem", display: "flex", gap: "0.5rem", justifyContent: "center" }}>
                    <button
                      className="action-btn download"
                      style={{ padding: "0.5rem 1rem", borderRadius: "0.5rem", border: "none", background: "var(--accent-color)", color: "white", cursor: "pointer" }}
                      onClick={() => file.file_url ? window.open(file.file_url, "_blank") : alert("File demo statis tidak memiliki lampiran fisik.")}
                    >
                        <i className="ri-download-2-line"></i> Download
                    </button>
                    <button
                      className="action-btn edit"
                      style={{ padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--accent-color)", color: "var(--accent-color)", background: "white", cursor: "pointer" }}
                      onClick={() => handleEdit(file)}
                      title="Edit Nama"
                    >
                        <i className="ri-edit-line"></i>
                    </button>
                    <button
                      className="action-btn delete"
                      style={{ padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid #ef4444", color: "#ef4444", background: "white", cursor: "pointer" }}
                      onClick={() => handleDelete(file.id)}
                      title="Hapus"
                    >
                        <i className="ri-delete-bin-6-line"></i>
                    </button>
                </div>
              </div>
            ))}
        </div>
    </div>
  );
};

export default Cloud;
