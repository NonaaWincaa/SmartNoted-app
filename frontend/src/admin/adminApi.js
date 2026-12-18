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

export function formatNumberId(value, decimals = 0) {
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Number(value || 0));
}

export function formatStorageBytes(bytes) {
  const num = Number(bytes || 0);
  if (num <= 0) return "0 MB";
  const gb = 1024 * 1024 * 1024;
  if (num >= gb * 0.1) {
    return `${formatNumberId(num / gb, 1)} GB`;
  }
  const mb = 1024 * 1024;
  if (num >= mb) {
    return `${formatNumberId(num / mb, 1)} MB`;
  }
  const kb = 1024;
  if (num >= kb) {
    return `${formatNumberId(num / kb, 0)} KB`;
  }
  return `${num} B`;
}

export function formatRelativeTime(isoString) {
  if (!isoString) return "Belum pernah";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "-";

  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  if (diffMinutes < 1) return "Baru saja";
  if (diffMinutes < 60) return `${diffMinutes} mnt`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} jam`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "Kemarin";
  if (diffDays < 30) return `${diffDays} hari`;

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTimeId(isoString) {
  if (!isoString) return "-";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("id-ID", {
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
