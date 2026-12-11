import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../services/api";

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isActive = (path) => (location.pathname === path ? "active" : "");

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  const handleLogout = async () => {
    try {
      await api.post("/logout");
    } catch {
      // Tetap lanjutkan logout di sisi client meskipun token sudah kedaluwarsa
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/");
    }
  };

  return (
    <nav>
      <Link to={user?.role === "admin" ? "/admin" : "/dashboard"} className="logo">
        <i className="ri-book-open-line"></i> Smart Noted
      </Link>
      <ul className="navbar">
        <li><Link to="/dashboard" className={isActive("/dashboard")}>Dashboard</Link></li>
        <li><Link to="/calendar" className={isActive("/calendar")}>Kalender</Link></li>
        <li><Link to="/cloud" className={isActive("/cloud")}>Cloud</Link></li>
        <li><Link to="/collaboration" className={isActive("/collaboration")}>Kolaborasi</Link></li>
        {user?.role === "admin" && (
          <li><Link to="/admin" className={isActive("/admin")}>Admin Panel</Link></li>
        )}
      </ul>
      <div className="main-nav-btns" style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
        <Link to="/profile" className="cta">Profile</Link>
        <button
          onClick={handleLogout}
          className="cta"
          style={{
            background: "transparent",
            border: "1px solid rgba(255,255,255,0.6)",
            color: "white",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
