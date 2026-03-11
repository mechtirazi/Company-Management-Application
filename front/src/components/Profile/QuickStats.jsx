import React from "react";
import styles from "../../pages/Employee/EmployeeProfile.module.css";

export default function QuickStats() {
  return (
    <div className={styles.quickStats}>
      <h3 className={styles.quickStatsTitle}>Quick Stats</h3>
      <div className={styles.statsGrid}>
        <div className={styles.statItem}>
          <div className={styles.statValue}>12</div>
          <div className={styles.statLabel}>Tasks</div>
        </div>
        <div className={styles.statItem}>
          <div className={styles.statValue}>3</div>
          <div className={styles.statLabel}>Meetings</div>
        </div>
    
        <div className={styles.statItem}>
          <div className={styles.statValue}>5</div>
          <div className={styles.statLabel}>Projects</div>
        </div>
      </div>
    </div>
  );
}