import React, { useState, useEffect } from "react";
import "../styles/mainkolaborasi.css";
import api from "../services/api";

const Collaboration = () => {
  const [meetingCode, setMeetingCode] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [createdRoom, setCreatedRoom] = useState(null);

  useEffect(() => {
    api.get("/kolaborasi")
      .then((res) => setMessages(res.data.data?.messages || []))
      .catch(() => {});
  }, []);

  const handleCreateRoom = async () => {
    try {
      const res = await api.post("/kolaborasi/rooms", { title: "Rapat Baru Smart Noted" });
      setCreatedRoom(res.data.data);
      setShowModal(true);
    } catch (err) {
      alert(err.response?.data?.message || "Gagal membuat rapat. Pastikan Anda sudah login.");
    }
  };

  const handleJoinRoom = async () => {
    if (!meetingCode) return;
    if (meetingCode.startsWith("http://") || meetingCode.startsWith("https://")) {
      window.open(meetingCode, "_blank");
      return;
    }
    try {
      const res = await api.post("/kolaborasi/rooms/join", { meeting_code: meetingCode });
      alert(`Berhasil bergabung ke: ${res.data.data.title} (${res.data.data.meeting_code})`);
    } catch (err) {
      alert(err.response?.data?.message || "Kode rapat tidak ditemukan.");
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setSending(true);
    try {
      const res = await api.post("/kolaborasi/messages", { message: newMessage.trim() });
      setMessages([...messages, res.data.data]);
      setNewMessage("");
    } catch (err) {
      alert(err.response?.data?.message || "Gagal mengirim pesan.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="meet-container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: "calc(100vh - 160px)", gap: "4rem", padding: "2rem 5%" }}>
        <div className="meet-left" style={{ flex: 1, maxWidth: "500px" }}>
            <h1 style={{ fontSize: "2.8rem", color: "#111827", lineHeight: "1.2", marginBottom: "1.5rem" }}>Kolaborasi video & diskusi berkualitas tinggi untuk semua orang.</h1>
            <p style={{ fontSize: "1.2rem", color: "#6b7280", marginBottom: "2.5rem" }}>Smart Noted kini menyediakan ruang rapat yang aman, terintegrasi dengan catatan dan grup diskusi instan.</p>

            <div className="action-row" style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}>
                <button className="btn-new-meeting" style={{ background: "#4f46e5", color: "white", padding: "0.8rem 1.5rem", borderRadius: "4px", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem" }} onClick={handleCreateRoom}>
                    <i className="ri-video-add-line"></i> Rapat baru
                </button>

                <div className="join-input-group" style={{ display: "flex", alignItems: "center", border: "1px solid #747775", borderRadius: "4px", padding: "0.4rem 0.8rem", background: "white", flex: 1 }}>
                    <i className="ri-keyboard-line" style={{ color: "#5f6368", marginRight: "0.5rem" }}></i>
                    <input type="text" placeholder="Masukkan kode atau tautan" value={meetingCode} onChange={(e) => setMeetingCode(e.target.value)} style={{ border: "none", outline: "none", width: "100%" }} />
                </div>
                <button className="btn-join" disabled={!meetingCode} onClick={handleJoinRoom} style={{ color: meetingCode ? "#4f46e5" : "#bdc1c6", fontWeight: "600", background: "none", border: "none", cursor: "pointer" }}>Gabung</button>
            </div>
            <hr style={{ margin: "2rem 0", border: 0, borderTop: "1px solid #e0e0e0" }} />
            <div className="learn-more" style={{ color: "#6b7280", fontSize: "0.9rem" }}>
                <a href="#" style={{ color: "#4f46e5", textDecoration: "none" }}>Pelajari lebih lanjut</a> tentang Smart Noted Kolaborasi.
            </div>
        </div>

        <div className="meet-right" style={{ flex: 1, display: "flex", flexDirection: "column", gap: "2rem" }}>
            <div className="feature-card" style={{ background: "white", padding: "2.5rem", borderRadius: "1rem", boxShadow: "var(--shadow-lg)", textAlign: "center" }}>
                <div className="feature-icon-circle" style={{ width: "80px", height: "80px", background: "#e8f0fe", color: "#4f46e5", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.5rem", margin: "0 auto 1.5rem" }}>
                    <i className="ri-team-line"></i>
                </div>
                <h3>Dapatkan tautan yang dapat Anda bagikan</h3>
                <p>Klik <strong>Rapat baru</strong> untuk mendapatkan tautan yang dapat Anda kirimkan kepada orang yang ingin Anda ajak rapat.</p>
            </div>

            <div className="chat-teaser-panel" style={{ background: "#f1f3f4", borderRadius: "1rem", padding: "1.5rem", border: "1px dashed #dadce0" }}>
                <div className="chat-teaser-header" style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
                    <h4 style={{ fontSize: "0.9rem", color: "#1e3a8a", textTransform: "uppercase" }}>Ruang Diskusi</h4>
                    <span style={{ background: "#4f46e5", color: "white", fontSize: "0.7rem", padding: "2px 8px", borderRadius: "10px" }}>Fitur Unggulan</span>
                </div>
                <div style={{ maxHeight: "220px", overflowY: "auto", marginBottom: "0.75rem" }}>
                  {messages.map((chat, i) => (
                    <div key={chat.id || i} className="chat-msg-preview" style={{ display: "flex", gap: "0.75rem", marginBottom: "0.75rem", background: "white", padding: "0.75rem", borderRadius: "8px" }}>
                        <div className="avatar" style={{ width: "32px", height: "32px", flexShrink: 0, borderRadius: "50%", background: chat.avatar_color || "#6366f1", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", fontWeight: "bold" }}>{chat.sender_initial}</div>
                        <div className="chat-msg-content">
                            <div className="name" style={{ fontSize: "0.8rem", fontWeight: "600" }}>{chat.sender_name}</div>
                            <div className="text" style={{ fontSize: "0.75rem", color: "#6b7280" }}>"{chat.message}"</div>       
                        </div>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleSendMessage} style={{ display: "flex", gap: "0.5rem", marginBottom: "0.75rem" }}>
                  <input
                    type="text"
                    placeholder="Tulis pesan atau tempel link Meet/Zoom..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    style={{ flex: 1, padding: "0.55rem 0.75rem", borderRadius: "6px", border: "1px solid #cbd5e1", outline: "none", fontSize: "0.85rem" }}
                  />
                  <button
                    type="submit"
                    disabled={sending || !newMessage.trim()}
                    style={{ background: "var(--accent-color)", color: "white", border: "none", borderRadius: "6px", padding: "0 1rem", cursor: "pointer", fontWeight: 600, fontSize: "0.85rem" }}
                  >
                    {sending ? "..." : "Kirim"}
                  </button>
                </form>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <a
                    href="https://meet.google.com/new"
                    target="_blank"
                    rel="noreferrer"
                    style={{ flex: 1, textAlign: "center", background: "white", border: "1px solid #dadce0", padding: "0.5rem", borderRadius: "4px", color: "#4f46e5", textDecoration: "none", fontSize: "0.8rem", fontWeight: 600 }}
                  >
                    <i className="ri-video-chat-line"></i> Buat Google Meet
                  </a>
                  <a
                    href="https://zoom.us/start/videomeeting"
                    target="_blank"
                    rel="noreferrer"
                    style={{ flex: 1, textAlign: "center", background: "white", border: "1px solid #dadce0", padding: "0.5rem", borderRadius: "4px", color: "#1e3a8a", textDecoration: "none", fontSize: "0.8rem", fontWeight: 600 }}
                  >
                    <i className="ri-vidicon-line"></i> Buat Zoom
                  </a>
                </div>
            </div>
        </div>

        {showModal && (
          <div id="modalOverlay" style={{ display: "flex", position: "fixed", inset: 0, background: "rgba(0,0,0,.5)", zIndex: 2000, alignItems: "center", justifyContent: "center" }}>
              <div style={{ background: "white", padding: "2rem", borderRadius: "8px", width: "90%", maxWidth: "400px" }}>       
                  <h3 style={{ marginBottom: "1rem" }}>Buat Rapat Baru</h3>
                  <button style={{ width: "100%", textAlign: "left", marginBottom: "0.5rem", padding: "0.8rem", borderRadius: "4px", border: "1px solid #eee", background: "white" }} onClick={() => alert("Tautan disalin!")}>
                      <i className="ri-link"></i> Dapatkan tautan rapat
                  </button>
                  <button style={{ width: "100%", textAlign: "left", padding: "0.8rem", borderRadius: "4px", border: "1px solid #eee", background: "white" }} onClick={() => setShowModal(false)}>Tutup</button>
              </div>
          </div>
        )}
    </div>
  );
};

export default Collaboration;
