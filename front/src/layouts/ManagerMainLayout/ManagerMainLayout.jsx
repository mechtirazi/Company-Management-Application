import React, { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { AuthContext } from "../../context/auth/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";
import styles from "./ManagerMainLayout.module.css";



export default function ManagerMainLayout({ children }) {
  const { user, role, logout } = useContext(AuthContext);
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;
  const location = useLocation();

  const sidebarLinks = [
    { key: "dashboard", to: "/manager/dashboard", icon: "📊" },
    { key: "team", to: "/manager/team", icon: "👥" },
    { key: "tasks", to: "/manager/tasks", icon: "📝" },
    { key: "notifications", to: "/manager/notifications", icon: "🔔" },
    { key: "settings", to: "/settings", icon: "" },
  ];

  const welcome = (t.managerNavbar?.welcome || "Welcome, Manager").replace(
    "Manager",
    user?.name || "Manager"
  );

  return (
    <div className={styles.container}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <h2>
            <span>👨‍💼</span> {t.managerDashboard || t.dashboard || "Manager Panel"}
          </h2>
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
                {t[link.key] || link.key}
              </Link>
            );
          })}
        </nav>

        <div className={styles.userInfo}>
          <div className={styles.userName}>{user?.name || "Manager User"}</div>
          <div className={styles.userRole}>{role || (t.managerNavbar?.manager || "Manager")}</div>
        </div>
      </aside>

      {/* Main area */}
      <div className={styles.main}>
        <header className={styles.topbar}>
          <span className={styles.welcome}>{t.managerNavbar?.welcome || "Welcome, Manager"}</span>

          <div className={styles.topActions}>
            <button className={styles.iconBtn}>{t.managerNavbar?.notifications || "🔔"}</button>

            <div className={styles.roleBadge}>{role || (t.headers?.manager || "Manager")}</div>

            <button onClick={logout} className={styles.logoutBtn}>
              {t.navbar?.logout || "Logout"}
            </button>
          </div>
        </header>

        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
