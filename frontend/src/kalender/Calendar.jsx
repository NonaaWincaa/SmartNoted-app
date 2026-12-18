import React, { useState, useEffect } from "react";
import "../styles/mainkalender.css";
import api from "../services/api";
import ConfirmDialog from "../components/ConfirmDialog";

const Calendar = () => {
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

  const daysOfWeek = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const startDay = firstDayOfMonth.getDay();
  const endDate = lastDayOfMonth.getDate();
  const monthYearStr = currentDate.toLocaleString("id-ID", { month: "long", year: "numeric" });

  const renderCalendarDays = () => {
    let days = [];
    daysOfWeek.forEach(day => days.push(<div key={`h-${day}`} className="day header-day">{day}</div>));
    for (let i = 0; i < startDay; i++) days.push(<div key={`b-${i}`} className="day empty"></div>);
    for (let d = 1; d <= endDate; d++) {
      const fullDate = `${d} ${monthYearStr}`;
      const hasTask = allTasks.some(t => t.date === fullDate);
      days.push(
        <div 
          key={d} 
          className={`day ${hasTask ? "has-task" : ""} ${selectedDate === fullDate ? "selected" : ""}`} 
          onClick={() => { setSelectedDate(fullDate); setEditingTask(null); }}
          style={selectedDate === fullDate ? {borderColor: "var(--accent-color)", background: "#f1f5ff"} : {}}
        >
          {d}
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
    } catch (err) {
      console.error("Gagal menyimpan jadwal:", err);
    }
  };

  const startEdit = (task) => {
    setSelectedDate(task.date);
    setEditingTask(task);
    // Use setTimeout to ensure the form is rendered if it was hidden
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
    <div className="container">
        <h1 style={{ textAlign: "center", margin: "3rem 0", color: "var(--secondary-ui)", fontWeight: 800 }}>Jadwal Akademik & Tugas</h1>

        <div className="calendar-main-layout">
          <div className="calendar-left-pane">
            <div className="calendar-nav-container" style={{boxShadow: "none", padding: "0 0 1.5rem 0", marginBottom: "1.5rem", borderBottom: "1px solid #f1f5f9"}}>
                <button className="calendar-nav-btn" onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))}>
                  <i className="ri-arrow-left-s-line"></i> Prev
                </button>
                <h2 style={{ color: "var(--secondary-ui)", fontSize: "1.4rem" }}>{monthYearStr}</h2>    
                <button className="calendar-nav-btn" onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))}>
                  Next <i className="ri-arrow-right-s-line"></i>
                </button>
            </div>
            <div className="calendar-container">
              {renderCalendarDays()}
            </div>
          </div>

          <div className={`calendar-right-pane ${selectedDate ? "active" : ""}`}>
            {selectedDate ? (
              <div className="task-form-container">
                <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem"}}>
                  <h2 style={{ fontSize: "1.4rem", color: "var(--secondary-ui)" }}>{editingTask ? "Edit Tugas" : "Tambah Tugas"}</h2>
                  <span style={{background: "var(--accent-color)", color: "white", padding: "4px 12px", borderRadius: "20px", fontSize: "0.85rem"}}>{selectedDate}</span>
                </div>
                <form id="taskForm" onSubmit={handleSave}>
                  <div className="form-group">
                      <label>Nama Tugas / Alarm</label>
                      <input name="title" type="text" placeholder="cth: Kuis Kalkulus" required />      
                  </div>
                  <div style={{ display: "flex", gap: "1rem" }}>
                      <div className="form-group" style={{ flex: 1 }}>
                          <label>Waktu</label>
                          <input name="time" type="time" required />
                      </div>
                      <div className="form-group" style={{ flex: 1 }}>
                          <label>Prioritas</label>
                          <select name="priority" style={{ width: "100%", padding: "0.75rem", borderRadius: "0.75rem", border: "1.5px solid #e2e8f0" }}>
                              <option value="high">Tinggi</option>
                              <option value="medium">Sedang</option>
                              <option value="low">Rendah</option>
                          </select>
                      </div>
                  </div>
                  <div className="form-group">
                      <label>Catatan Tambahan</label>
                      <textarea name="note" rows="4" placeholder="Deskripsi tugas..."></textarea>     
                  </div>
                  <button type="submit" className="btn-primary" style={{ width: "100%", marginTop: "1rem" }}>{editingTask ? "Update Jadwal" : "Simpan Jadwal"}</button>
                  <button type="button" className="btn-secondary" style={{ width: "100%", marginTop: "0.5rem", border: "none" }} onClick={() => { setSelectedDate(null); setEditingTask(null); }}>Batal</button>
                </form>
              </div>
            ) : (
              <div className="form-placeholder">
                <i className="ri-calendar-check-line"></i>
                <p>Pilih tanggal pada kalender untuk <br/><strong>mulai mengatur tugas</strong>.</p>
              </div>
            )}
          </div>
        </div>

        <div className="task-summary-section">
            <div className="task-summary-header">
                <h3 style={{ color: "var(--secondary-ui)" }}><i className="ri-alarm-line" style={{ color: "var(--accent-color)", marginRight: "8px" }}></i> Daftar Alarm & Tugas Terjadwal</h3>
            </div>
            <div className="task-grid">
                {allTasks.length === 0 ? (
                  <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "3rem", color: "var(--text-muted)" }}> 
                      <i className="ri-calendar-todo-line" style={{ fontSize: "3rem", opacity: 0.2, marginBottom: "1rem", display: "block" }}></i>
                      Belum ada jadwal yang diset.
                  </div>
                ) : (
                  allTasks.sort((a,b) => a.time.localeCompare(b.time)).map(task => (
                    <div key={task.id} className="task-card" style={{ borderLeft: `5px solid ${task.priority === "Tinggi" ? "#ef4444" : (task.priority === "Sedang" ? "#f59e0b" : "#3b82f6")}` }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                            <div>
                              <h4>{task.title}</h4>
                              <span className="time-tag"><i className="ri-alarm-line"></i> {task.time}</span>
                            </div>
                            <div style={{display: "flex", gap: "8px"}}>
                              <button onClick={() => startEdit(task)} style={{border: "none", background: "#f1f5f9", padding: "5px", borderRadius: "5px", cursor: "pointer"}} title="Edit"><i className="ri-edit-line" style={{color: "var(--accent-color)"}}></i></button>
                              <button onClick={() => setTaskToDelete(task.id)} style={{border: "none", background: "#fee2e2", padding: "5px", borderRadius: "5px", cursor: "pointer"}} title="Hapus"><i className="ri-delete-bin-line" style={{color: "#ef4444"}}></i></button>
                            </div>
                        </div>
                        <p style={{ fontSize: "0.85rem", color: "var(--text-main)", margin: "0.5rem 0" }}>{task.note}</p>     
                        <span className="date-tag"><i className="ri-calendar-line"></i> {task.date}</span>
                    </div>
                  ))
                )}
            </div>
        </div>

        <ConfirmDialog
          open={taskToDelete !== null}
          title="Hapus Jadwal"
          message="Apakah Anda yakin ingin menghapus jadwal ini?"
          loading={deleting}
          onCancel={() => setTaskToDelete(null)}
          onConfirm={deleteTask}
        />
    </div>
  );
};

export default Calendar;
