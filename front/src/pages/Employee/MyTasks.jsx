import React from "react";
import { useTasks } from "../../hooks/useTasks";
import useAuth from "../../hooks/useAuth";
import useOnlineUsers from "../../hooks/useOnlineUsers";
import TaskTable from "../../components/Task/TaskTable";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";
import styles from "./MyTasks.module.css";

// Status options - must match backend valid statuses
const STATUS_OPTIONS = ["Pending", "In Progress", "Completed"];

export default function EmployeeMyTasks() {
  const { token, user } = useAuth();
  // ensure this page announces presence to the socket server
  useOnlineUsers(user ? (user._id || user.id) : null);
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;
  const { tasks, loading, error, changeStatus } = useTasks(token);

  // Calculate task statistics
  const taskStats = {
    total: tasks.length,
    pending: tasks.filter(task => task.status === "Pending").length,
    inProgress: tasks.filter(task => task.status === "In Progress").length,
    completed: tasks.filter(task => task.status === "Completed").length,
  };

  const pageTitle = t.employeeTasks?.title || t.myTasks || "My Tasks";
  const pageSubtitle = t.employeeTasks?.subtitle || t.tasksPage?.subtitle || "Managing your assigned tasks and responsibilities";
  const loadingText = t.employeeTasks?.loading || "Loading your tasks...";

  const statLabels = {
    total: t.employeeTasks?.stats?.total || "Total Tasks",
    pending: t.employeeTasks?.stats?.pending || "Pending",
    inProgress: t.employeeTasks?.stats?.inProgress || "In Progress",
    completed: t.employeeTasks?.stats?.completed || "Completed",
  };

  const emptyTitle = t.employeeTasks?.emptyTitle || "No tasks assigned";
  const emptyDescription = t.employeeTasks?.emptyDescription || "You don't have any tasks assigned to you at the moment. Tasks assigned by your manager will appear here.";

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>{pageTitle}</h1>
          <p className={styles.subtitle}>{pageSubtitle}</p>
        </div>
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p className={styles.loadingText}>{loadingText}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>{pageTitle}</h1>
        <p className={styles.subtitle}>{pageSubtitle}</p>
      </div>

      {error && (
        <div className={styles.error} role="alert">
          {error}
        </div>
      )}

      {/* Task Statistics Overview */}
      {tasks.length > 0 && (
        <div className={styles.statsOverview}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{taskStats.total}</div>
            <div className={styles.statLabel}>{statLabels.total}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{taskStats.pending}</div>
            <div className={styles.statLabel}>{statLabels.pending}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{taskStats.inProgress}</div>
            <div className={styles.statLabel}>{statLabels.inProgress}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{taskStats.completed}</div>
            <div className={styles.statLabel}>{statLabels.completed}</div>
          </div>
        </div>
      )}

      <div className={styles.wrapper}>
        {tasks.length === 0 && !loading ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>📋</div>
            <h3 className={styles.emptyTitle}>{emptyTitle}</h3>
            <p className={styles.emptyDescription}>{emptyDescription}</p>
          </div>
        ) : (
          <TaskTable
            tasks={tasks}
            onStatusChange={changeStatus}
            statusOptions={STATUS_OPTIONS}
            hideAssignmentColumns={true}
            isAssignedToMe={true}
          />
        )}
      </div>
    </div>
  );
}