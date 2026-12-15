import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../services/api";
import Brand from "./Brand";
import styles from "./Navbar.module.css";

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isActive = (path) => location.pathname === path;
  const user = getStoredUser();

  const userInitial = (user?.name || "U").trim().charAt(0).toUpperCase();
  const homePath = user?.role === "admin" ? "/admin" : "/dashboard";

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

  const navItems = [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/calendar", label: "Kalender" },
    { to: "/cloud", label: "Cloud" },
    { to: "/collaboration", label: "Kolaborasi" },
    ...(user?.role === "admin" ? [{ to: "/admin", label: "Admin Panel" }] : []),
  ];

  return (
    <nav className={styles.header} aria-label="Navigasi utama">
      <div className={styles.inner}>
        <Brand to={homePath} />

        <ul className={styles.links}>
          {navItems.map((item) => {
            const active = isActive(item.to);
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={`${styles.link} ${active ? styles.active : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className={styles.actions}>
          <Link
            to="/profile"
            className={`${styles.profileLink} ${isActive("/profile") ? styles.active : ""}`}
            aria-current={isActive("/profile") ? "page" : undefined}
          >
            <span className={styles.avatar} aria-hidden="true">
              {userInitial}
            </span>
            <span>Profile</span>
          </Link>

          <button type="button" onClick={handleLogout} className={styles.logoutBtn}>
            <i className="ri-logout-box-r-line" aria-hidden="true"></i>
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
