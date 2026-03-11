import React, { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { AuthContext } from "../../context/auth/AuthContext";
import styles from "./MainLayout.module.css";

const sidebarLinks = [
  { label: "Dashboard", to: "/", icon: "📊" },
  { label: "Departments", to: "/departments", icon: "🏢" },
  { label: "Users", to: "/users", icon: "👥" },
  { label: "Tasks", to: "/tasks", icon: "📝" },
  { label: "Meetings", to: "/meetings", icon: "🤝" },
  { label: "Notifications", to: "/notifications", icon: "🔔" },
  { label: "Logs", to: "/logs", icon: "📋" },
  { label: "Settings", to: "/settings", icon: "⚙️" },
  {
    to: "/admin/profile",
    label:"Profile",
    icon: "🙍‍♂️",
  },
];

export default function MainLayout({ children }) {
  const { user, role, logout } = useContext(AuthContext);
  const location = useLocation();

  return (
    <div className={styles.layout}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <h2>
            <span>⚡</span> Control Center
          </h2>
          <p>Management System</p>
        </div>

        <nav className={styles.nav}>
          {sidebarLinks.map((link) => {
            const isActive = location.pathname === link.to;

            return (
              <Link
                key={link.to}
                to={link.to}
                className={`${styles.navItem} ${isActive ? styles.active : ""}`}
              >
                <span>{link.icon}</span>
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className={styles.userInfo}>
          <div className={styles.userName}>{user?.name || "Admin User"}</div>
          <div className={styles.userRole}>{role}</div>
        </div>
      </aside>

      {/* Main area */}
      <div className={styles.main}>
        <header className={styles.topbar}>
          <span className={styles.welcome}>
            Welcome back, {user?.name}({role})
          </span>

          <div className={styles.topActions}>
            <button className={styles.iconBtn}>🔔</button>

            <div className={styles.roleBadge}>
              {user?.token ? "Administrator" : role}
            </div>

            <button onClick={logout} className={styles.logoutBtn}>
              Logout
            </button>
          </div>
        </header>

        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
