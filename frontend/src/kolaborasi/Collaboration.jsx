import React, { useState, useEffect } from "react";
import "../styles/mainkolaborasi.css";
import api from "../services/api";
import ConfirmDialog from "../components/ConfirmDialog";

const Collaboration = () => {
  const [meetingCode, setMeetingCode] = useState("");
  const [rooms, setRooms] = useState([]);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState(null);
  const [removingMember, setRemovingMember] = useState(false);

  let currentUser = null;
  try {
    currentUser = JSON.parse(localStorage.getItem("user"));
  } catch {
    currentUser = null;
  }

  const fetchKolaborasi = () => {
    api.get("/kolaborasi")
      .then((res) => {
        const fetchedRooms = res.data.data?.rooms || [];
        setRooms(fetchedRooms);
        setMessages(res.data.data?.messages || []);
        if (!selectedRoomId && fetchedRooms.length > 0) {
          setSelectedRoomId(fetchedRooms[0].id);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchKolaborasi();
  }, []);

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId) || rooms[0] || null;
  const isRoomAdmin = selectedRoom && currentUser && (selectedRoom.user_id === currentUser.id || currentUser.role === "admin");

  const handleCreateRoom = async () => {
    const title = window.prompt("Nama Grup Diskusi / Rapat Baru:", "Grup Belajar Baru");
    if (!title || !title.trim()) return;
    try {
      const res = await api.post("/kolaborasi/rooms", { title: title.trim() });
      const newRoom = res.data.data;
      setRooms([newRoom, ...rooms]);
      setSelectedRoomId(newRoom.id);
    } catch (err) {
      console.error("Gagal membuat grup:", err);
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
      const joined = res.data.data;
      if (!rooms.some((r) => r.id === joined.id)) {
        setRooms([joined, ...rooms]);
      }
      setSelectedRoomId(joined.id);
      setMeetingCode("");
    } catch (err) {
      console.error("Gagal bergabung ke grup:", err);
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedRoom || !inviteEmail.trim()) return;
    try {
      await api.post(`/kolaborasi/rooms/${selectedRoom.id}/members`, { email: inviteEmail.trim() });
      setInviteEmail("");
      fetchKolaborasi();
    } catch (err) {
      console.error("Gagal menambahkan member:", err);
    }
  };

  const handleRemoveMember = async () => {
    if (!selectedRoom || !memberToRemove) return;
    setRemovingMember(true);
    try {
      await api.delete(`/kolaborasi/rooms/${selectedRoom.id}/members/${memberToRemove}`);
      setMemberToRemove(null);
      fetchKolaborasi();
    } catch (err) {
      console.error("Gagal menghapus member:", err);
    } finally {
      setRemovingMember(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setSending(true);
    try {
      const res = await api.post("/kolaborasi/messages", {
        room_id: selectedRoom?.id || null,
        message: newMessage.trim(),
      });
      setMessages([...messages, res.data.data]);
      setNewMessage("");
    } catch (err) {
      console.error("Gagal mengirim pesan:", err);
    } finally {
      setSending(false);
    }
  };

  const roomMessages = selectedRoom
    ? messages.filter((m) => m.room_id === selectedRoom.id || m.room_id === null)
    : messages;

  return (
    <div className="meet-container" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", minHeight: "calc(100vh - 160px)", gap: "2.5rem", padding: "2rem 5%", flexWrap: "wrap" }}>
        <div className="meet-left" style={{ flex: 1, minWidth: "300px", maxWidth: "520px" }}>
            <h1 style={{ fontSize: "2.5rem", color: "#111827", lineHeight: "1.2", marginBottom: "1rem" }}>Kolaborasi video & diskusi berkualitas tinggi untuk semua orang.</h1>
            <p style={{ fontSize: "1.05rem", color: "#6b7280", marginBottom: "1.75rem" }}>Smart Noted kini menyediakan ruang rapat & grup diskusi instan dengan manajemen member.</p>

            <div className="action-row" style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
                <button className="btn-new-meeting" style={{ background: "#4f46e5", color: "white", padding: "0.8rem 1.25rem", borderRadius: "4px", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem" }} onClick={handleCreateRoom}>
                    <i className="ri-video-add-line"></i> Buat Grup / Rapat
                </button>
                <a href="https://meet.google.com/new" target="_blank" rel="noreferrer" style={{ background: "#eef2ff", color: "#4f46e5", padding: "0.8rem 1rem", borderRadius: "4px", textDecoration: "none", fontWeight: 600, fontSize: "0.9rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                    <i className="ri-video-chat-line"></i> Google Meet
                </a>
                <a href="https://zoom.us/start/videomeeting" target="_blank" rel="noreferrer" style={{ background: "#eef2ff", color: "#1e3a8a", padding: "0.8rem 1rem", borderRadius: "4px", textDecoration: "none", fontWeight: 600, fontSize: "0.9rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                    <i className="ri-vidicon-line"></i> Zoom
                </a>
            </div>

            <div className="action-row" style={{ display: "flex", gap: "1rem", alignItems: "center", marginTop: "1rem" }}>
                <div className="join-input-group" style={{ display: "flex", alignItems: "center", border: "1px solid #747775", borderRadius: "4px", padding: "0.4rem 0.8rem", background: "white", flex: 1 }}>
                    <i className="ri-keyboard-line" style={{ color: "#5f6368", marginRight: "0.5rem" }}></i>
                    <input type="text" placeholder="Masukkan kode grup atau tautan Meet/Zoom" value={meetingCode} onChange={(e) => setMeetingCode(e.target.value)} style={{ border: "none", outline: "none", width: "100%" }} />
                </div>
                <button className="btn-join" disabled={!meetingCode} onClick={handleJoinRoom} style={{ color: meetingCode ? "#4f46e5" : "#bdc1c6", fontWeight: "600", background: "none", border: "none", cursor: "pointer" }}>Gabung</button>
            </div>

            {/* Daftar Grup Diskusi */}
            {rooms.length > 0 && (
              <div style={{ marginTop: "1.75rem", background: "white", padding: "1.25rem", borderRadius: "1rem", boxShadow: "var(--shadow)" }}>
                <h4 style={{ fontSize: "0.95rem", color: "#1e3a8a", marginBottom: "0.75rem" }}>Grup Diskusi Aktif</h4>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  {rooms.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setSelectedRoomId(r.id)}
                      style={{
                        padding: "0.45rem 0.9rem",
                        borderRadius: "999px",
                        border: selectedRoom?.id === r.id ? "none" : "1px solid #cbd5e1",
                        background: selectedRoom?.id === r.id ? "#4f46e5" : "white",
                        color: selectedRoom?.id === r.id ? "white" : "#374151",
                        fontSize: "0.82rem",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      {r.title} ({r.meeting_code})
                    </button>
                  ))}
                </div>
              </div>
            )}
        </div>

        <div className="meet-right" style={{ flex: 1, minWidth: "320px", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            {/* Panel Kelola Member & Pengelola Grup */}
            {selectedRoom && (
              <div style={{ background: "white", borderRadius: "1rem", padding: "1.25rem", boxShadow: "var(--shadow)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                  <h4 style={{ margin: 0, color: "#1e3a8a", fontSize: "0.95rem" }}>
                    <i className="ri-group-line" style={{ marginRight: "6px" }}></i>
                    Anggota Grup: {selectedRoom.title}
                  </h4>
                  <span style={{ fontSize: "0.75rem", background: "#eef2ff", color: "#4f46e5", padding: "2px 8px", borderRadius: "999px", fontWeight: 600 }}>
                    Pengelola: {selectedRoom.user?.name || "Admin"}
                  </span>
                </div>

                {isRoomAdmin && (
                  <form onSubmit={handleAddMember} style={{ display: "flex", gap: "0.5rem", marginBottom: "0.75rem" }}>
                    <input
                      type="email"
                      placeholder="Invite member via email..."
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      style={{ flex: 1, padding: "0.45rem 0.75rem", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "0.85rem", outline: "none" }}
                      required
                    />
                    <button type="submit" style={{ background: "#4f46e5", color: "white", border: "none", borderRadius: "6px", padding: "0 0.9rem", cursor: "pointer", fontSize: "0.82rem", fontWeight: 600 }}>
                      + Tambah
                    </button>
                  </form>
                )}

                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                  {(selectedRoom.members || []).map((m) => (
                    <div key={m.id} style={{ display: "flex", alignItems: "center", gap: "0.4rem", background: "#f8fafc", border: "1px solid #e2e8f0", padding: "0.3rem 0.65rem", borderRadius: "999px", fontSize: "0.78rem" }}>
                      <span>{m.user?.name || "User"}</span>
                      <span style={{ color: m.role === "admin" ? "#4f46e5" : "#64748b", fontWeight: 600 }}>
                        ({m.role === "admin" ? "Pengelola" : "Member"})
                      </span>
                      {isRoomAdmin && m.role !== "admin" && (
                        <button
                          onClick={() => setMemberToRemove(m.user_id)}
                          style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontWeight: "bold", padding: 0, marginLeft: "2px" }}
                          title="Hapus Member"
                        >
                          &times;
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Panel Ruang Diskusi / Chat */}
            <div className="chat-teaser-panel" style={{ background: "#f1f3f4", borderRadius: "1rem", padding: "1.5rem", border: "1px dashed #dadce0" }}>
                <div className="chat-teaser-header" style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
                    <h4 style={{ fontSize: "0.9rem", color: "#1e3a8a", textTransform: "uppercase" }}>
                      Ruang Diskusi {selectedRoom ? `— ${selectedRoom.title}` : ""}
                    </h4>
                    <span style={{ background: "#4f46e5", color: "white", fontSize: "0.7rem", padding: "2px 8px", borderRadius: "10px" }}>Live Chat</span>
                </div>
                <div style={{ maxHeight: "240px", overflowY: "auto", marginBottom: "0.75rem" }}>
                  {roomMessages.map((chat, i) => (
                    <div key={chat.id || i} className="chat-msg-preview" style={{ display: "flex", gap: "0.75rem", marginBottom: "0.75rem", background: "white", padding: "0.75rem", borderRadius: "8px" }}>
                        <div className="avatar" style={{ width: "32px", height: "32px", flexShrink: 0, borderRadius: "50%", background: chat.avatar_color || "#6366f1", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", fontWeight: "bold" }}>{chat.sender_initial}</div>
                        <div className="chat-msg-content">
                            <div className="name" style={{ fontSize: "0.8rem", fontWeight: "600" }}>{chat.sender_name}</div>
                            <div className="text" style={{ fontSize: "0.75rem", color: "#6b7280" }}>"{chat.message}"</div>       
                        </div>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleSendMessage} style={{ display: "flex", gap: "0.5rem" }}>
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
            </div>
        </div>

        <ConfirmDialog
          open={memberToRemove !== null}
          title="Hapus Anggota"
          message="Apakah Anda yakin ingin menghapus anggota ini dari grup?"
          loading={removingMember}
          onCancel={() => setMemberToRemove(null)}
          onConfirm={handleRemoveMember}
        />
    </div>
  );
};

export default Collaboration;
