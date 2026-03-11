import React from "react";
 import { NavLink, useLocation } from "react-router-dom";
  import useAuth from "../../hooks/useAuth";
  import { useSettings } from "../../context/SettingsContext";
  import TRANSLATIONS from "../../utils/translations";
   import styles from "./Header.module.css";
export default function Header() {
  const { user } = useAuth();
  const location = useLocation();
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;

  const morning = t.greetingMorning || (t.greeting && t.greeting.morning) || "Good morning";
  const greeting = `${morning}${user?.name ? `, ${user.name}` : ""}!`;

  const rawPage = location.pathname.split("/").pop()?.replace(/-/g, " ") || "dashboard";
  const pageKey = rawPage.toLowerCase().replace(/\s+/g, "");
  // Resolve page label safely from translations (string or nested .title)
  const resolveEntry = (entry) => {
    if (!entry) return null;
    if (typeof entry === "string") return entry;
    if (typeof entry.title === "string") return entry.title;
    return null;
  };
  const pageLabel =
    resolveEntry(t[pageKey]) ||
    resolveEntry(t.employee?.[pageKey]) ||
    resolveEntry(t.manager?.[pageKey]) ||
    rawPage.charAt(0).toUpperCase() + rawPage.slice(1);


  // Format page title from URL path
  const currentPage =
    location.pathname.split("/").pop()?.replace(/-/g, " ") ||
    "Dashboard";

  return (
    <header className={`${styles.header} ${styles.vars}`}>
      {/* --- Left Content --- */}
      <div className={styles.left}>
        <div className={`${styles.greeting} ${styles.vars}`}>
          {greeting}
        </div>
        <div className={`${styles.page} ${styles.vars}`}>
          📍 {pageLabel}
        </div>
      </div>

      {/* --- Right Content --- */}
      <div className={styles.right}>
        <NavLink
          to="/employee/dashboard/notifications"
          className={`${styles.notification} ${styles.vars}`}
          title={t.notifications || "Notifications"}
          aria-label={t.notifications || "Notifications"}
        >
          🔔
        </NavLink>

        <div className={`${styles.profileBox} ${styles.vars}`}>
          <div className={styles.avatar}>
            {user?.name ? user.name.charAt(0).toUpperCase() : (t.user?.charAt ? t.user.charAt(0).toUpperCase() : 'U')}
          </div>

          <div className={styles.profileText}>
            <div className={`${styles.profileName} ${styles.vars}`}>
              {user?.name || t.user || "User"}
            </div>
            <div className={`${styles.profileEmail} ${styles.vars}`}>
              {user?.email || "employee@company.com"}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
