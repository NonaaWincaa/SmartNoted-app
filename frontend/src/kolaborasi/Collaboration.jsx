import { useEffect, useRef, useState } from "react";
import styles from "./Collaboration.module.css";
import api, { getInitialLang } from "../services/api";
import ConfirmDialog from "../components/ConfirmDialog";
import { useToast } from "../components/Toast";
import Button from "../components/Button";
import Noti from "../components/Noti";
import { COLLABORATION_TRANSLATIONS } from "./collaborationTranslations";

const getRoomMemberCount = (room) => {
  const members = Array.isArray(room?.members) ? room.members : [];
  const memberIds = new Set(
    members
      .map((m) => m?.user_id ?? m?.user?.id)
      .filter((id) => id != null)
      .map((id) => String(id))
  );
  const creatorId = room?.user_id ?? room?.user?.id;
  if (creatorId != null && !memberIds.has(String(creatorId))) {
    return members.length + 1;
  }
  return members.length || (creatorId != null || room?.user ? 1 : 0);
};

const Collaboration = () => {
  const toast = useToast();
  const [lang, setLang] = useState(getInitialLang);
  const t = COLLABORATION_TRANSLATIONS[lang] || COLLABORATION_TRANSLATIONS.id;

  const [meetingCode, setMeetingCode] = useState("");
  const [rooms, setRooms] = useState([]);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState(null);
  const [removingMember, setRemovingMember] = useState(false);
  const chatEndRef = useRef(null);

  let currentUser = null;
  try {
    currentUser = JSON.parse(localStorage.getItem("user"));
  } catch {
    currentUser = null;
  }

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const handleLangChange = (e) => {
      if (e.detail === "id" || e.detail === "en") {
        setLang(e.detail);
      }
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

  const fetchKolaborasi = () => {
    api
      .get("/kolaborasi")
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

  const selectedRoom =
    rooms.find((r) => r.id === selectedRoomId) || rooms[0] || null;
  const isRoomAdmin =
    selectedRoom &&
    currentUser &&
    (selectedRoom.user_id === currentUser.id || currentUser.role === "admin");

  const handleCreateRoom = async () => {
    const title = window.prompt(t.createRoomPrompt, t.createRoomDefault);
    if (!title || !title.trim()) return;
    try {
      const res = await api.post("/kolaborasi/rooms", { title: title.trim() });
      const newRoom = res.data.data;
      setRooms([newRoom, ...rooms]);
      setSelectedRoomId(newRoom.id);
      toast.success(t.createRoomSuccess(newRoom.title || title.trim()));
    } catch (err) {
      console.error("Gagal membuat grup:", err);
      toast.error(err.response?.data?.message || t.createRoomError);
    }
  };

  const handleJoinRoom = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (!meetingCode) return;
    if (meetingCode.startsWith("http://") || meetingCode.startsWith("https://")) {
      window.open(meetingCode, "_blank");
      return;
    }
    try {
      const res = await api.post("/kolaborasi/rooms/join", {
        meeting_code: meetingCode,
      });
      const joined = res.data.data;
      if (!rooms.some((r) => r.id === joined.id)) {
        setRooms([joined, ...rooms]);
      }
      setSelectedRoomId(joined.id);
      setMeetingCode("");
      toast.success(t.joinRoomSuccess(joined.title || joined.meeting_code));
    } catch (err) {
      console.error("Gagal bergabung ke grup:", err);
      toast.error(err.response?.data?.message || t.joinRoomError);
    }
  };

  const handleCopyCode = async (code) => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      toast.success(t.copyCodeSuccess(code));
    } catch {
      toast.error(t.copyCodeError);
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedRoom || !inviteEmail.trim()) return;
    try {
      await api.post(`/kolaborasi/rooms/${selectedRoom.id}/members`, {
        email: inviteEmail.trim(),
      });
      setInviteEmail("");
      toast.success(t.addMemberSuccess);
      fetchKolaborasi();
    } catch (err) {
      console.error("Gagal menambahkan member:", err);
      toast.error(err.response?.data?.message || t.addMemberError);
    }
  };

  const handleRemoveMember = async () => {
    if (!selectedRoom || !memberToRemove) return;
    setRemovingMember(true);
    try {
      await api.delete(
        `/kolaborasi/rooms/${selectedRoom.id}/members/${memberToRemove}`
      );
      setMemberToRemove(null);
      toast.success(t.removeMemberSuccess);
      fetchKolaborasi();
    } catch (err) {
      console.error("Gagal menghapus member:", err);
      toast.error(err.response?.data?.message || t.removeMemberError);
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
      requestAnimationFrame(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    } catch (err) {
      console.error("Gagal mengirim pesan:", err);
      toast.error(err.response?.data?.message || t.sendError);
    } finally {
      setSending(false);
    }
  };

  const roomMessages = selectedRoom
    ? messages.filter(
        (m) => m.room_id === selectedRoom.id || m.room_id === null
      )
    : messages;

  return (
    <div className={styles.collabPage}>
      <div className={styles.container}>
        {/* Hero */}
        <header className={styles.hero}>
          <div className={styles.heroContent}>
            <span className={styles.badge}>
              <i className="ri-team-line" aria-hidden="true" />
              <span>{t.badge}</span>
            </span>
            <h1 className={styles.title}>{t.title}</h1>
            <p className={styles.subtitle}>{t.subtitle}</p>

            <div className={styles.heroActions}>
              <Button variant="primary" onClick={handleCreateRoom}>
                <i className="ri-video-add-line" aria-hidden="true" />
                <span>{t.createRoom}</span>
              </Button>
              <a
                href="https://meet.google.com/new"
                target="_blank"
                rel="noreferrer"
                className={`${styles.quickLink} ${styles.quickLinkMeet}`}
              >
                <i className="ri-video-chat-line" aria-hidden="true" />
                <span>{t.googleMeet}</span>
              </a>
              <a
                href="https://zoom.us/start/videomeeting"
                target="_blank"
                rel="noreferrer"
                className={`${styles.quickLink} ${styles.quickLinkZoom}`}
              >
                <i className="ri-vidicon-line" aria-hidden="true" />
                <span>{t.zoom}</span>
              </a>
            </div>
          </div>

          <div className={styles.heroMascot}>
            <Noti expression="semangat" size={112} />
          </div>
        </header>

        {/* Join Room Input */}
        <section className={styles.joinCard} aria-label={t.joinAriaLabel}>
          <form className={styles.joinForm} onSubmit={handleJoinRoom}>
            <div className={styles.joinInputWrap}>
              <i className="ri-keyboard-line" aria-hidden="true" />
              <input
                type="text"
                aria-label={t.joinAriaLabel}
                placeholder={t.joinPlaceholder}
                value={meetingCode}
                onChange={(e) => setMeetingCode(e.target.value)}
              />
            </div>
            <Button type="submit" variant="accent" disabled={!meetingCode.trim()}>
              <i className="ri-login-circle-line" aria-hidden="true" />
              <span>{t.joinBtn}</span>
            </Button>
          </form>
        </section>

        {/* Main Workspace */}
        <div className={styles.workspace}>
          {/* Left Column: Active Room Cards */}
          <div className={styles.leftCol}>
            <section
              className={styles.panelCard}
              aria-labelledby="collab-rooms-heading"
            >
              <div className={styles.panelHeader}>
                <h2 id="collab-rooms-heading" className={styles.panelTitle}>
                  <i className="ri-group-2-line" aria-hidden="true" />
                  <span>{t.activeRoomsTitle}</span>
                  <span className={styles.countPill}>{rooms.length}</span>
                </h2>
              </div>

              {rooms.length === 0 ? (
                <div className={styles.emptyBox}>
                  <Noti expression="bingung" size={88} />
                  <h3 className={styles.emptyTitle}>{t.roomsEmptyTitle}</h3>
                  <p className={styles.emptyText}>{t.roomsEmptyText}</p>
                </div>
              ) : (
                <div className={styles.roomList} role="list">
                  {rooms.map((room) => {
                    const active = selectedRoom?.id === room.id;
                    const memberCount = getRoomMemberCount(room);
                    return (
                      <div
                        key={room.id}
                        role="listitem"
                        className={`${styles.roomCard} ${active ? styles.roomCardActive : ""}`}
                      >
                        <button
                          type="button"
                          className={styles.roomOpenTrigger}
                          onClick={() => setSelectedRoomId(room.id)}
                          aria-pressed={active}
                          aria-label={`${room.title} (${room.meeting_code})`}
                        />
                        <div className={styles.roomCardTop}>
                          <h3 className={styles.roomName}>{room.title}</h3>
                          {room.meeting_code && (
                            <button
                              type="button"
                              className={styles.copyBtn}
                              onClick={() => handleCopyCode(room.meeting_code)}
                              aria-label={t.copyCodeAria(room.meeting_code)}
                              title={t.copyCodeAria(room.meeting_code)}
                            >
                              <i className="ri-file-copy-line" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                        <div className={styles.roomMeta}>
                          {room.meeting_code && (
                            <span className={styles.codePill}>
                              <i className="ri-key-2-line" aria-hidden="true" />
                              <span>{room.meeting_code}</span>
                            </span>
                          )}
                          <span className={styles.roomMembersText}>
                            <i className="ri-user-3-line" aria-hidden="true" />
                            <span>{t.membersCount(memberCount)}</span>
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Members & Live Chat */}
          <div className={styles.rightCol}>
            {selectedRoom && (
              <section
                className={styles.panelCard}
                aria-labelledby="collab-members-heading"
              >
                <div className={styles.panelHeader}>
                  <h2 id="collab-members-heading" className={styles.panelTitle}>
                    <i className="ri-group-line" aria-hidden="true" />
                    <span>
                      {t.membersPanelTitle}: {selectedRoom.title}
                    </span>
                  </h2>
                  <span className={styles.managerBadge}>
                    <i className="ri-shield-user-line" aria-hidden="true" />
                    <span>
                      {t.managerLabel}:{" "}
                      {selectedRoom.user?.name || t.defaultAdmin}
                    </span>
                  </span>
                </div>

                {isRoomAdmin && (
                  <form className={styles.inviteForm} onSubmit={handleAddMember}>
                    <input
                      type="email"
                      className={styles.inviteInput}
                      aria-label={t.inviteAriaLabel}
                      placeholder={t.invitePlaceholder}
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      required
                    />
                    <Button type="submit" variant="primary" size="sm">
                      <i className="ri-user-add-line" aria-hidden="true" />
                      <span>{t.inviteBtn}</span>
                    </Button>
                  </form>
                )}

                <div className={styles.memberList} role="list">
                  {(selectedRoom.members || []).map((m) => {
                    const memberName = m.user?.name || "User";
                    const initial = memberName.charAt(0).toUpperCase();
                    const isManager = m.role === "admin";
                    return (
                      <div
                        key={m.id}
                        role="listitem"
                        className={styles.memberChip}
                      >
                        <span className={styles.memberAvatar} aria-hidden="true">
                          {initial}
                        </span>
                        <span>{memberName}</span>
                        <span
                          className={`${styles.memberRoleTag} ${isManager ? styles.memberRoleManager : ""}`}
                        >
                          ({isManager ? t.memberRoleManager : t.memberRoleMember})
                        </span>
                        {isRoomAdmin && !isManager && (
                          <button
                            type="button"
                            className={styles.removeMemberBtn}
                            onClick={() => setMemberToRemove(m.user_id)}
                            aria-label={t.removeMemberAria(memberName)}
                            title={t.removeMemberTitle}
                          >
                            <i className="ri-close-line" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Live Chat */}
            <section
              className={styles.chatCard}
              aria-labelledby="collab-chat-heading"
            >
              <div className={styles.chatHeader}>
                <h2 id="collab-chat-heading" className={styles.panelTitle}>
                  <i className="ri-chat-3-line" aria-hidden="true" />
                  <span>
                    {t.chatTitle}
                    {selectedRoom ? ` — ${selectedRoom.title}` : ""}
                  </span>
                </h2>
                <span className={styles.liveBadge}>
                  <span className={styles.liveDot} aria-hidden="true" />
                  <span>{t.liveBadge}</span>
                </span>
              </div>

              <div className={styles.chatBody} role="log" aria-live="polite">
                {roomMessages.length === 0 ? (
                  <div className={styles.emptyBox}>
                    <Noti expression="senang" size={88} />
                    <h3 className={styles.emptyTitle}>{t.chatEmptyTitle}</h3>
                    <p className={styles.emptyText}>{t.chatEmptyText}</p>
                  </div>
                ) : (
                  roomMessages.map((chat, i) => {
                    const isSelf =
                      currentUser?.id != null &&
                      chat.user_id != null &&
                      String(chat.user_id) === String(currentUser.id);
                    return (
                      <div
                        key={chat.id || i}
                        className={`${styles.chatRow} ${isSelf ? styles.chatRowSelf : ""}`}
                      >
                        <div
                          className={styles.chatAvatar}
                          style={
                            chat.avatar_color
                              ? { backgroundColor: chat.avatar_color }
                              : undefined
                          }
                          aria-hidden="true"
                        >
                          {chat.sender_initial ||
                            (chat.sender_name || "U").charAt(0).toUpperCase()}
                        </div>
                        <div
                          className={`${styles.chatBubble} ${isSelf ? styles.chatBubbleSelf : ""}`}
                        >
                          <div className={styles.chatSender}>
                            {chat.sender_name}
                          </div>
                          <div className={styles.chatText}>{chat.message}</div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={chatEndRef} />
              </div>

              <form className={styles.chatComposer} onSubmit={handleSendMessage}>
                <input
                  type="text"
                  className={styles.chatInput}
                  aria-label={t.chatInputAria}
                  placeholder={t.chatPlaceholder}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
                <Button
                  type="submit"
                  variant="primary"
                  disabled={sending || !newMessage.trim()}
                >
                  <i className="ri-send-plane-2-line" aria-hidden="true" />
                  <span>{sending ? t.sendingBtn : t.sendBtn}</span>
                </Button>
              </form>
            </section>
          </div>
        </div>

        <ConfirmDialog
          open={memberToRemove !== null}
          title={t.removeDialogTitle}
          message={t.removeDialogMessage}
          loading={removingMember}
          onCancel={() => setMemberToRemove(null)}
          onConfirm={handleRemoveMember}
        />
      </div>
    </div>
  );
};

export default Collaboration;
