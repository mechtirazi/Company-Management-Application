import React from "react";
import styles from "./TaskList.module.css";
import { useTranslation } from "../../hooks/useTranslation";

export const TaskList = ({
  sentTasks = [],
  receivedTasks = [],
  maxItems = 3,
}) => {
  const t = useTranslation();

  return (
    <>
      <h4 className={styles.sentTitle}>{t.sentTasks || "Sent Tasks"}</h4>
      {sentTasks.length === 0 ? (
        <p className={styles.emptyMessage}>
          {t.noTasksSent || "No tasks sent yet."}
        </p>
      ) : (
        <div className={styles.taskList}>
          {sentTasks.slice(0, maxItems).map((task) => (
            <div key={task._id} className={`${styles.taskItem} ${styles.sent}`}>
              <div className={styles.taskTitle}>
                {task.description || task.title}
              </div>
              <div className={styles.taskStatus}>{task.status}</div>
            </div>
          ))}
        </div>
      )}

      <h4 className={styles.receivedTitle}>
        {t.receivedTasks || "Received Tasks"}
      </h4>
      {receivedTasks.length === 0 ? (
        <p className={styles.emptyMessage}>
          {t.noTasksReceived || "No tasks received yet."}
        </p>
      ) : (
        <div className={styles.taskList}>
          {receivedTasks.slice(0, maxItems).map((task) => (
            <div
              key={task._id}
              className={`${styles.taskItem} ${styles.received}`}
            >
              <div className={styles.taskTitle}>
                {task.description || task.title}
              </div>
              <div className={styles.taskDescription}>{task.description}</div>
            </div>
          ))}
        </div>
      )}
    </>
  );
};
