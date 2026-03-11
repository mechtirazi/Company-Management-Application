// src/pages/Dashboard/Dashboard.jsx
import React, { useContext } from "react";
import MainLayout from "../../layouts/MainLayout/MainLayout";
import { AuthContext } from "../../context/auth/AuthContext";
import StatCard from "../../components/Dashboard/StatCard";
import useDashboardData from "../../hooks/useDashboardData";

import RecentActivityItem from "../../components/Dashboard/RecentActivityItem";
import DepartmentCard from "../../components/Dashboard/DepartmentCard";

import styles from "./Dashboard.module.css";

// --- added import to read settings ---
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";
// import new admin stylesheet (page-scoped global rules)
import "./admin.css";

export default function Dashboard() {
  const { role, token, user } = useContext(AuthContext);

  // --- read settings for language dir only (styling moved to CSS) ---
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;

  const {
    departments,
    employees,
    tasks,
    meetings,
    recentActivity,
    loading,
    error,
  } = useDashboardData(token);

  if (loading) {
    return (
      <MainLayout>
        {/* add admin-theme class so the loader wrapper picks up theme from CSS */}
        <div className={`${styles.loaderWrapper} admin-theme`} dir={settings.language === "ar" ? "rtl" : "ltr"}>
          <div className={styles.loader} />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      {/* apply dir for language and add admin-theme class (styling in App.css/admin.css) */}
      <div className={`${styles.container} admin-theme`} dir={settings.language === "ar" ? "rtl" : "ltr"}>
        <header className={styles.header}>
          <h1 className={styles.title}>{t.dashboard}</h1>
          <p className={styles.subtitle}>{t.subtitle}</p>
        </header>

        {error && <div className={styles.error}>{error}</div>}

        <div className={styles.statsGrid}>
          <StatCard
            label={t.navbar.departments}
            value={departments.length}
            color="#3b82f6"
          />
          <StatCard
            label={t.employees}
            value={employees.length}
            color="#10b981"
          />
          <StatCard label={t.navbar.tasks} value={tasks.length} color="#f59e0b" />
          <StatCard label={t.navbar.meetings} value={meetings.length} color="#8b5cf6" />
        </div>

        <div className={styles.mainGrid}>
          {/* use admin-theme-card class; card visuals handled in admin.css */}
          <div className={`${styles.card} admin-theme-card`}>
            <h3 className={styles.cardTitle}>{t.recentActivity}</h3>

            {recentActivity.length === 0 ? (
              <p className={styles.empty}>{t.noRecentActivity}</p>
            ) : (
              <div className={styles.listColumn}>
                {recentActivity.map((log) => (
                  <RecentActivityItem key={log._id || log.id} log={log} />
                ))}
              </div>
            )}
          </div>

          <div className={`${styles.card} admin-theme-card`}>
            <h3 className={styles.cardTitle}>{t.managerTeam.title || t.navbar.departments}</h3>

            {departments.length === 0 ? (
              <p className={styles.empty}>{t.managerTeam.noMembers || "No departments found."}</p>
            ) : (
              <div className={styles.listColumn}>
                {departments.map((dept) => (
                  <DepartmentCard key={dept._id || dept.id} dept={dept} />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className={styles.bottomGrid}>
          <div className={`${styles.card} admin-theme-card`}>
            <h3 className={styles.cardTitle}>{t.systemOverview}</h3>
            <div className={styles.overviewList}>
              <div className={styles.row}>
                <span className={styles.label}>{t.employees}</span>
                <span className={styles.value}>{employees.length}</span>
              </div>

              <div className={styles.row}>
                <span className={styles.label}>{t.assigned || "Active Tasks"}</span>
                <span className={styles.value}>{tasks.length}</span>
              </div>

              <div className={styles.row}>
                <span className={styles.label}>{t.navbar.meetings}</span>
                <span className={styles.value}>{meetings.length}</span>
              </div>

              <div className={styles.row}>
                <span className={styles.label}>{t.navbar.departments}</span>
                <span className={styles.value}>{departments.length}</span>
              </div>
            </div>
          </div>

          <div className={`${styles.card} admin-theme-card`}>
            <h3 className={styles.cardTitle}>{t.userInformation}</h3>

            <div className={styles.columnList}>
              <div className={styles.row}>
                <span className={styles.label}>{t.roleLabel}</span>
                <div className={styles.value}>{role}</div>
              </div>

              {user && (
                <>
                  <div className={styles.row}>
                    <span className={styles.label}>{t.nameLabel}</span>
                    <div className={styles.value}>{user.name || t.na}</div>
                  </div>

                  <div className={styles.row}>
                    <span className={styles.label}>{t.emailLabel}</span>
                    <div className={styles.value}>{user.email || t.na}</div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
