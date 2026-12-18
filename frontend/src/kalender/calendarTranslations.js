export const CALENDAR_TRANSLATIONS = {
  id: {
    badge: "Jadwal Belajar",
    title: "Kalender",
    subtitle: "Atur jadwal kuliah, deadline tugas, dan alarm biar gak ada yang kelewat.",
    prev: "Sebelumnya",
    next: "Berikutnya",
    daysShort: ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"],
    addTaskTitle: "Tambah Tugas",
    editTaskTitle: "Edit Tugas",
    taskNameLabel: "Nama Tugas / Alarm",
    taskNamePlaceholder: "cth: Kuis Kalkulus",
    timeLabel: "Waktu",
    priorityLabel: "Prioritas",
    priorityHigh: "Tinggi",
    priorityMedium: "Sedang",
    priorityLow: "Rendah",
    noteLabel: "Catatan Tambahan",
    notePlaceholder: "Deskripsi tugas...",
    saveBtn: "Simpan Jadwal",
    updateBtn: "Perbarui Jadwal",
    cancelBtn: "Batal",
    emptyRightPrefix: "Pilih tanggal di kalender untuk",
    emptyRightStrong: "mulai mengatur tugas",
    summaryTitle: "Daftar Alarm & Tugas Terjadwal",
    summaryEmpty: "Belum ada jadwal yang diset. Santai dulu atau tambah tugas baru!",
    editAria: "Edit tugas",
    deleteAria: "Hapus tugas",
    deleteDialogTitle: "Hapus Jadwal",
    deleteDialogMessage: "Apakah Anda yakin ingin menghapus jadwal ini?",
  },
  en: {
    badge: "Study Schedule",
    title: "Calendar",
    subtitle: "Track lectures, assignment deadlines, and alarms so nothing slips past you.",
    prev: "Prev",
    next: "Next",
    daysShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    addTaskTitle: "Add Task",
    editTaskTitle: "Edit Task",
    taskNameLabel: "Task / Alarm Name",
    taskNamePlaceholder: "e.g. Calculus Quiz",
    timeLabel: "Time",
    priorityLabel: "Priority",
    priorityHigh: "High",
    priorityMedium: "Medium",
    priorityLow: "Low",
    noteLabel: "Additional Note",
    notePlaceholder: "Task description...",
    saveBtn: "Save Schedule",
    updateBtn: "Update Schedule",
    cancelBtn: "Cancel",
    emptyRightPrefix: "Pick a date on the calendar to",
    emptyRightStrong: "start organizing tasks",
    summaryTitle: "Scheduled Alarms & Tasks",
    summaryEmpty: "No schedules set yet. Take a breather or add your first task!",
    editAria: "Edit task",
    deleteAria: "Delete task",
    deleteDialogTitle: "Delete Schedule",
    deleteDialogMessage: "Are you sure you want to delete this schedule?",
  },
};

const ID_MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

/**
 * Format stored Indonesian date strings (e.g. "19 Desember 2026") for display
 * without modifying the value stored/sent to the backend.
 */
export const formatCalendarDisplayDate = (rawDate, lang) => {
  if (!rawDate || lang !== "en") return rawDate;
  const parts = String(rawDate).trim().split(/\s+/);
  if (parts.length !== 3) return rawDate;
  const [day, monthName, year] = parts;
  const monthIndex = ID_MONTHS.findIndex(
    (m) => m.toLowerCase() === monthName.toLowerCase()
  );
  if (monthIndex === -1) return rawDate;
  const dateObj = new Date(Number(year), monthIndex, Number(day));
  if (Number.isNaN(dateObj.getTime())) return rawDate;
  return dateObj.toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};
