import { useCallback, useEffect, useMemo, useState } from "react";

const getCurrentUserId = () => {
  try {
    const raw = localStorage.getItem("user");
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed?.id != null) return String(parsed.id);
  } catch {
    // Abaikan error parsing/akses localStorage
  }
  return "guest";
};

const buildStorageKey = (userId) => `sn:cloud:pins:${userId}`;

const readPins = (storageKey) => {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.map((id) => String(id)))];
  } catch {
    return [];
  }
};

const writePins = (storageKey, ids) => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(ids));
  } catch {
    // Abaikan jika quota penuh atau storage diblokir browser
  }
};

/**
 * Hook sementara (Fase A) untuk menyimpan daftar file Cloud yang disematkan
 * di localStorage per user (`sn:cloud:pins:<userId>`).
 * Mudah diganti ke API backend saat Fase B7 nanti.
 */
const useCloudPins = (files, loading) => {
  const [userId] = useState(getCurrentUserId);
  const storageKey = useMemo(() => buildStorageKey(userId), [userId]);
  const [pinnedIds, setPinnedIds] = useState(() => readPins(storageKey));

  const effectivePinnedIds = useMemo(() => {
    if (loading || !Array.isArray(files)) return pinnedIds;
    const validIds = new Set(files.map((item) => String(item.id)));
    return pinnedIds.filter((id) => validIds.has(String(id)));
  }, [files, loading, pinnedIds]);

  // Bersihkan ID file yang sudah tidak ada di localStorage setelah data selesai dimuat
  useEffect(() => {
    if (loading || !Array.isArray(files)) return;
    if (effectivePinnedIds.length !== pinnedIds.length) {
      writePins(storageKey, effectivePinnedIds);
    }
  }, [files, loading, storageKey, effectivePinnedIds, pinnedIds.length]);

  const pinnedSet = useMemo(
    () => new Set(effectivePinnedIds),
    [effectivePinnedIds]
  );

  const isPinned = useCallback(
    (fileId) => pinnedSet.has(String(fileId)),
    [pinnedSet]
  );

  const togglePin = useCallback(
    (fileId) => {
      const key = String(fileId);
      const exists = effectivePinnedIds.includes(key);
      const next = exists
        ? effectivePinnedIds.filter((id) => id !== key)
        : [key, ...effectivePinnedIds];
      setPinnedIds(next);
      writePins(storageKey, next);
      return !exists;
    },
    [effectivePinnedIds, storageKey]
  );

  return { pinnedIds: effectivePinnedIds, isPinned, togglePin };
};

export default useCloudPins;
