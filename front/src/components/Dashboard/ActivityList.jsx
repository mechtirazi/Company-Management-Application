import React from "react";
import styles from "./ActivityList.module.css";

export const ActivityList = ({ activities = [] }) => {
  return (
    <div className={styles.activityList}>
      {activities.map((activity, index) => (
        <div key={index} className={styles.activityItem}>
          <div className={styles.activityType}>{activity.type}</div>
          <div className={styles.activityText}>{activity.text}</div>
          <div className={styles.activityDate}>
            {activity.date.toLocaleString()}
          </div>
        </div>
      ))}
    </div>
  );
};
