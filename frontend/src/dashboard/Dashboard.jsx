import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import styles from "./Dashboard.module.css";
import api, { getInitialLang, toTitleCase } from "../services/api";
import { getErrorMessage } from "../services/errors";
import LoadingSpinner from "../components/LoadingSpinner";
import Card from "../components/Card";
import Button from "../components/Button";
import Noti from "../components/Noti";
import { DASHBOARD_TRANSLATIONS } from "./dashboardTranslations";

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

const getFileExtensionLabel = (file) => {
  const typeUpper = String(file?.type || "").trim().toUpperCase();
  if (typeUpper && typeUpper !== "FILES" && typeUpper !== "ALL") return typeUpper;
  const title = String(file?.title || "");
  const titleExt = title.includes(".") ? title.split(".").pop().trim() : "";
  return titleExt && titleExt.length <= 5 ? titleExt.toUpperCase() : "FILE";
};

const getFileBadgeClass = (ext, stylesObj) => {
  if (ext === "PDF") return stylesObj.extPdf;
  if (ext === "DOC" || ext === "DOCX") return stylesObj.extDoc;
  if (["JPG", "JPEG", "PNG", "WEBP", "SVG"].includes(ext)) return stylesObj.extImg;
  if (["XLS", "XLSX", "CSV"].includes(ext)) return stylesObj.extSheet;
  return stylesObj.extDefault;
};

