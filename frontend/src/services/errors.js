export const getErrorMessage = (err, fallback = "Terjadi kesalahan.") =>
  err?.response?.data?.message || err?.message || fallback;

export const getFieldErrors = (err) => {
  const raw = err?.response?.data?.errors;
  if (!raw || typeof raw !== "object") return {};
  const mapped = {};
  for (const [key, val] of Object.entries(raw)) {
    mapped[key] = Array.isArray(val) ? val[0] : String(val);
  }
  return mapped;
};