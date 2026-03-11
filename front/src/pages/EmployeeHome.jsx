import React from "react";
import useEmployeeData from "../hooks/useEmployeeData";
import StatCard from "../components/StatCard/StatCard";
import { useSettings } from "../context/SettingsContext";
import useAuth from "../hooks/useAuth";
import useOnlineUsers from "../hooks/useOnlineUsers";
import TRANSLATIONS from "../utils/translations";
import styles from "./EmployeeHome.module.css";

export default function EmployeeHome() {
  const { data, loading } = useEmployeeData();

  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;
  const { user } = useAuth();
  const { onlineUsers } = useOnlineUsers(user ? (user._id || user.id) : null);
  const onlineIds = Array.from(onlineUsers || []);
  const onlineCount = onlineIds.length;

  // Get current time for personalized greeting using translations
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t.greetingMorning || "Good morning";
    if (hour < 18) return t.greetingAfternoon || "Good afternoon";
    return t.greetingEvening || "Good evening";
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingState}>
          <div className={styles.spinner}></div>
          <p className={styles.loadingText}>{t.employeeHome?.loading || "Loading your dashboard..."}</p>
        </div>
      </div>
    );
  }

  const title = t.employeeHome?.title || "Employee Dashboard";
  const subtitle = t.employeeHome?.subtitle || "Track your tasks, meetings, and notifications in one place";

  const welcomeTemplate = t.employeeHome?.welcomeTemplate || "{greeting}! {welcomeBack}. You have {tasks} tasks to focus on, {meetings} meetings scheduled, and {notifications} notifications waiting for your attention.";
  const welcomeText = welcomeTemplate
    .replace("{greeting}", getGreeting())
    .replace("{welcomeBack}", t.employeeHome?.welcomeBack || "Welcome back")
    .replace("{tasks}", `${data.tasks}`)
    .replace("{meetings}", `${data.meetings}`)
    .replace("{notifications}", `${data.notifications}`);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.subtitle}>{subtitle}</p>
      </header>

      <div className={styles.welcomeSection}>
        <p className={styles.welcomeText}>{welcomeText}</p>
      </div>

      <div className={styles.grid}>
        <StatCard 
          title={t.employeeHome?.stats?.tasksTitle || "My Tasks"} 
          value={data.tasks} 
          description={t.employeeHome?.stats?.tasksDesc || "Tasks assigned to you"}
          icon="📋"
          color="blue"
        />
        <StatCard
          title={t.employeeHome?.stats?.meetingsTitle || "Upcoming Meetings"}
          value={data.meetings}
          description={t.employeeHome?.stats?.meetingsDesc || "Scheduled meetings this week"}
          icon="📅"
          color="green"
        />
        <StatCard
          title={t.employeeHome?.stats?.notificationsTitle || "Notifications"}
          value={data.notifications}
          description={t.employeeHome?.stats?.notificationsDesc || "Unread notifications"}
          icon="🔔"
          color="amber"
        />
        <StatCard
          title={t.employeeHome?.stats?.completedTitle || "Completed Tasks"}
          value={data.completedTasks || 12}
          description={t.employeeHome?.stats?.completedDesc || "Tasks finished this month"}
          icon="✅"
          color="emerald"
        />
        <StatCard
          title={t.employeeHome?.stats?.teamTitle || "Team Members"}
          value={data.teamMembers || 8}
          description={t.employeeHome?.stats?.teamDesc || "Active team members"}
          icon="👥"
          color="indigo"
        />
        <StatCard
          title={t.employeeHome?.stats?.onlineNowTitle || "Online Now"}
          value={onlineCount}
          description={
            onlineCount > 0
              ? (onlineIds.slice(0, 5).join(", ") + (onlineCount > 5 ? `, +${onlineCount - 5}` : ""))
              : (t.employeeHome?.stats?.onlineNowDesc || "No users currently connected")
          }
          icon="🟢"
          color="emerald"
        />
        
      </div>
    </div>
  );
}