const Dashboard = () => {
  const [lang, setLang] = useState(getInitialLang);
  const [userName, setUserName] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"))?.name || "";
    } catch {
      return "";
    }
  });
  const [tasks, setTasks] = useState({ items: [], total: 0 });
  const [files, setFiles] = useState({ items: [], total: 0 });
  const [rooms, setRooms] = useState({ items: [], total: 0 });
  const [loadingPanels, setLoadingPanels] = useState(true);
  const [globalError, setGlobalError] = useState("");
  const [panelErrors, setPanelErrors] = useState({ tasks: "", files: "", rooms: "" });
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    let active = true;
    const t = DASHBOARD_TRANSLATIONS[lang] || DASHBOARD_TRANSLATIONS.id;

    Promise.allSettled([
      api.get("/dashboard-summary"),
      api.get("/kalender"),
      api.get("/cloud"),
      api.get("/kolaborasi"),
    ]).then(([summaryRes, kalenderRes, cloudRes, kolabRes]) => {
      if (!active) return;

      if (summaryRes.status === "fulfilled") {
        const data = summaryRes.value?.data;
        if (data?.user) {
          localStorage.setItem("user", JSON.stringify(data.user));
          setUserName(data.user.name || "");
        }
      }

      const nextErrors = { tasks: "", files: "", rooms: "" };

      if (kalenderRes.status === "fulfilled") {
        const list = kalenderRes.value?.data?.data || [];
        setTasks({ items: list.slice(0, 3), total: list.length });
      } else {
        nextErrors.tasks = getErrorMessage(kalenderRes.reason, t.panelLoadError);
      }

      if (cloudRes.status === "fulfilled") {
        const list = cloudRes.value?.data?.data || [];
        setFiles({ items: list.slice(0, 3), total: list.length });
      } else {
        nextErrors.files = getErrorMessage(cloudRes.reason, t.panelLoadError);
      }

      if (kolabRes.status === "fulfilled") {
        const list = kolabRes.value?.data?.data?.rooms || [];
        setRooms({ items: list.slice(0, 3), total: list.length });
      } else {
        nextErrors.rooms = getErrorMessage(kolabRes.reason, t.panelLoadError);
      }

      setPanelErrors(nextErrors);
      if ([summaryRes, kalenderRes, cloudRes, kolabRes].every(r => r.status === "rejected")) {
        setGlobalError(t.loadError);
      }
      setLoadingPanels(false);
    });

    return () => { active = false; };
  }, [refreshCount, lang]);

  const t = DASHBOARD_TRANSLATIONS[lang] || DASHBOARD_TRANSLATIONS.id;
  const displayName = toTitleCase(userName) || t.defaultName;

  const renderPanelContent = (items, panelError, emptyText, renderItem, expression) => {
    if (loadingPanels) return <div className={styles.loadingState}><LoadingSpinner /></div>;
    if (panelError) return <div className={styles.errorState}><p>{panelError}</p></div>;
    if (items.length === 0) {
      return (
        <div className={styles.emptyState}>
          <Noti size={100} expression={expression} className={styles.emptyNoti} />
          <p>{emptyText}</p>
        </div>
      );
    }
    return <ul className={styles.itemList}>{items.map(renderItem)}</ul>;
  };

  return (
    <div className={styles.dashboard}>
      <header className={styles.welcome}>
        <div className={styles.welcomeText}>
          <h1 className={styles.greeting}>{t.greeting(displayName)}</h1>
          <p className={styles.subtitle}>{t.subtitle}</p>
        </div>
        <div className={styles.welcomeNoti}>
          <Noti size={120} expression="senang" />
        </div>
      </header>

      {globalError && (
        <div className={styles.globalError}>
          <i className="ri-error-warning-line"></i>
          <span>{globalError}</span>
          <Button variant="secondary" size="sm" onClick={() => setRefreshCount(c => c + 1)}>{t.retry}</Button>
        </div>
      )}

      <div className={styles.grid}>
        {/* Missions / Tasks */}
        <Card className={styles.panel} padding="none">
          <div className={`${styles.panelHeader} ${styles.bgBlue}`}>
            <div className={styles.panelTitleGroup}>
              <i className="ri-calendar-todo-line"></i>
              <h3>{t.tasksTitle}</h3>
            </div>
            <div className={styles.stat}>
              <span className={styles.statNum}>{loadingPanels ? "..." : tasks.total}</span>
              <span className={styles.statLabel}>{t.tasksStatUnit}</span>
            </div>
          </div>
          <div className={styles.panelBody}>
            {renderPanelContent(tasks.items, panelErrors.tasks, t.tasksEmpty, (task) => (
              <li key={task.id} className={styles.itemRow}>
                <div className={styles.itemMain}>
                  <p className={styles.itemTitle}>{task.title}</p>
                  <div className={styles.itemMeta}>
                    {task.date && <span><i className="ri-calendar-line"></i> {task.date}</span>}
                    {task.time && <span><i className="ri-time-line"></i> {task.time}</span>}
                  </div>
                </div>
              </li>
            ), "tidur")}
          </div>
          <div className={styles.panelFooter}>
            <Link to="/calendar" className={styles.actionBtn}>
              {t.tasksCta} <i className="ri-arrow-right-line"></i>
            </Link>
          </div>
        </Card>

        {/* Cloud / Files */}
        <Card className={styles.panel} padding="none">
          <div className={`${styles.panelHeader} ${styles.bgAmber}`}>
            <div className={styles.panelTitleGroup}>
              <i className="ri-cloud-line"></i>
              <h3>{t.filesTitle}</h3>
            </div>
            <div className={styles.stat}>
              <span className={styles.statNum}>{loadingPanels ? "..." : files.total}</span>
              <span className={styles.statLabel}>{t.filesStatUnit}</span>
            </div>
          </div>
          <div className={styles.panelBody}>
            {renderPanelContent(files.items, panelErrors.files, t.filesEmpty, (file) => {
              const ext = getFileExtensionLabel(file);
              const tone = getFileBadgeClass(ext, styles);
              return (
                <li key={file.id} className={styles.itemRow}>
                  <div className={`${styles.fileIcon} ${tone}`}><i className="ri-file-line"></i></div>
                  <div className={styles.itemMain}>
                    <p className={styles.itemTitle}>{file.title}</p>
                    <div className={styles.itemMeta}>
                      <span className={tone}>{ext}</span>
                      {file.size_label && <span>{file.size_label}</span>}
                    </div>
                  </div>
                </li>
              );
            }, "bingung")}
          </div>
          <div className={styles.panelFooter}>
            <Link to="/cloud" className={styles.actionBtn}>
              {t.filesCta} <i className="ri-arrow-right-line"></i>
            </Link>
          </div>
        </Card>

        {/* Collaboration / Rooms */}
        <Card className={styles.panel} padding="none">
          <div className={`${styles.panelHeader} ${styles.bgMint}`}>
            <div className={styles.panelTitleGroup}>
              <i className="ri-group-line"></i>
              <h3>{t.roomsTitle}</h3>
            </div>
            <div className={styles.stat}>
              <span className={styles.statNum}>{loadingPanels ? "..." : rooms.total}</span>
              <span className={styles.statLabel}>{t.roomsStatUnit}</span>
            </div>
          </div>
          <div className={styles.panelBody}>
            {renderPanelContent(rooms.items, panelErrors.rooms, t.roomsEmpty, (room) => (
              <li key={room.id} className={styles.itemRow}>
                <div className={styles.itemMain}>
                  <p className={styles.itemTitle}>{room.title}</p>
                  <div className={styles.itemMeta}>
                    <span><i className="ri-hashtag"></i> {room.meeting_code}</span>
                    <span><i className="ri-user-line"></i> {t.membersLabel(getRoomMemberCount(room))}</span>
                  </div>
                </div>
              </li>
            ), "semangat")}
          </div>
          <div className={styles.panelFooter}>
            <Link to="/collaboration" className={styles.actionBtn}>
              {t.roomsCta} <i className="ri-arrow-right-line"></i>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
