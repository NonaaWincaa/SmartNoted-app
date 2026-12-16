import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import { useToast } from "../components/Toast";
import AdminConfirmDialog from "./AdminConfirmDialog";
import styles from "./AdminDashboard.module.css";
import {
  adminApi,
  extractErrorMessage,
  formatNumberId,
  formatRelativeTime,
  formatStorageBytes,
  getInitials,
  getStoredCurrentUser,
} from "./adminApi";

const FILTERS = [
  { key: "all", label: "Semua" },
  { key: "admin", label: "Admin" },
  { key: "cloud_near_full", label: "Cloud hampir penuh" },
  { key: "not_started", label: "Belum memulai" },
];

function UsersTab({ filter, search, onFilterChange, onSearchChange, onMutated }) {
  const toast = useToast();
  const currentUser = getStoredCurrentUser();

  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [adminCount, setAdminCount] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingRoleId, setUpdatingRoleId] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (search !== debouncedSearch) {
        setLoading(true);
        setError("");
        setDebouncedSearch(search);
        setPage(1);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [search, debouncedSearch]);

  useEffect(() => {
    let cancelled = false;

    adminApi
      .getUsers({
        search: debouncedSearch || undefined,
        filter,
        page,
        per_page: 10,
      })
      .then((response) => {
        if (!cancelled) {
          const payload = response.data?.data || {};
          setItems(payload.items || []);
          setMeta(payload.meta || { current_page: 1, last_page: 1, total: 0 });
          setAdminCount(Number(payload.summary?.admin_count ?? 1));
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(extractErrorMessage(err, "Gagal memuat daftar pengguna."));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, filter, page, refreshKey]);

  const handleFilterClick = (nextFilter) => {
    if (nextFilter === filter) return;
    setLoading(true);
    setError("");
    setPage(1);
    onFilterChange(nextFilter);
  };

  const handlePageChange = (nextPage) => {
    setLoading(true);
    setError("");
    setPage(nextPage);
  };

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setRefreshKey((k) => k + 1);
  };

  const handleRoleChange = async (user, nextRole) => {
    if (nextRole === user.role) return;
    setUpdatingRoleId(user.id);
    try {
      await adminApi.updateUserRole(user.id, nextRole);
      toast.success(`Peran ${user.name} diperbarui menjadi ${nextRole}.`);
      setLoading(true);
      setRefreshKey((k) => k + 1);
      onMutated?.();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Gagal memperbarui peran pengguna."));
    } finally {
      setUpdatingRoleId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    setDeleting(true);
    try {
      await adminApi.deleteUser(userToDelete.id);
      toast.success(`Pengguna ${userToDelete.name} berhasil dihapus.`);
      const nextPage = items.length === 1 && page > 1 ? page - 1 : page;
      setUserToDelete(null);
      setLoading(true);
      if (nextPage !== page) {
        setPage(nextPage);
      } else {
        setRefreshKey((k) => k + 1);
      }
      onMutated?.();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Gagal menghapus pengguna."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className={styles.card} aria-label="Kelola Pengguna">
      <div className={styles.toolbar}>
        <div className={styles.filterGroup} role="group" aria-label="Filter pengguna">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              className={`${styles.filterChip} ${filter === f.key ? styles.filterChipActive : ""}`}
              onClick={() => handleFilterClick(f.key)}
              aria-pressed={filter === f.key}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="admin-users-search" className={styles.srOnly}>
            Cari nama atau email pengguna
          </label>
          <input
            id="admin-users-search"
            type="search"
            className={styles.inputControl}
            placeholder="Cari nama atau email..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>

      {loading && <LoadingSpinner text="Memuat daftar pengguna..." />}

      {!loading && error && (
        <div className={styles.errorBox} role="alert">
          <span>{error}</span>
          <button type="button" className={styles.btnOutline} onClick={handleRetry}>
            Coba lagi
          </button>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <EmptyState
          title="Tidak ada pengguna yang cocok"
          description="Ubah kata kunci pencarian atau pilih filter lain."
          actionLabel={filter !== "all" || search ? "Reset filter" : undefined}
          onAction={
            filter !== "all" || search
              ? () => {
                  setLoading(true);
                  setError("");
                  onFilterChange("all");
                  onSearchChange("");
                  setDebouncedSearch("");
                  setPage(1);
                }
              : undefined
          }
        />
      )}

      {!loading && !error && items.length > 0 && (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Pengguna</th>
                  <th>Peran</th>
                  <th>Terakhir aktif</th>
                  <th>Pemakaian Cloud</th>
                  <th>Tindakan</th>
                </tr>
              </thead>
              <tbody>
                {items.map((user) => {
                  const isSelf = currentUser && Number(currentUser.id) === Number(user.id);
                  const isLastAdmin = user.role === "admin" && adminCount <= 1;
                  const protectReason = isSelf
                    ? "Tidak dapat mengubah atau menghapus akun sendiri"
                    : isLastAdmin
                    ? "Tidak dapat menurunkan atau menghapus admin terakhir"
                    : "";
                  const actionDisabled = Boolean(isSelf || isLastAdmin);
                  const nearFull = Number(user.cloud_used_percent) >= 90;

                  return (
                    <tr key={user.id}>
                      <td data-label="Pengguna">
                        <div className={styles.identityCell}>
                          <span className={styles.avatar} aria-hidden="true">
                            {getInitials(user.name)}
                          </span>
                          <div style={{ minWidth: 0 }}>
                            <div className={styles.userName}>
                              {user.name} {isSelf ? "(Anda)" : ""}
                            </div>
                            <div className={styles.userEmail}>{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td data-label="Peran">
                        <span
                          className={`${styles.pill} ${
                            user.role === "admin" ? styles.pillInfo : styles.pillMuted
                          }`}
                        >
                          {user.role === "admin" ? "Admin" : "User"}
                        </span>
                      </td>
                      <td data-label="Terakhir aktif">
                        {formatRelativeTime(user.last_active_at)}
                      </td>
                      <td data-label="Pemakaian Cloud">
                        <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <span>
                            {formatStorageBytes(user.cloud_used_bytes)} (
                            {formatNumberId(user.cloud_used_percent, 1)}%)
                          </span>
                          {nearFull && (
                            <span className={`${styles.pill} ${styles.pillWarning}`}>
                              Hampir penuh
                            </span>
                          )}
                        </div>
                      </td>
                      <td data-label="Tindakan">
                        <div className={styles.actionsCell}>
                          <label htmlFor={`role-select-${user.id}`} className={styles.srOnly}>
                            Ubah peran {user.name}
                          </label>
                          <select
                            id={`role-select-${user.id}`}
                            className={styles.selectControl}
                            value={user.role}
                            disabled={actionDisabled || updatingRoleId === user.id}
                            title={protectReason || `Ubah peran ${user.name}`}
                            onChange={(e) => handleRoleChange(user, e.target.value)}
                          >
                            <option value="user">user</option>
                            <option value="admin">admin</option>
                          </select>

                          <button
                            type="button"
                            className={styles.btnDangerOutline}
                            disabled={actionDisabled}
                            title={protectReason || `Hapus pengguna ${user.name}`}
                            onClick={() => setUserToDelete(user)}
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className={styles.pagination}>
            <span className={styles.paginationInfo}>
              Menampilkan halaman {meta.current_page} dari {meta.last_page} ({formatNumberId(meta.total)} pengguna)
            </span>
            <div className={styles.paginationButtons}>
              <button
                type="button"
                className={styles.btnOutline}
                disabled={meta.current_page <= 1}
                onClick={() => handlePageChange(Math.max(1, page - 1))}
              >
                Sebelumnya
              </button>
              <button
                type="button"
                className={styles.btnOutline}
                disabled={meta.current_page >= meta.last_page}
                onClick={() => handlePageChange(page + 1)}
              >
                Berikutnya
              </button>
            </div>
          </div>
        </>
      )}

      <AdminConfirmDialog
        open={userToDelete !== null}
        userName={userToDelete?.name}
        loading={deleting}
        onCancel={() => setUserToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}

export default UsersTab;
