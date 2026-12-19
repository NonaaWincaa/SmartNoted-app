import api from "../services/api";

export const adminApi = {
  getOverview: () => api.get("/admin/overview"),
  getUsers: (params) => api.get("/admin/users", { params }),
  updateUserRole: (userId, role) => api.put(`/admin/users/${userId}/role`, { role }),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`),
  getContent: (module, page = 1, perPage = 10, search = "") =>
    api.get(`/admin/content/${module}`, {
      params: { page, per_page: perPage, search: search || undefined },
    }),
  getLogs: (page = 1, perPage = 10) =>
    api.get("/admin/logs", { params: { page, per_page: perPage } }),
  getAnnouncements: (page = 1, perPage = 10) =>
    api.get("/admin/announcements", { params: { page, per_page: perPage } }),
  sendAnnouncement: (payload) => api.post("/admin/announcements", payload),
  revokeAnnouncement: (id) => api.patch(`/admin/announcements/${id}/revoke`),
};

export function getStoredCurrentUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getInitials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatNumberId(value, decimals = 0, lang = "id") {
  const locale = lang === "en" ? "en-US" : "id-ID";
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Number(value || 0));
}

export function formatStorageBytes(bytes, lang = "id") {
  const num = Number(bytes || 0);
  if (num <= 0) return "0 MB";
  const gb = 1024 * 1024 * 1024;
  if (num >= gb * 0.1) {
    return `${formatNumberId(num / gb, 1, lang)} GB`;
  }
  const mb = 1024 * 1024;
  if (num >= mb) {
    return `${formatNumberId(num / mb, 1, lang)} MB`;
  }
  const kb = 1024;
  if (num >= kb) {
    return `${formatNumberId(num / kb, 0, lang)} KB`;
  }
  return `${num} B`;
}

export function isRecentlyActive(isoString) {
  if (!isoString) return false;
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return false;
  return Date.now() - date.getTime() < 60000;
}

export function formatRelativeTime(isoString, lang = "id") {
  const isEn = lang === "en";
  const locale = isEn ? "en-US" : "id-ID";
  if (!isoString) return isEn ? "Never" : "Belum pernah";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "-";

  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  if (diffMinutes < 1) return isEn ? "Just now" : "Baru saja";
  if (diffMinutes < 60) return isEn ? `${diffMinutes}m ago` : `${diffMinutes} mnt`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return isEn ? `${diffHours}h ago` : `${diffHours} jam`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return isEn ? "Yesterday" : "Kemarin";
  if (diffDays < 30) return isEn ? `${diffDays}d ago` : `${diffDays} hari`;

  return date.toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTimeId(isoString, lang = "id") {
  if (!isoString) return "-";
  const locale = lang === "en" ? "en-US" : "id-ID";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function extractErrorMessage(err, fallback = "Terjadi kesalahan saat memuat data.") {
  return err?.response?.data?.message || fallback;
}
