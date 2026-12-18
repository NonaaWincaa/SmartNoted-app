import React, { useState, useEffect } from "react";
import styles from "./Calendar.module.css";
import api from "../services/api";
import useLang from "../hooks/useLang";
import { CALENDAR_TRANSLATIONS, formatCalendarDisplayDate } from "./calendarTranslations";
import ConfirmDialog from "../components/ConfirmDialog";
import Button from "../components/Button";
import Card from "../components/Card";
import Noti from "../components/Noti";

const Calendar = () => {
  const lang = useLang();
  const t = CALENDAR_TRANSLATIONS[lang] || CALENDAR_TRANSLATIONS.id;
  const [currentDate, setCurrentDate] = useState(new Date());
  const [allTasks, setAllTasks] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    api.get("/kalender")
      .then((res) => setAllTasks(res.data.data || []))
      .catch(() => {});
  }, []);

  const daysOfWeek = t.daysShort;
  
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const startDay = firstDayOfMonth.getDay();
  const endDate = lastDayOfMonth.getDate();
  // Keep storage key in id-ID so backend task dates match consistently regardless of UI language
  const monthYearStr = currentDate.toLocaleString("id-ID", { month: "long", year: "numeric" });
  const monthYearDisplay = currentDate.toLocaleString(lang === "en" ? "en-US" : "id-ID", {
    month: "long",
    year: "numeric",
  });

  const renderCalendarDays = () => {
    let days = [];
    daysOfWeek.forEach(day => days.push(<div key={`h-${day}`} className={styles.dayHeader}>{day}</div>));
    for (let i = 0; i < startDay; i++) days.push(<div key={`b-${i}`} className={`${styles.cell} ${styles.emptyCell}`}></div>);
    
    for (let d = 1; d <= endDate; d++) {
      const fullDate = `${d} ${monthYearStr}`;
      const dayTasks = allTasks.filter(t => t.date === fullDate);
      const hasTask = dayTasks.length > 0;
      const isSelected = selectedDate === fullDate;
      
      const today = new Date();
      const isToday = 
        d === today.getDate() && 
        currentDate.getMonth() === today.getMonth() && 
        currentDate.getFullYear() === today.getFullYear();

      days.push(
        <div 
          key={d} 
          className={`${styles.cell} ${isSelected ? styles.selectedCell : ""} ${isToday ? styles.todayCell : ""}`} 
          onClick={() => { setSelectedDate(fullDate); setEditingTask(null); }}
        >
          <span className={styles.dayNum}>{d}</span>
          {hasTask && (
            <div className={styles.indicators}>
              {dayTasks.map(t => {
                const priorityClass = t.priority === "high" || t.priority === "Tinggi" ? styles.dotHigh : (t.priority === "medium" || t.priority === "Sedang" ? styles.dotMedium : styles.dotLow);
                return <span key={t.id} className={`${styles.dot} ${priorityClass}`} title={t.title} />;
              })}
            </div>
          )}
        </div>
      );
    }
    return days;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const taskData = {
      date: selectedDate,
      title: formData.get("title"),
      time: formData.get("time"),
      priority: formData.get("priority"),
      note: formData.get("note")
    };

    try {
      if (editingTask) {
        const res = await api.put(`/kalender/${editingTask.id}`, taskData);
        setAllTasks(allTasks.map(t => t.id === editingTask.id ? res.data.data : t));
        setEditingTask(null);
      } else {
        const res = await api.post("/kalender", taskData);
        setAllTasks([res.data.data, ...allTasks]);
      }
      e.target.reset();
      setSelectedDate(null);
    } catch (err) {
      console.error("Gagal menyimpan jadwal:", err);
    }
  };

  const startEdit = (task) => {
    setSelectedDate(task.date);
    setEditingTask(task);
    setTimeout(() => {
      const form = document.getElementById("taskForm");
      if (form) {
        form.title.value = task.title;
        form.time.value = task.time;
        form.priority.value = task.priority;
        form.note.value = task.note;
      }
    }, 0);
  };

  const deleteTask = async () => {
    if (!taskToDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/kalender/${taskToDelete}`);
      setAllTasks((prev) => prev.filter((t) => t.id !== taskToDelete));
      setTaskToDelete(null);
    } catch (err) {
      console.error("Gagal menghapus jadwal:", err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className={styles.calendarPage}>
      <header className={styles.headerBand}>
        <div className={styles.headerText}>
          <span className={styles.headerBadge}>
            <i className="ri-calendar-check-line" aria-hidden="true" />
            <span>{t.badge}</span>
          </span>
          <h1 className={styles.pageTitle}>{t.title}</h1>
          <p className={styles.pageSubtitle}>{t.subtitle}</p>
        </div>
        <Noti size={76} expression="semangat" className={styles.headerNoti} />
      </header>

      <div className={styles.layout}>
        <div className={styles.leftPane}>
          <div className={styles.navContainer}>
            <Button variant="secondary" size="sm" onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))}>
              <i className="ri-arrow-left-s-line" aria-hidden="true"></i> {t.prev}
            </Button>
            <h2 className={styles.navTitle}>{monthYearDisplay}</h2>
            <Button variant="secondary" size="sm" onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))}>
              {t.next} <i className="ri-arrow-right-s-line" aria-hidden="true"></i>
            </Button>
          </div>
          <div className={styles.grid}>
            {renderCalendarDays()}
          </div>
        </div>

        <div className={styles.rightPane}>
          {selectedDate ? (
            <div className={styles.formContainer}>
              <div className={styles.formHeader}>
                <h2>{editingTask ? t.editTaskTitle : t.addTaskTitle}</h2>
                <span className={styles.dateBadge}>{formatCalendarDisplayDate(selectedDate, lang)}</span>
              </div>
              <form id="taskForm" onSubmit={handleSave}>
                <div className={styles.formGroup}>
                  <label>{t.taskNameLabel}</label>
                  <input name="title" type="text" placeholder={t.taskNamePlaceholder} required />
                </div>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label>{t.timeLabel}</label>
                    <input name="time" type="time" required />
                  </div>
                  <div className={styles.formGroup}>
                    <label>{t.priorityLabel}</label>
                    <select name="priority">
                      <option value="high">{t.priorityHigh}</option>
                      <option value="medium">{t.priorityMedium}</option>
                      <option value="low">{t.priorityLow}</option>
                    </select>
                  </div>
                </div>
                <div className={styles.formGroup}>
                  <label>{t.noteLabel}</label>
                  <textarea name="note" rows="4" placeholder={t.notePlaceholder}></textarea>
                </div>
                <Button type="submit" variant="primary" style={{ width: "100%", marginBottom: "12px" }}>
                  {editingTask ? t.updateBtn : t.saveBtn}
                </Button>
                <Button type="button" variant="secondary" style={{ width: "100%" }} onClick={() => { setSelectedDate(null); setEditingTask(null); }}>
                  {t.cancelBtn}
                </Button>
              </form>
            </div>
          ) : (
            <div className={styles.placeholder}>
              <Noti size={88} expression="semangat" className={styles.placeholderNoti} />
              <p>{t.emptyRightPrefix} <br /><strong>{t.emptyRightStrong}</strong>.</p>
            </div>
          )}
        </div>
      </div>

      <div className={styles.summarySection}>
        <div className={styles.summaryHeader}>
          <i className="ri-alarm-line" style={{ color: "var(--sun-400)", fontSize: "24px" }} aria-hidden="true"></i>
          <h3>{t.summaryTitle}</h3>
        </div>
        <div className={styles.taskGrid}>
          {allTasks.length === 0 ? (
            <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "32px 16px", color: "var(--muted)" }}>
              <Noti size={108} expression="tidur" />
              <p>{t.summaryEmpty}</p>
            </div>
          ) : (
            allTasks.sort((a,b) => a.time.localeCompare(b.time)).map(task => {
              const priorityClass = task.priority === "high" || task.priority === "Tinggi" ? styles.priorityHigh : (task.priority === "medium" || task.priority === "Sedang" ? styles.priorityMedium : styles.priorityLow);
              return (
                <div key={task.id} className={`${styles.taskCard} ${priorityClass}`}>
                  <div className={styles.taskCardTop}>
                    <div>
                      <h4>{task.title}</h4>
                      <span className={styles.taskTime}><i className="ri-alarm-line" aria-hidden="true"></i> {task.time}</span>
                    </div>
                    <div className={styles.taskActions}>
                      <button type="button" onClick={() => startEdit(task)} className={styles.iconBtn} title={t.editAria} aria-label={t.editAria}><i className="ri-edit-line" style={{color: "var(--blue-600)"}} aria-hidden="true"></i></button>
                      <button type="button" onClick={() => setTaskToDelete(task.id)} className={styles.iconBtn} title={t.deleteAria} aria-label={t.deleteAria}><i className="ri-delete-bin-line" style={{color: "var(--coral-500)"}} aria-hidden="true"></i></button>
                    </div>
                  </div>
                  {task.note && <p className={styles.taskNote}>{task.note}</p>}
                  <span className={styles.taskDate}><i className="ri-calendar-line" aria-hidden="true"></i> {formatCalendarDisplayDate(task.date, lang)}</span>
                </div>
              );
            })
          )}
        </div>
      </div>

      <ConfirmDialog
        open={taskToDelete !== null}
        title={t.deleteDialogTitle}
        message={t.deleteDialogMessage}
        loading={deleting}
        onCancel={() => setTaskToDelete(null)}
        onConfirm={deleteTask}
      />
    </div>
  );
};

export default Calendar;
