// src/components/Dashboard/RecentActivityItem.jsx
import React from "react";
import styles from "./RecentActivityItem.module.css";

export default function RecentActivityItem({ log }) {
  // adapt fields depending on your log structure
  const time = log?.timestamp ? new Date(log.timestamp).toLocaleString() : "";
  const title = log?.title || log?.action || log?.message || "Activity";
  const message = log?.message || log?.details || "";

  return (
    <div className={styles.item}>
      <div className={styles.left}>
        <div className={styles.title}>{title}</div>
        {message && <div className={styles.message}>{message}</div>}
      </div>
      <div className={styles.time}>{time}</div>
    </div>
  );
}
