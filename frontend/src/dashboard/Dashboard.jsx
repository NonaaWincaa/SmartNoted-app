import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "../styles/maindashboar.css";
import styles from "./Dashboard.module.css";
import api, { getInitialLang, toTitleCase } from "../services/api";
import { getErrorMessage } from "../services/errors";
import LoadingSpinner from "../components/LoadingSpinner";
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
  if (members.length > 0) {
    return members.length;
  }
  return creatorId != null || room?.user ? 1 : 0;
};

const getFileExtensionLabel = (file) => {
  const typeUpper = String(file?.type || "").trim().toUpperCase();
  if (typeUpper && typeUpper !== "FILES" && typeUpper !== "ALL") {
    return typeUpper;
  }
  const title = String(file?.title || "");
  const titleExt = title.includes(".") ? title.split(".").pop().trim() : "";
  if (titleExt && titleExt.length <= 5) {
    return titleExt.toUpperCase();
  }
  return "FILE";
};

const getFileBadgeClass = (ext, stylesObj) => {
  if (ext === "PDF") return stylesObj.extPdf;
  if (ext === "DOC" || ext === "DOCX") return stylesObj.extDoc;
  if (ext === "JPG" || ext === "JPEG" || ext === "PNG" || ext === "WEBP" || ext === "SVG") {
    return stylesObj.extImg;
  }
  if (ext === "XLS" || ext === "XLSX" || ext === "CSV") return stylesObj.extSheet;
  return stylesObj.extDefault;
};

const getFileIconClass = (file, ext) => {
  if (file?.icon) return file.icon;
  if (ext === "PDF") return "ri-file-pdf-2-line";
  if (ext === "DOC" || ext === "DOCX") return "ri-file-word-2-line";
  if (ext === "XLS" || ext === "XLSX" || ext === "CSV") return "ri-file-excel-2-line";
  if (ext === "JPG" || ext === "JPEG" || ext === "PNG" || ext === "WEBP" || ext === "SVG") {
    return "ri-image-2-line";
  }
  return "ri-file-3-line";
};

