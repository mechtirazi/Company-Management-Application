import React, { useContext } from "react";
import { NavLink } from "react-router-dom";
import { AuthContext } from "../../context/auth/AuthContext";
import apiRequest from "../../utils/api";
import TRANSLATIONS from "../../utils/translations";
import { useSettings } from "../../context/SettingsContext";

import LogoutButton from "../LogoutButton/LogoutButton";
import styles from "./Sidebar.module.css";

export default function Sidebar() {
  
  const auth = useContext(AuthContext);
  const { role, setUser } = auth || {};
  

  const { settings } = useSettings();
  const langKey = (settings?.language || "en").toString().split(/[-_]/)[0];
  const t = TRANSLATIONS[langKey] || TRANSLATIONS.en;
  const links = [
  {
    to: "/employee/dashboard",
    label: t.employee?.layout?.overview || "Overview",
    icon: "🏠",
  },
  {
    to: "/employee/dashboard/tasks",
    label: t.employee?.tasks?.title || "My Tasks",
    icon: "✅",
  },
  {
    to: "/employee/dashboard/meetings",
    label: t.employee?.meetings?.title || "My Meetings",
    icon: "📅",
  },
  {
    to: "/employee/dashboard/notifications",
    label:
      t.employee?.notificationsPage?.title || "Notifications",
    icon: "🔔",
  },
  {
    to: "/settings",
     label: "Settings",  icon: "⚙️"
  },
  {
    to: "/employee/dashboard/profile",
    label: t.employee?.profile?.profileInformation || "Profile",
    icon: "🙍‍♂️",
  },
];


  const [userState, setUserState] = React.useState(auth?.user ?? null);

  React.useEffect(() => {
    let mounted = true;

    const loadUser = async () => {
      try {
        if (auth?.user && auth.user.name) {
          setUserState(auth.user);
          return;
        }

        const data = await apiRequest("/users/me", "GET");
        if (!mounted) return;

        const userData = data?.user || data;
        if (typeof setUser === "function") setUser(userData);
        setUserState(userData);
      } catch (err) {
        console.error("Failed to fetch user:", err);
      }
    };

    loadUser();
    return () => {
      mounted = false;
    };
  }, [auth?.user, setUser]);

  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <div className={styles.icon}>👤</div>
        <h3 className={styles.title}>
          {t.employee?.layout?.portalTitle || "Employee Portal"}
        </h3>
      </div>

      <div className={styles.username}>
        {userState?.name || t.employee?.layout?.welcomeBackShort || "Welcome"}
      </div>

      <div className={styles.roleBadge}>{role}</div>

      <nav className={styles.nav}>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === "/employee/dashboard"}
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.active}` : styles.link
            }
          >
            <span className={styles.iconSmall}>{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className={styles.logout}>
        <LogoutButton />
      </div>
    </aside>
  );
}
