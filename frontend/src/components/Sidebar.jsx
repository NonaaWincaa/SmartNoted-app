import React from "react";
const Sidebar = ({ activeItem, onMenuClick }) => {
  const menuItems = [
    { id: "edit", icon: "ri-user-settings-line", label: "Edit Profile" },
    { id: "security", icon: "ri-lock-password-line", label: "Keamanan" },
    { id: "achievements", icon: "ri-trophy-line", label: "Pencapaian" },
    { id: "progress", icon: "ri-bar-chart-box-line", label: "Progres Belajar" },
  ];
  return (
    <aside className="profile-sidebar">
      <div className="menu">
        {menuItems.map((item) => (
          <button
            key={item.id}
            className={`menu-item ${activeItem === item.id ? "active" : ""}`}
            onClick={() => onMenuClick && onMenuClick(item.id)}
          >
            <i className={item.icon}></i> {item.label}
          </button>
        ))}
      </div>
    </aside>
  );
};
export default Sidebar;