const CardBannerDecor = () => (
  <svg
    className={styles.bannerDecor}
    viewBox="0 0 220 96"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    preserveAspectRatio="xMaxYMax slice"
  >
    <path
      d="M52 96V8M94 96V4M136 96V8M178 96V4M28 64H220M28 32H220"
      stroke="white"
      strokeOpacity="0.11"
      strokeWidth="1"
    />
    <rect
      x="94"
      y="32"
      width="42"
      height="64"
      fill="white"
      fillOpacity="0.06"
      stroke="white"
      strokeOpacity="0.14"
      strokeWidth="1"
    />
    <rect
      x="136"
      y="8"
      width="42"
      height="88"
      fill="white"
      fillOpacity="0.08"
      stroke="white"
      strokeOpacity="0.16"
      strokeWidth="1"
    />
    <rect
      x="178"
      y="32"
      width="42"
      height="32"
      fill="white"
      fillOpacity="0.05"
      stroke="white"
      strokeOpacity="0.12"
      strokeWidth="1"
    />
  </svg>
);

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
  const [panelErrors, setPanelErrors] = useState({
    tasks: "",
    files: "",
    rooms: "",
  });
  const [refreshCount, setRefreshCount] = useState(0);
  const langRef = useRef(lang);

  useEffect(() => {
    langRef.current = lang;
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const handleLangChange = (e) => {
      if (e.detail === "en" || e.detail === "id") {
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

  useEffect(() => {
    let active = true;
    const fallbackTexts = DASHBOARD_TRANSLATIONS[langRef.current] || DASHBOARD_TRANSLATIONS.id;

    Promise.allSettled([
      api.get("/dashboard-summary"),
      api.get("/kalender"),
      api.get("/cloud"),
      api.get("/kolaborasi"),
    ]).then(([summaryRes, kalenderRes, cloudRes, kolabRes]) => {
      if (!active) return;

      const results = [summaryRes, kalenderRes, cloudRes, kolabRes];
      const allRejected = results.every((r) => r.status === "rejected");

      if (summaryRes.status === "fulfilled") {
        const data = summaryRes.value?.data;
        if (data?.user && typeof data.user === "object") {
          const normalizedUser = { ...data.user, role: data.user.role || "user" };
          localStorage.setItem("user", JSON.stringify(normalizedUser));
          if (normalizedUser.name) {
            setUserName(normalizedUser.name);
          }
        }
      }

      const nextErrors = { tasks: "", files: "", rooms: "" };

      if (kalenderRes.status === "fulfilled") {
        const list = kalenderRes.value?.data?.data;
        const safeList = Array.isArray(list) ? list.filter(Boolean) : [];
        setTasks({ items: safeList.slice(0, 3), total: safeList.length });
      } else {
        nextErrors.tasks = getErrorMessage(
          kalenderRes.reason,
          fallbackTexts.panelLoadError
        );
      }

      if (cloudRes.status === "fulfilled") {
        const list = cloudRes.value?.data?.data;
        const safeList = Array.isArray(list) ? list.filter(Boolean) : [];
        setFiles({ items: safeList.slice(0, 3), total: safeList.length });
      } else {
        nextErrors.files = getErrorMessage(
          cloudRes.reason,
          fallbackTexts.panelLoadError
        );
      }

      if (kolabRes.status === "fulfilled") {
        const list = kolabRes.value?.data?.data?.rooms;
        const safeList = Array.isArray(list) ? list.filter(Boolean) : [];
        setRooms({ items: safeList.slice(0, 3), total: safeList.length });
      } else {
        nextErrors.rooms = getErrorMessage(
          kolabRes.reason,
          fallbackTexts.panelLoadError
        );
      }

      setPanelErrors(nextErrors);

      if (allRejected) {
        const firstReason =
          summaryRes.reason ||
          kalenderRes.reason ||
          cloudRes.reason ||
          kolabRes.reason;
        setGlobalError(getErrorMessage(firstReason, fallbackTexts.loadError));
      } else {
        setGlobalError("");
      }

      setLoadingPanels(false);
    });

    return () => {
      active = false;
    };
  }, [refreshCount]);

  const handleRetry = () => {
    setLoadingPanels(true);
    setGlobalError("");
    setPanelErrors({ tasks: "", files: "", rooms: "" });
    setRefreshCount((c) => c + 1);
  };

  const t = DASHBOARD_TRANSLATIONS[lang] || DASHBOARD_TRANSLATIONS.id;
  const displayName = toTitleCase(userName) || t.defaultName;

  const renderStatValue = (total, panelError) => {
    if (loadingPanels) return "…";
    if (panelError) return "-";
    return total;
  };

  const renderPanelContent = (items, panelError, emptyText, renderItem) => {
    if (loadingPanels) {
      return (
        <div className={styles.loadingState}>
          <LoadingSpinner text={t.loading} />
        </div>
      );
    }
    if (panelError) {
      return (
        <div className={styles.panelErrorState} role="alert">
          <p className={styles.panelErrorText}>{panelError}</p>
          <button type="button" className={styles.retryBtn} onClick={handleRetry}>
            {t.retry}
          </button>
        </div>
      );
    }
    if (items.length === 0) {
      return (
        <div className={styles.emptyState}>
          <p className={styles.emptyText}>{emptyText}</p>
        </div>
      );
    }
    return <ul className={styles.itemList}>{items.slice(0, 2).map(renderItem)}</ul>;
  };

  return (
    <div className={`dashboard-container ${styles.dashboard}`}>
      <div className="welcome-section">
        <div className="welcome-text">
          <h2>{t.greeting(displayName)}</h2>
          <p>{t.subtitle}</p>
        </div>
      </div>

      {globalError && !loadingPanels && (
        <div className={styles.globalErrorBanner} role="alert">
          <div className={styles.globalErrorText}>
            <i className="ri-error-warning-line" aria-hidden="true"></i>
            <span>{globalError}</span>
          </div>
          <button type="button" className={styles.retryBtn} onClick={handleRetry}>
            {t.retry}
          </button>
        </div>
      )}

      <div className={styles.summaryGrid}>
        <section className={styles.panel} aria-labelledby="panel-tasks-heading">
          <div className={`${styles.panelBanner} ${styles.bannerTasks}`}>
            <CardBannerDecor />
            <div className={styles.bannerTop}>
              <span className={styles.panelIconBox} aria-hidden="true">
                <i className="ri-calendar-todo-line"></i>
              </span>
              <h3 id="panel-tasks-heading" className={styles.panelTitle}>
                {t.tasksTitle}
              </h3>
            </div>
            <div className={styles.bannerStat}>
              <span className={styles.statValue}>
                {renderStatValue(tasks.total, panelErrors.tasks)}
              </span>
              <span className={styles.statUnit}>{t.tasksStatUnit}</span>
            </div>
          </div>

          <div className={styles.panelInner}>
            <div className={styles.panelBody}>
              {renderPanelContent(tasks.items, panelErrors.tasks, t.tasksEmpty, (task) => (
                <li key={task.id} className={styles.itemRow}>
                  <div className={styles.itemTitle} title={task.title || ""}>
                    {task.title || "-"}
                  </div>
                  {(task.date || task.time) && (
                    <div className={styles.taskDeadlineRow}>
                      {task.date && (
                        <span className={styles.taskDateChip}>
                          <i className="ri-calendar-event-line" aria-hidden="true"></i>
                          <span>{task.date}</span>
                        </span>
                      )}
                      {task.time && (
                        <span className={styles.taskTimeChip}>
                          <i className="ri-time-line" aria-hidden="true"></i>
                          <span>{task.time}</span>
                        </span>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </div>

            <div className={styles.panelFooter}>
              <Link to="/calendar" className={styles.panelActionBtn}>
                <span>{t.tasksCta}</span>
                <i className="ri-arrow-right-line" aria-hidden="true"></i>
              </Link>
            </div>
          </div>
        </section>

        <section className={styles.panel} aria-labelledby="panel-files-heading">
          <div className={`${styles.panelBanner} ${styles.bannerFiles}`}>
            <CardBannerDecor />
            <div className={styles.bannerTop}>
              <span className={styles.panelIconBox} aria-hidden="true">
                <i className="ri-folder-open-line"></i>
              </span>
              <h3 id="panel-files-heading" className={styles.panelTitle}>
                {t.filesTitle}
              </h3>
            </div>
            <div className={styles.bannerStat}>
              <span className={styles.statValue}>
                {renderStatValue(files.total, panelErrors.files)}
              </span>
              <span className={styles.statUnit}>{t.filesStatUnit}</span>
            </div>
          </div>

          <div className={styles.panelInner}>
            <div className={styles.panelBody}>
              {renderPanelContent(files.items, panelErrors.files, t.filesEmpty, (file) => {
                const ext = getFileExtensionLabel(file);
                const toneClass = getFileBadgeClass(ext, styles);
                return (
                  <li key={file.id} className={`${styles.itemRow} ${styles.fileItemRow}`}>
                    <span className={`${styles.fileThumb} ${toneClass}`} aria-hidden="true">
                      <i className={getFileIconClass(file, ext)}></i>
                    </span>
                    <div className={styles.fileItemBody}>
                      <div className={styles.itemTitle} title={file.title || ""}>
                        {file.title || "-"}
                      </div>
                      <div className={styles.fileMetaInline}>
                        <span className={`${styles.extBadge} ${toneClass}`}>{ext}</span>
                        {file.size_label && (
                          <span className={styles.fileSizeText}>{file.size_label}</span>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </div>

            <div className={styles.panelFooter}>
              <Link to="/cloud" className={styles.panelActionBtn}>
                <span>{t.filesCta}</span>
                <i className="ri-arrow-right-line" aria-hidden="true"></i>
              </Link>
            </div>
          </div>
        </section>

        <section className={styles.panel} aria-labelledby="panel-rooms-heading">
          <div className={`${styles.panelBanner} ${styles.bannerRooms}`}>
            <CardBannerDecor />
            <div className={styles.bannerTop}>
              <span className={styles.panelIconBox} aria-hidden="true">
                <i className="ri-group-line"></i>
              </span>
              <h3 id="panel-rooms-heading" className={styles.panelTitle}>
                {t.roomsTitle}
              </h3>
            </div>
            <div className={styles.bannerStat}>
              <span className={styles.statValue}>
                {renderStatValue(rooms.total, panelErrors.rooms)}
              </span>
              <span className={styles.statUnit}>{t.roomsStatUnit}</span>
            </div>
          </div>

          <div className={styles.panelInner}>
            <div className={styles.panelBody}>
              {renderPanelContent(rooms.items, panelErrors.rooms, t.roomsEmpty, (room) => (
                <li key={room.id} className={styles.itemRow}>
                  <div className={styles.roomTopRow}>
                    <div className={styles.itemTitle} title={room.title || ""}>
                      {room.title || "-"}
                    </div>
                    <span className={styles.roomMembersChip}>
                      <i className="ri-user-3-line" aria-hidden="true"></i>
                      <span>{t.membersLabel(getRoomMemberCount(room))}</span>
                    </span>
                  </div>
                  <div className={styles.roomBottomRow}>
                    <span className={styles.roomCodeChip}>
                      <i className="ri-hashtag" aria-hidden="true"></i>
                      <span>{room.meeting_code || t.roomNoCode}</span>
                    </span>
                  </div>
                </li>
              ))}
            </div>

            <div className={styles.panelFooter}>
              <Link to="/collaboration" className={styles.panelActionBtn}>
                <span>{t.roomsCta}</span>
                <i className="ri-arrow-right-line" aria-hidden="true"></i>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
