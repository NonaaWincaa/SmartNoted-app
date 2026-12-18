import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./Cloud.module.css";
import api, { getInitialLang } from "../services/api";
import ConfirmDialog from "../components/ConfirmDialog";
import { useToast } from "../components/Toast";
import Button from "../components/Button";
import Card from "../components/Card";
import Noti from "../components/Noti";
import { CLOUD_TRANSLATIONS } from "./cloudTranslations";
import useCloudPins from "./useCloudPins";
import PdfThumbnail from "./PdfThumbnail";

// Selaras dengan validasi Laravel: 'file' => 'nullable|file|max:20480' (20 MB)
const MAX_UPLOAD_MB = 20;
const DOCUMENT_EXTENSIONS = new Set(["doc", "docx", "ppt", "pptx", "txt", "rtf", "odt"]);
const IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp", "gif", "bmp", "svg"]);
const SPREADSHEET_EXTENSIONS = new Set(["xls", "xlsx", "csv", "ods"]);
const AUDIO_EXTENSIONS = new Set(["mp3", "wav", "ogg", "m4a", "flac", "aac"]);
const VIDEO_EXTENSIONS = new Set(["mp4", "webm", "mov", "avi", "mkv"]);

const extractExtension = (value) => {
  const clean = String(value || "").split(/[?#]/)[0].trim().toLowerCase();
  const lastDot = clean.lastIndexOf(".");
  if (lastDot === -1 || lastDot === clean.length - 1) return "";
  return clean.slice(lastDot + 1);
};

const getFileExtension = (file) => {
  const typeExt = String(file?.type || "").trim().toLowerCase().replace(/^\./, "");
  if (typeExt && typeExt !== "files" && typeExt !== "all") return typeExt;
  return extractExtension(file?.title) || extractExtension(file?.file_path || file?.file_url);
};

const isImageFile = (file) => {
  const mime = String(file?.mime_type || file?.mime || "").trim().toLowerCase();
  if (mime.startsWith("image/")) return true;
  const ext = getFileExtension(file);
  if (IMAGE_EXTENSIONS.has(ext) || ext === "image" || ext === "gambar") return true;
  return file?.icon_class === "icon-img";
};

const isAudioFile = (file) => {
  const mime = String(file?.mime_type || file?.mime || "").trim().toLowerCase();
  if (mime.startsWith("audio/")) return true;
  return AUDIO_EXTENSIONS.has(getFileExtension(file));
};

const isVideoFile = (file) => {
  const mime = String(file?.mime_type || file?.mime || "").trim().toLowerCase();
  if (mime.startsWith("video/")) return true;
  return VIDEO_EXTENSIONS.has(getFileExtension(file));
};

const isSpreadsheetFile = (file) =>
  SPREADSHEET_EXTENSIONS.has(getFileExtension(file));

const API_ORIGIN = String(api.defaults.baseURL || "")
  .replace(/\/api\/?$/i, "")
  .replace(/\/$/, "");

const resolveUrl = (raw) => {
  const value = String(raw || "").trim();
  if (!value) return "";
  if (/^(https?:|blob:|data:)/i.test(value)) return value;
  if (value.startsWith("/") && API_ORIGIN) return `${API_ORIGIN}${value}`;
  return value;
};

const resolveFileUrl = (file) => {
  const direct = resolveUrl(file?.file_url);
  if (direct) return direct;
  const rawPath = String(file?.file_path || "").trim().replace(/^\/+/, "");
  if (rawPath && API_ORIGIN) {
    return `${API_ORIGIN}/storage/${rawPath}`;
  }
  return "";
};

const resolveThumbnailUrl = (file) =>
  resolveUrl(file?.thumbnail_url || file?.thumb_url);

const isPdfFile = (file) => {
  const mime = String(file?.mime_type || file?.mime || "").trim().toLowerCase();
  if (mime === "application/pdf") return true;
  return getFileExtension(file) === "pdf";
};

const isMediaFile = (file) => isAudioFile(file) || isVideoFile(file);

const matchesFileFilter = (file, filterType) => {
  if (filterType === "ALL") return true;
  if (filterType === "IMAGE") return isImageFile(file);
  if (filterType === "MEDIA") return isMediaFile(file);
  if (filterType === "DOCUMENT") return !isImageFile(file) && !isMediaFile(file);
  return true;
};

const getFileBadgeLabel = (file) => {
  const typeUpper = String(file?.type || "").trim().toUpperCase();
  if (typeUpper && typeUpper !== "FILES" && typeUpper !== "ALL") {
    return typeUpper;
  }
  const ext = extractExtension(file?.title);
  if (ext && ext.length <= 5) {
    return ext.toUpperCase();
  }
  return typeUpper || "FILE";
};

const isDocumentFile = (file) =>
  DOCUMENT_EXTENSIONS.has(getFileExtension(file));

const getFileToneClass = (file, stylesObj) => {
  if (isPdfFile(file)) return stylesObj.tonePdf;
  if (isSpreadsheetFile(file)) return stylesObj.toneSpreadsheet;
  if (isImageFile(file)) return stylesObj.toneImage;
  if (isMediaFile(file)) return stylesObj.toneMedia;
  if (isDocumentFile(file)) return stylesObj.toneDocument;
  return stylesObj.toneOther;
};

const FILE_FILTER_KEYS = ["ALL", "IMAGE", "DOCUMENT", "MEDIA"];

const formatTotalSizeId = (bytes, locale = "id-ID") => {
  const num = Number(bytes || 0);
  if (num <= 0) return "0 MB";
  const fmt = (val, decimals) =>
    new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(val);

  const gb = 1024 * 1024 * 1024;
  if (num >= gb) return `${fmt(num / gb, 2)} GB`;
  const mb = 1024 * 1024;
  if (num >= mb) return `${fmt(num / mb, 2)} MB`;
  const kb = 1024;
  if (num >= kb) return `${fmt(num / kb, 0)} KB`;
  return `${num} B`;
};

const formatUploadedTime = (isoString, t, lang = "id") => {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";

  const diffMinutes = Math.floor((Date.now() - date.getTime()) / 60000);
  if (diffMinutes < 5) return t.justNow;
  if (diffMinutes < 60) return t.minutesAgo(diffMinutes);

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return t.hoursAgo(diffHours);

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return t.yesterday;

  return date.toLocaleDateString(lang === "en" ? "en-US" : "id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function ThumbIllustration({ file }) {
  if (isPdfFile(file)) {
    return (
      <div className={styles.thumbIconWrap} aria-hidden="true">
        <i className="ri-file-pdf-2-line" />
      </div>
    );
  }

  if (isSpreadsheetFile(file)) {
    return (
      <div className={styles.thumbIconWrap} aria-hidden="true">
        <i className="ri-file-excel-2-line" />
      </div>
    );
  }

  if (isImageFile(file)) {
    return (
      <div className={styles.thumbIconWrap} aria-hidden="true">
        <i className="ri-image-2-line" />
      </div>
    );
  }

  if (isAudioFile(file)) {
    return (
      <div className={styles.thumbIconWrap} aria-hidden="true">
        <i className="ri-music-2-line" />
      </div>
    );
  }

  if (isVideoFile(file)) {
    return (
      <div className={styles.thumbIconWrap} aria-hidden="true">
        <i className="ri-film-line" />
      </div>
    );
  }

  if (isDocumentFile(file)) {
    return (
      <div className={styles.thumbIconWrap} aria-hidden="true">
        <i className="ri-file-text-line" />
      </div>
    );
  }

  return (
    <div className={styles.thumbIconWrap} aria-hidden="true">
      <i className="ri-file-3-line" />
    </div>
  );
}

const Cloud = () => {
  const toast = useToast();
  const [lang, setLang] = useState(getInitialLang);
  const t = CLOUD_TRANSLATIONS[lang] || CLOUD_TRANSLATIONS.id;
  const locale = lang === "en" ? "en-US" : "id-ID";
  const [files, setFiles] = useState([]);
  const [storageInfo, setStorageInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("ALL");
  const [errorMsg, setErrorMsg] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [previewTarget, setPreviewTarget] = useState(null);
  const [previewError, setPreviewError] = useState(false);
  const [brokenThumbs, setBrokenThumbs] = useState({});
  const [loadedThumbs, setLoadedThumbs] = useState({});
  const [isDragging, setIsDragging] = useState(false);
  const { isPinned, togglePin } = useCloudPins(files, loading);

  const fileInputRef = useRef(null);
  const editInputRef = useRef(null);
  const previewCloseBtnRef = useRef(null);
  const previousFocusRef = useRef(null);
  const previewPreviousFocusRef = useRef(null);
  const savingEditRef = useRef(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!uploading) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (uploading) return;
    const droppedFile = e.dataTransfer?.files?.[0];
    if (droppedFile) {
      uploadSingleFile(droppedFile);
    }
  };

  const handleDropZoneKeyDown = (e) => {
    if (uploading) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileInputRef.current?.click();
    }
  };

  const fetchFiles = () => {
    api
      .get("/cloud")
      .then((res) => {
        setFiles(res.data.data || []);
        setStorageInfo(res.data.storage || null);
        setErrorMsg("");
      })
      .catch(() => {
        setErrorMsg(t.loadError);
      })
      .finally(() => {
        setLoading(false);
      });
  };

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

  useEffect(() => {
    fetchFiles();
  }, []);

  useEffect(() => {
    savingEditRef.current = savingEdit;
  }, [savingEdit]);

  useEffect(() => {
    if (!editTarget) return undefined;

    previousFocusRef.current = document.activeElement;
    const frameId = requestAnimationFrame(() => {
      editInputRef.current?.focus();
      editInputRef.current?.select();
    });

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !savingEditRef.current) {
        setEditTarget(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(frameId);
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocusRef.current instanceof HTMLElement) {
        previousFocusRef.current.focus();
      }
    };
  }, [editTarget]);

  useEffect(() => {
    if (!previewTarget) return undefined;

    previewPreviousFocusRef.current = document.activeElement;
    const frameId = requestAnimationFrame(() => {
      previewCloseBtnRef.current?.focus();
    });

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setPreviewTarget(null);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(frameId);
      document.removeEventListener("keydown", handleKeyDown);
      if (previewPreviousFocusRef.current instanceof HTMLElement) {
        previewPreviousFocusRef.current.focus();
      }
    };
  }, [previewTarget]);

  const uploadSingleFile = async (file) => {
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
      setFiles((prev) => [res.data.data, ...prev]);
      toast.success(t.uploadSuccess(file.name));
    } catch (err) {
      const msg = err.response?.data?.message || t.uploadError;
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await uploadSingleFile(file);
    } finally {
      e.target.value = "";
    }
  };

  const handleEdit = (file) => {
    setEditTarget(file);
    setEditTitle(file.title || "");
  };

  const handleCloseEditModal = () => {
    if (savingEdit) return;
    setEditTarget(null);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editTarget || savingEdit) return;
    const trimmedTitle = editTitle.trim();
    if (!trimmedTitle || trimmedTitle === editTarget.title) {
      setEditTarget(null);
      return;
    }

    setSavingEdit(true);
    setErrorMsg("");
    try {
      const res = await api.put(`/cloud/${editTarget.id}`, {
        title: trimmedTitle,
      });
      setFiles((prev) =>
        prev.map((f) => (f.id === editTarget.id ? res.data.data : f))
      );
      toast.success(t.renameSuccess);
      setEditTarget(null);
    } catch (err) {
      const msg = err.response?.data?.message || t.renameError;
      setErrorMsg(msg);
      toast.error(msg);
      setEditTarget(null);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/cloud/${deleteTarget.id}`);
      setFiles((prev) => prev.filter((f) => f.id !== deleteTarget.id));
      toast.success(t.deleteSuccess);
      setDeleteTarget(null);
    } catch (err) {
      const msg = err.response?.data?.message || t.deleteError;
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  };

  const handleOpenPreview = (file) => {
    setPreviewError(false);
    setPreviewTarget(file);
  };

  const handleClosePreview = () => {
    setPreviewTarget(null);
    setPreviewError(false);
  };

  const handleDownload = (file) => {
    const url = resolveFileUrl(file);
    if (!url) return;
    const link = document.createElement("a");
    link.href = url;
    link.download = file.title || "file";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const markThumbBroken = (fileId) => {
    setBrokenThumbs((prev) => (prev[fileId] ? prev : { ...prev, [fileId]: true }));
  };

  const markThumbLoaded = (fileId) => {
    setLoadedThumbs((prev) => (prev[fileId] ? prev : { ...prev, [fileId]: true }));
  };

  const handleTogglePin = (e, file) => {
    e.stopPropagation();
    const nowPinned = togglePin(file.id);
    toast.success(
      nowPinned ? t.pinAddedToast(file.title) : t.pinRemovedToast(file.title)
    );
  };

  const filteredFiles = useMemo(
    () =>
      files.filter(
        (f) =>
          matchesFileFilter(f, filterType) &&
          String(f?.title || "")
            .toLowerCase()
            .includes(searchQuery.toLowerCase())
      ),
    [files, filterType, searchQuery]
  );

  const pinnedFiles = useMemo(
    () => filteredFiles.filter((f) => isPinned(f.id)),
    [filteredFiles, isPinned]
  );

  const regularFiles = useMemo(
    () => filteredFiles.filter((f) => !isPinned(f.id)),
    [filteredFiles, isPinned]
  );

  const summaryBytes = useMemo(
    () =>
      files.reduce(
        (acc, item) => acc + Number(item?.size_bytes || 0),
        0
      ),
    [files]
  );

  const filteredBytes = useMemo(
    () =>
      filteredFiles.reduce(
        (acc, item) => acc + Number(item?.size_bytes || 0),
        0
      ),
    [filteredFiles]
  );

  const hasQuota = Number(storageInfo?.quota_bytes) > 0;
  const quotaBytes = hasQuota ? Number(storageInfo.quota_bytes) : 0;
  const quotaPercentage = hasQuota
    ? Math.min(Math.round((summaryBytes / quotaBytes) * 100), 100)
    : 0;
  const quotaHintText = !hasQuota
    ? t.quotaHintNoLimit
    : quotaPercentage > 90
      ? t.quotaHintFull
      : quotaPercentage > 80
        ? t.quotaHintWarm
        : t.quotaHintOk;

  const previewUrl = previewTarget ? resolveFileUrl(previewTarget) : "";
  const isPreviewPdf = previewTarget ? isPdfFile(previewTarget) : false;

  const renderFileCard = (file) => {
    const badgeLabel = getFileBadgeLabel(file);
    const toneClass = getFileToneClass(file, styles);
    const uploadedText = formatUploadedTime(file.created_at, t, lang);
    const sizeDisplay =
      file.size_bytes > 0
        ? formatTotalSizeId(file.size_bytes, locale)
        : file.size_label || "0 MB";
    const fileUrl = resolveFileUrl(file);
    const serverThumb = resolveThumbnailUrl(file);
    const thumbSrc = serverThumb || (isImageFile(file) ? fileUrl : "");
    const showThumbImage = Boolean(thumbSrc) && !brokenThumbs[file.id];
    const showPdfThumb = !showThumbImage && isPdfFile(file) && Boolean(fileUrl);
    const pinned = isPinned(file.id);

    return (
      <article
        key={file.id}
        className={`${styles.fileCard} ${pinned ? styles.fileCardPinned : ""}`}
        role="listitem"
      >
        <button
          type="button"
          className={styles.cardOpenTrigger}
          onClick={() => handleOpenPreview(file)}
          aria-label={t.openFileAria(file.title)}
        />

        <div className={`${styles.thumbArea} ${toneClass}`}>
          <span className={styles.typePill}>{badgeLabel}</span>
          <button
            type="button"
            className={`${styles.pinBtn} ${pinned ? styles.pinBtnActive : ""}`}
            onClick={(e) => handleTogglePin(e, file)}
            aria-label={pinned ? t.unpinFile : t.pinFile}
            aria-pressed={pinned}
            title={pinned ? t.unpinFile : t.pinFile}
          >
            <i
              className={pinned ? "ri-pushpin-fill" : "ri-pushpin-line"}
              aria-hidden="true"
            />
          </button>
          {pinned && (
            <span className={styles.pinnedSticker} aria-hidden="true">
              {t.pinnedSticker}
            </span>
          )}
          {showThumbImage ? (
            <>
              {!loadedThumbs[file.id] && (
                <div className={styles.thumbSkeleton} aria-hidden="true" />
              )}
              <img
                src={thumbSrc}
                alt={file.title}
                className={`${styles.thumbImage} ${loadedThumbs[file.id] ? styles.thumbImageLoaded : styles.thumbImageLoading}`}
                loading="lazy"
                onLoad={() => markThumbLoaded(file.id)}
                onError={() => markThumbBroken(file.id)}
              />
            </>
          ) : showPdfThumb ? (
            <PdfThumbnail
              url={fileUrl}
              loadingLabel={t.pdfPreviewLoading}
              fallback={<ThumbIllustration file={file} />}
            />
          ) : (
            <ThumbIllustration file={file} />
          )}
        </div>

        <h3 className={styles.fileTitle} title={file.title}>
          {file.title}
        </h3>

        <p className={styles.fileMeta}>
          {sizeDisplay}
          {uploadedText ? ` · ${uploadedText}` : ""}
        </p>

        <div className={styles.cardActions}>
          <div className={styles.primaryActions}>
            <button
              type="button"
              className={`${styles.actionBtn} ${styles.downloadBtn}`}
              disabled={!fileUrl}
              onClick={() => handleDownload(file)}
              aria-label={t.downloadAria(file.title)}
              title={t.download}
            >
              <i className="ri-download-2-line" aria-hidden="true" />
              <span className={styles.btnText}>{t.download}</span>
            </button>
          </div>

          <div className={styles.secondaryActions}>
            <button
              type="button"
              className={`${styles.iconActionBtn} ${styles.editBtn}`}
              onClick={() => handleEdit(file)}
              title={t.renameTitleAttr(file.title)}
              aria-label={t.rename}
            >
              <i className="ri-pencil-line" aria-hidden="true" />
            </button>
            <button
              type="button"
              className={`${styles.iconActionBtn} ${styles.deleteBtn}`}
              onClick={() =>
                setDeleteTarget({
                  type: "file",
                  id: file.id,
                  title: t.deleteDialogTitle,
                  message: t.deleteDialogMessage,
                })
              }
              title={t.deleteTitleAttr(file.title)}
              aria-label={t.delete}
            >
              <i className="ri-delete-bin-6-line" aria-hidden="true" />
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className={styles.cloudPage}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerInfo}>
            <div className={styles.badge}>
              <i className="ri-cloud-line" aria-hidden="true" />
              <span>{t.badge}</span>
            </div>
            <h1 className={styles.title}>{t.title}</h1>
            <p className={styles.subtitle}>{t.subtitle}</p>
          </div>

          <Card className={styles.quotaCard}>
            <div className={styles.quotaInfo}>
              <span className={styles.quotaLabel}>
                {hasQuota ? t.quotaLabel : t.quotaUsedOnlyLabel}
              </span>
              <span className={styles.quotaValue}>
                {formatTotalSizeId(summaryBytes, locale)}
                {hasQuota ? ` / ${formatTotalSizeId(quotaBytes, locale)}` : ""}
              </span>
            </div>
            {hasQuota && (
              <div
                className={styles.progressBar}
                role="progressbar"
                aria-valuenow={quotaPercentage}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={t.quotaLabel}
              >
                <div
                  className={`${styles.progressFill} ${quotaPercentage > 90 ? styles.progressFillDanger : ""}`}
                  style={{ width: `${quotaPercentage}%` }}
                />
              </div>
            )}
            <p className={styles.quotaHint}>{quotaHintText}</p>
          </Card>
        </header>

        <div className={styles.mainActions}>
          <div
            role="button"
            tabIndex={uploading ? -1 : 0}
            aria-disabled={uploading}
            aria-label={t.dropAriaLabel}
            className={`${styles.dropZone} ${isDragging ? styles.dropZoneActive : ""} ${uploading ? styles.dropZoneDisabled : ""}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onKeyDown={handleDropZoneKeyDown}
            onClick={() => {
              if (!uploading) fileInputRef.current?.click();
            }}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleUpload}
              className={styles.hiddenInput}
              tabIndex={-1}
              aria-hidden="true"
            />
            <div className={styles.dropZoneContent}>
              <div className={styles.dropIcon} aria-hidden="true">
                <i className={uploading ? "ri-loader-4-line ri-spin" : "ri-upload-cloud-2-line"} />
              </div>
              <div className={styles.dropText}>
                <h3>{uploading ? t.dropUploadingTitle : t.dropTitle}</h3>
                <p>{t.dropSubtitle(MAX_UPLOAD_MB)}</p>
              </div>
              <span className={styles.dropCta} aria-hidden="true">
                <i className={uploading ? "ri-time-line" : "ri-add-line"} />
                <span>{uploading ? t.dropUploadingCta : t.dropCta}</span>
              </span>
            </div>
          </div>

          <div className={styles.toolbarCard}>
            <div className={styles.toolbar}>
              <div className={styles.searchBox}>
                <i className="ri-search-line" aria-hidden="true" />
                <input
                  type="text"
                  aria-label={t.searchAriaLabel}
                  placeholder={t.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              {!loading && (
                <p className={styles.summaryLine}>
                  {t.summaryLine(
                    filteredFiles.length,
                    formatTotalSizeId(filteredBytes, locale)
                  )}
                </p>
              )}
            </div>

            <div className={styles.filters} role="group" aria-label={t.filterAriaLabel}>
              {FILE_FILTER_KEYS.map((key) => {
                const active = filterType === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    className={`${styles.filterBtn} ${active ? styles.filterActive : ""}`}
                    onClick={() => setFilterType(key)}
                  >
                    {t.filters[key]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className={styles.errorAlert} role="alert">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{errorMsg}</span>
          </div>
        )}

        {loading ? (
          <div
            className={styles.cardGrid}
            aria-busy="true"
            aria-label={t.loadingAriaLabel}
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className={styles.skeletonCard} aria-hidden="true">
                <div className={styles.skeletonThumb} />
                <div className={styles.skeletonLineLg} />
                <div className={styles.skeletonLineSm} />
                <div className={styles.skeletonFooter}>
                  <div className={styles.skeletonBtn} />
                  <div className={styles.skeletonBtn} />
                </div>
              </div>
            ))}
          </div>
        ) : filteredFiles.length === 0 ? (
          <div className={styles.emptyState}>
            <Noti
              expression={files.length === 0 ? "tidur" : "bingung"}
              size={108}
              className={styles.emptyNoti}
            />
            <h2 className={styles.emptyTitle}>
              {files.length === 0 ? t.emptyTitle : t.noResultTitle}
            </h2>
            <p className={styles.emptyText}>
              {files.length === 0 ? t.emptyText : t.noResultText}
            </p>
            {files.length === 0 && (
              <Button
                variant="primary"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                <i className="ri-upload-cloud-2-line" aria-hidden="true" />
                <span>{uploading ? t.dropUploadingCta : t.emptyCta}</span>
              </Button>
            )}
          </div>
        ) : (
          <div className={styles.sectionsWrap}>
            {pinnedFiles.length > 0 && (
              <section
                className={styles.fileSection}
                aria-labelledby="cloud-pinned-heading"
              >
                <div className={styles.sectionHeader}>
                  <h2 id="cloud-pinned-heading" className={styles.sectionTitle}>
                    <i className="ri-pushpin-fill" aria-hidden="true" />
                    <span>{t.pinnedSectionTitle}</span>
                    <span className={styles.sectionCount}>
                      {pinnedFiles.length}
                    </span>
                  </h2>
                </div>
                <div className={styles.cardGrid} role="list">
                  {pinnedFiles.map((file) => renderFileCard(file))}
                </div>
              </section>
            )}

            {regularFiles.length > 0 && (
              <section
                className={styles.fileSection}
                aria-labelledby="cloud-all-heading"
              >
                {pinnedFiles.length > 0 && (
                  <div className={styles.sectionHeader}>
                    <h2 id="cloud-all-heading" className={styles.sectionTitle}>
                      <i className="ri-folder-3-line" aria-hidden="true" />
                      <span>{t.allFilesSectionTitle}</span>
                      <span className={styles.sectionCount}>
                        {regularFiles.length}
                      </span>
                    </h2>
                  </div>
                )}
                <div className={styles.cardGrid} role="list">
                  {regularFiles.map((file) => renderFileCard(file))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Modal Pratinjau File */}
        {previewTarget && (
          <div className={styles.modalBackdrop} onClick={handleClosePreview}>
            <div
              className={styles.previewModalDialog}
              role="dialog"
              aria-modal="true"
              aria-labelledby="cloud-preview-title"
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.previewModalHeader}>
                <div className={styles.previewHeaderMeta}>
                  <span
                    className={`${styles.modalTypeTag} ${getFileToneClass(
                      previewTarget,
                      styles
                    )}`}
                  >
                    {getFileBadgeLabel(previewTarget)}
                  </span>
                  <h3
                    id="cloud-preview-title"
                    className={styles.previewModalTitle}
                    title={previewTarget.title}
                  >
                    {previewTarget.title}
                  </h3>
                </div>
                <button
                  ref={previewCloseBtnRef}
                  type="button"
                  className={styles.iconActionBtn}
                  onClick={handleClosePreview}
                  aria-label={t.previewCloseAria}
                  title={t.close}
                >
                  <i className="ri-close-line" aria-hidden="true" />
                </button>
              </div>

              <div className={styles.previewModalBody}>
                {!previewUrl ? (
                  <p className={styles.previewFallback}>{t.previewNoUrl}</p>
                ) : previewError ? (
                  <div className={styles.previewFallback}>
                    <p className={styles.previewFallbackText}>
                      {t.previewLoadError}
                    </p>
                    <button
                      type="button"
                      className={`${styles.actionBtn} ${styles.downloadBtn}`}
                      onClick={() => handleDownload(previewTarget)}
                    >
                      {t.downloadFile}
                    </button>
                  </div>
                ) : isImageFile(previewTarget) ? (
                  <img
                    src={previewUrl}
                    alt={previewTarget.title}
                    className={styles.previewImage}
                    onError={() => setPreviewError(true)}
                  />
                ) : isPreviewPdf ? (
                  <iframe
                    src={previewUrl}
                    title={previewTarget.title}
                    className={styles.previewFrame}
                  />
                ) : isVideoFile(previewTarget) ? (
                  <video
                    src={previewUrl}
                    controls
                    className={styles.previewMedia}
                    onError={() => setPreviewError(true)}
                  />
                ) : isAudioFile(previewTarget) ? (
                  <audio
                    src={previewUrl}
                    controls
                    className={styles.previewAudio}
                    onError={() => setPreviewError(true)}
                  />
                ) : (
                  <div className={styles.previewFallback}>
                    <p className={styles.previewFallbackText}>
                      {t.previewUnsupportedPrefix}{" "}
                      <strong>{getFileBadgeLabel(previewTarget)}</strong>.
                    </p>
                    <button
                      type="button"
                      className={`${styles.actionBtn} ${styles.downloadBtn}`}
                      onClick={() => handleDownload(previewTarget)}
                    >
                      {t.downloadFile}
                    </button>
                  </div>
                )}
              </div>

              <div className={styles.previewModalFooter}>
                <span className={styles.summaryText}>
                  {previewTarget.size_bytes > 0
                    ? formatTotalSizeId(previewTarget.size_bytes, locale)
                    : previewTarget.size_label || "0 MB"}
                  {previewTarget.created_at
                    ? ` · ${formatUploadedTime(previewTarget.created_at, t, lang)}`
                    : ""}
                </span>
                <div className={styles.modalActions}>
                  {previewUrl && (
                    <button
                      type="button"
                      className={`${styles.actionBtn} ${styles.downloadBtn}`}
                      onClick={() => handleDownload(previewTarget)}
                    >
                      {t.download}
                    </button>
                  )}
                  <button
                    type="button"
                    className={styles.modalCancelBtn}
                    onClick={handleClosePreview}
                  >
                    {t.close}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal Ubah Nama File */}
        {editTarget && (
          <div className={styles.modalBackdrop} onClick={handleCloseEditModal}>
            <div
              className={styles.modalDialog}
              role="dialog"
              aria-modal="true"
              aria-labelledby="rename-dialog-title"
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.modalHeader}>
                <h3 id="rename-dialog-title" className={styles.modalTitle}>
                  {t.renameModalTitle}
                </h3>
                <div className={styles.modalMeta}>
                  <span
                    className={`${styles.modalTypeTag} ${getFileToneClass(
                      editTarget,
                      styles
                    )}`}
                  >
                    {getFileBadgeLabel(editTarget)}
                  </span>
                  <span className={styles.modalCurrentName} title={editTarget.title}>
                    {editTarget.title}
                  </span>
                </div>
              </div>

              <form onSubmit={handleSaveEdit}>
                <label htmlFor="rename-file-input" className={styles.modalLabel}>
                  {t.renameInputLabel}
                </label>
                <input
                  id="rename-file-input"
                  ref={editInputRef}
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder={t.renameInputPlaceholder}
                  className={styles.modalInput}
                  disabled={savingEdit}
                />

                <div className={styles.modalActions}>
                  <button
                    type="button"
                    className={styles.modalCancelBtn}
                    onClick={handleCloseEditModal}
                    disabled={savingEdit}
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="submit"
                    className={styles.modalSaveBtn}
                    disabled={savingEdit || !editTitle.trim()}
                  >
                    {savingEdit ? t.saving : t.save}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <ConfirmDialog
          open={deleteTarget !== null}
          title={deleteTarget?.title || t.confirmDeleteTitle}
          message={deleteTarget?.message || t.confirmDeleteMessage}
          loading={deleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
        />
      </div>
    </div>
  );
};

export default Cloud;
