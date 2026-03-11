import React from "react";
import { Link } from "react-router-dom";
import styles from "./Dashboard.module.css";
import { useManagerDashboard } from "../../hooks/useManagerDashboard";
import TRANSLATIONS from "../../utils/translations";
import { useSettings } from "../../context/SettingsContext";
import { StatCircle } from "../../components/Dashboard/StatCircle";
import { TaskList } from "../../components/Dashboard/TaskList";
import { TeamList } from "../../components/Dashboard/TeamList";
import { ActivityList } from "../../components/Dashboard/ActivityList";
import { DashboardCard } from "../../components/Dashboard/DashboardCard";
import ManagerLayout from "../../layouts/ManagerMainLayout/ManagerMainLayout";

const Dashboard = () => {
  const {
    team,
    sentTasks,
    receivedTasks,
    notifications,
    loading,
    error,
    statusLoading,
    changeTaskStatus,
  } = useManagerDashboard();
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;

  const getCompletedCount = () =>
    receivedTasks.filter((t) => t.status?.toLowerCase() === "completed").length;

  const getRecentActivities = () => {
    const activities = [
      ...sentTasks.map((task) => ({
        type: "Task Sent",
        text: `Sent "${task.title}" to employee`,
        date: new Date(task.createdAt),
      })),
      ...receivedTasks.map((task) => ({
        type: task.updatedAt ? "Task Status" : "Task Received",
        text: task.updatedAt
          ? `Task "${task.title}" status: ${task.status}`
          : `Received "${task.title}"`,
        date: new Date(task.updatedAt || task.createdAt),
      })),
      ...notifications.map((notif) => ({
        type: "Notification",
        text: `${notif.title}`,
        date: new Date(notif.createdAt),
      })),
    ];

    return activities.sort((a, b) => b.date - a.date).slice(0, 5);
  };

  if (loading) {
    return (
      <ManagerLayout>
        <div className={styles.loading}>
          <div className={styles.spinner} />
        </div>
      </ManagerLayout>
    );
  }

  if (error) {
    return (
      <ManagerLayout>
        <DashboardCard>
          <div className={styles.error}>{error}</div>
        </DashboardCard>
      </ManagerLayout>
    );
  }

  return (
    <ManagerLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>
            {t.managerDashboard || "Manager Dashboard"}
          </h1>
          <p className={styles.subtitle}>
            {t.manageYourTeamAndTasks ||
              "Manage your team and track task progress"}
          </p>
        </div>

        <div className={styles.grid}>
          <div className={styles.mainContent}>
            <DashboardCard>
              <StatCircle
                value={team.length}
                total={team.length}
                label={t.employees || "Employees"}
                color="#3b82f6"
              />
              <StatCircle
                value={getCompletedCount()}
                total={receivedTasks.length}
                label={t.tasksCompleted || "Tasks Completed"}
                color="#10b981"
              />
            </DashboardCard>

            <DashboardCard
              title={t.recentActivity || "Recent Activity"}
              icon="🕒"
            >
              {getRecentActivities().length === 0 ? (
                <p className={styles.emptyMessage}>
                  {t.noRecentActivity || "No recent activity."}
                </p>
              ) : (
                <ActivityList activities={getRecentActivities()} />
              )}
            </DashboardCard>
          </div>

          <div className={styles.sidebar}>
            <DashboardCard
              title={t.myTeam || "My Team"}
              icon="👥"
              linkText={t.viewAllTeam || "View All Team Members"}
              linkTo="/manager/team"
              linkColor="primary"
            >
              {team.length === 0 ? (
                <p className={styles.emptyMessage}>
                  {t.noTeamMembers || "No team members found."}
                </p>
              ) : (
                <TeamList team={team} />
              )}
            </DashboardCard>

            <DashboardCard
              title={t.myTasks || "My Tasks"}
              icon="📝"
              linkText={t.assignViewTasks || "Assign/View Tasks"}
              linkTo="/manager/tasks"
              linkColor="success"
            >
              <TaskList
                sentTasks={sentTasks}
                receivedTasks={receivedTasks}
                onStatusChange={changeTaskStatus}
                statusLoading={statusLoading}
              />
            </DashboardCard>
          </div>
        </div>
      </div>
    </ManagerLayout>
  );
};

export default Dashboard;
