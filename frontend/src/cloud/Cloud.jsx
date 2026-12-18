import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./Cloud.module.css";
import api from "../services/api";
import ConfirmDialog from "../components/ConfirmDialog";
import { useToast } from "../components/Toast";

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

const getFileToneClass = (file, stylesObj) => {
  if (isSpreadsheetFile(file)) return stylesObj.toneSpreadsheet;
  if (isImageFile(file)) return stylesObj.toneImage;
  if (isMediaFile(file)) return stylesObj.toneMedia;
  return stylesObj.toneDocument;
};

const FILE_FILTERS = [
  { key: "ALL", label: "Semua File" },
  { key: "IMAGE", label: "Gambar" },
  { key: "DOCUMENT", label: "Dokumen" },
  { key: "MEDIA", label: "Audio/Video" },
];

const formatTotalSizeId = (bytes) => {
  const num = Number(bytes || 0);
  if (num <= 0) return "0 MB";
  const fmt = (val, decimals) =>
    new Intl.NumberFormat("id-ID", {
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

const formatUploadedTime = (isoString) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";

  const diffMinutes = Math.floor((Date.now() - date.getTime()) / 60000);
  if (diffMinutes < 5) return "Baru saja";
  if (diffMinutes < 60) return `${diffMinutes} mnt lalu`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} jam lalu`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "Kemarin";

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function ThumbIllustration({ file }) {
  if (isSpreadsheetFile(file)) {
    return (
      <svg
        width="56"
        height="56"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="10"
          y="12"
          width="44"
          height="40"
          rx="6"
          fill="#FFFFFF"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <path
          d="M10 18C10 14.6863 12.6863 12 16 12H48C51.3137 12 54 14.6863 54 18V24H10V18Z"
          fill="currentColor"
        />
        <line x1="10" y1="33" x2="54" y2="33" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.8" />
        <line x1="10" y1="42" x2="54" y2="42" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.8" />
        <line x1="26" y1="24" x2="26" y2="52" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.8" />
        <line x1="40" y1="24" x2="40" y2="52" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.8" />
      </svg>
    );
  }

  if (isImageFile(file)) {
    return (
      <svg
        width="56"
        height="56"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="10"
          y="14"
          width="44"
          height="36"
          rx="6"
          fill="#FFFFFF"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <circle cx="23" cy="26" r="4" fill="currentColor" />
        <path
          d="M14 44L27 31L36 40L42 34L50 44H14Z"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      width="56"
      height="56"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M16 10H38L48 20V52C48 53.6569 46.6569 55 45 55H19C17.3431 55 16 53.6569 16 52V10Z"
        fill="#FFFFFF"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M38 10V20H48"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <line x1="23" y1="29" x2="41" y2="29" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="23" y1="36" x2="41" y2="36" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="23" y1="43" x2="34" y2="43" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

const Cloud = () => {
  const toast = useToast();
  const [files, setFiles] = useState([]);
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

  const fileInputRef = useRef(null);
  const editInputRef = useRef(null);
  const previewCloseBtnRef = useRef(null);
  const previousFocusRef = useRef(null);
  const previewPreviousFocusRef = useRef(null);
  const savingEditRef = useRef(false);

  const fetchFiles = () => {
    api
      .get("/cloud")
      .then((res) => {
        setFiles(res.data.data || []);
        setErrorMsg("");
      })
      .catch(() => {
        setErrorMsg("Gagal memuat daftar file Cloud.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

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
      setFiles((prev) => [res.data.data, ...prev]);
      toast.success(`"${file.name}" berhasil diunggah.`);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Gagal mengunggah file. Pastikan Anda sudah login.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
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
      toast.success("Nama file berhasil diperbarui.");
      setEditTarget(null);
    } catch (err) {
      const msg = err.response?.data?.message || "Gagal memperbarui nama file.";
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
      toast.success("File berhasil dihapus.");
      setDeleteTarget(null);
    } catch (err) {
      const msg = err.response?.data?.message || "Gagal menghapus file.";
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

  const summaryBytes = useMemo(
    () =>
      filteredFiles.reduce(
        (acc, item) => acc + Number(item?.size_bytes || 0),
        0
      ),
    [filteredFiles]
  );

  const previewUrl = previewTarget ? resolveFileUrl(previewTarget) : "";
  const isPreviewPdf = previewTarget ? isPdfFile(previewTarget) : false;

  return (
    <div className={`cloud-page ${styles.cloudPage}`}>
      <div className={styles.container}>
        <header className={styles.headerRow}>
          <svg
            className={styles.headerDecor}
            viewBox="0 0 240 120"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="198" cy="24" r="48" fill="#dce8ff" fillOpacity="0.6" />
            <circle cx="144" cy="96" r="22" fill="#fde7b8" fillOpacity="0.65" />
            <path
              d="M178 74h-1.1a7 7 0 1 0-6.9 8.4h8a4.4 4.4 0 0 0 0-8.4z"
              fill="#e3f5ed"
              stroke="#bfd0ff"
              strokeWidth="1.5"
            />
          </svg>

          <div className={styles.headerText}>
            <span className={styles.headerEyebrow}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
              </svg>
              Penyimpanan Materi
            </span>
            <h1 className={styles.title}>Ruang Cloud</h1>
            <p className={styles.subtitle}>
              Simpan, rapikan, dan buka file belajarmu kapan saja.
            </p>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleUpload}
            className={styles.hiddenInput}
          />
          <button
            type="button"
            className={styles.uploadBtn}
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span>{uploading ? "Mengunggah..." : "Upload File"}</span>
          </button>
        </header>

        <div className={styles.toolbarCard}>
          <div className={styles.toolbar}>
            <div className={styles.searchWrap}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={styles.searchIcon}
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                aria-label="Cari nama file"
                placeholder="Cari nama file..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={styles.searchInput}
              />
            </div>

            {!loading && (
              <p className={styles.summaryLine}>
                {filteredFiles.length} file disimpan &middot;{" "}
                {formatTotalSizeId(summaryBytes)}
              </p>
            )}
          </div>

          <div className={styles.filterChips} role="group" aria-label="Filter tipe file">
            {FILE_FILTERS.map((f) => {
              const active = filterType === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  aria-pressed={active}
                  className={`${styles.filterChip} ${active ? styles.filterChipActive : ""}`}
                  onClick={() => setFilterType(f.key)}
                >
                  {f.label}
                </button>
              );
            })}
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
            aria-label="Memuat file Cloud..."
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
            <div className={styles.emptyIllustration} aria-hidden="true">
              <svg width="56" height="56" viewBox="0 0 64 64" fill="none">
                <path
                  d="M10 20C10 16.6863 12.6863 14 16 14H26L31 20H48C51.3137 20 54 22.6863 54 26V46C54 49.3137 51.3137 52 48 52H16C12.6863 52 10 49.3137 10 46V20Z"
                  fill="#FFFFFF"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M32 42V30M32 30L27 35M32 30L37 35"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h2 className={styles.emptyTitle}>
              {files.length === 0
                ? "Ruang Cloud masih kosong"
                : "File tidak ditemukan"}
            </h2>
            <p className={styles.emptyText}>
              {files.length === 0
                ? "Unggah catatan kuliah, PDF, atau gambar pertamamu agar tersimpan rapi di sini."
                : "Coba ubah kata kunci pencarian atau pilih filter tipe file lainnya."}
            </p>
            {files.length === 0 && (
              <button
                type="button"
                className={styles.uploadBtn}
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? "Mengunggah..." : "+ Upload File"}
              </button>
            )}
          </div>
        ) : (
          <div className={styles.cardGrid} role="list">
            {filteredFiles.map((file) => {
              const badgeLabel = getFileBadgeLabel(file);
              const toneClass = getFileToneClass(file, styles);
              const uploadedText = formatUploadedTime(file.created_at);
              const sizeDisplay =
                file.size_bytes > 0
                  ? formatTotalSizeId(file.size_bytes)
                  : file.size_label || "0 MB";
              const fileUrl = resolveFileUrl(file);
              const serverThumb = resolveThumbnailUrl(file);
              const thumbSrc =
                serverThumb || (isImageFile(file) ? fileUrl : "");
              const showThumbImage = Boolean(thumbSrc) && !brokenThumbs[file.id];

              return (
                <article
                  key={file.id}
                  className={styles.fileCard}
                  role="listitem"
                >
                  <button
                    type="button"
                    className={styles.cardOpenTrigger}
                    onClick={() => handleOpenPreview(file)}
                    aria-label={`Buka ${file.title}`}
                  />

                  <div className={`${styles.thumbArea} ${toneClass}`}>
                    <span className={styles.typePill}>{badgeLabel}</span>
                    {showThumbImage ? (
                      <img
                        src={thumbSrc}
                        alt={file.title}
                        className={styles.thumbImage}
                        loading="lazy"
                        onError={() => markThumbBroken(file.id)}
                      />
                    ) : (
                      <ThumbIllustration file={file} />
                    )}
                  </div>

                  <h2 className={styles.fileTitle} title={file.title}>
                    {file.title}
                  </h2>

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
                        aria-label={`Unduh ${file.title}`}
                        title="Unduh"
                      >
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
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                          <polyline points="7 10 12 15 17 10" />
                          <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                        <span className={styles.btnText}>Unduh</span>
                      </button>
                    </div>

                    <div className={styles.secondaryActions}>
                      <button
                        type="button"
                        className={`${styles.iconActionBtn} ${styles.editBtn}`}
                        onClick={() => handleEdit(file)}
                        title={`Ubah nama ${file.title}`}
                        aria-label="Ubah nama"
                      >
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
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className={`${styles.iconActionBtn} ${styles.deleteBtn}`}
                        onClick={() =>
                          setDeleteTarget({
                            type: "file",
                            id: file.id,
                            title: "Hapus File",
                            message: "Apakah Anda yakin ingin menghapus file ini?",
                          })
                        }
                        title={`Hapus ${file.title}`}
                        aria-label="Hapus"
                      >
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
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                          <path d="M10 11v6" />
                          <path d="M14 11v6" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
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
                  aria-label="Tutup pratinjau"
                  title="Tutup"
                >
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
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              <div className={styles.previewModalBody}>
                {!previewUrl ? (
                  <p className={styles.previewFallback}>
                    Pratinjau tidak tersedia karena file ini belum memiliki lampiran URL.
                  </p>
                ) : previewError ? (
                  <div className={styles.previewFallback}>
                    <p className={styles.previewFallbackText}>
                      Pratinjau gagal dimuat. Pastikan file masih tersedia atau unduh file secara langsung.
                    </p>
                    <button
                      type="button"
                      className={`${styles.actionBtn} ${styles.downloadBtn}`}
                      onClick={() => handleDownload(previewTarget)}
                    >
                      Unduh File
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
                      Pratinjau langsung tidak didukung untuk tipe file{" "}
                      <strong>{getFileBadgeLabel(previewTarget)}</strong>.
                    </p>
                    <button
                      type="button"
                      className={`${styles.actionBtn} ${styles.downloadBtn}`}
                      onClick={() => handleDownload(previewTarget)}
                    >
                      Unduh File
                    </button>
                  </div>
                )}
              </div>

              <div className={styles.previewModalFooter}>
                <span className={styles.summaryText}>
                  {previewTarget.size_bytes > 0
                    ? formatTotalSizeId(previewTarget.size_bytes)
                    : previewTarget.size_label || "0 MB"}
                  {previewTarget.created_at
                    ? ` · ${formatUploadedTime(previewTarget.created_at)}`
                    : ""}
                </span>
                <div className={styles.modalActions}>
                  {previewUrl && (
                    <button
                      type="button"
                      className={`${styles.actionBtn} ${styles.downloadBtn}`}
                      onClick={() => handleDownload(previewTarget)}
                    >
                      Unduh
                    </button>
                  )}
                  <button
                    type="button"
                    className={styles.modalCancelBtn}
                    onClick={handleClosePreview}
                  >
                    Tutup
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
                  Ubah Nama File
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
                  Nama file
                </label>
                <input
                  id="rename-file-input"
                  ref={editInputRef}
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="Masukkan nama file..."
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
                    Batal
                  </button>
                  <button
                    type="submit"
                    className={styles.modalSaveBtn}
                    disabled={savingEdit || !editTitle.trim()}
                  >
                    {savingEdit ? "Menyimpan..." : "Simpan"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <ConfirmDialog
          open={deleteTarget !== null}
          title={deleteTarget?.title || "Konfirmasi Hapus"}
          message={
            deleteTarget?.message || "Apakah Anda yakin ingin menghapus data ini?"
          }
          loading={deleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
        />
      </div>
    </div>
  );
};

export default Cloud;
