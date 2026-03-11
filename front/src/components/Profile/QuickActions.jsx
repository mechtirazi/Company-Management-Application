import React from "react";
import styles from "../../pages/Employee/EmployeeProfile.module.css";

export default function QuickActions() {
  const handleActionClick = (action) => {
    console.log(`Action: ${action}`);
    // navigate(action);
  };

  const actions = [
    { icon: "📋", label: "My Tasks", action: "/tasks" },
    { icon: "📅", label: "Calendar", action: "/calendar" },
    { icon: "👥", label: "Team", action: "/team" },
    { icon: "⚙️", label: "Settings", action: "/settings" }
  ];

  return (
    <div className={styles.quickStats}>
      <h3 className={styles.quickStatsTitle}>Quick Actions</h3>
      <div className={styles.statsGrid}>
        {actions.map((action, index) => (
          <div 
            key={index}
            className={styles.statItem} 
            style={{ cursor: 'pointer' }}
            onClick={() => handleActionClick(action.action)}
          >
            <div className={styles.statValue}>{action.icon}</div>
            <div className={styles.statLabel}>{action.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}