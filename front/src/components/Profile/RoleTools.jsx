import React from "react";
import styles from "../../pages/Employee/EmployeeProfile.module.css";

const ROLE_TOOLS = {
  manager: [
    {
      id: 1,
      name: "Team Management",
      description: "View and manage your team members",
      icon: "👥",
      action: "/team"
    },
    {
      id: 2,
      name: "Team Statistics",
      description: "View performance metrics and reports",
      icon: "📊",
      action: "/analytics"
    },
    {
      id: 3,
      name: "Assign Tasks",
      description: "Create and assign tasks to team members",
      icon: "📝",
      action: "/tasks"
    },
    {
      id: 4,
      name: "Schedule Meetings",
      description: "Organize team meetings and events",
      icon: "📅",
      action: "/meetings"
    }
  ],
  admin: [
    {
      id: 1,
      name: "User Management",
      description: "Manage all system users and permissions",
      icon: "👨‍💼",
      action: "/users"
    },
    {
      id: 2,
      name: "Departments",
      description: "Create and manage departments",
      icon: "🏢",
      action: "/departments"
    },
    {
      id: 3,
      name: "System Settings",
      description: "Configure system-wide settings",
      icon: "⚙️",
      action: "/settings"
    },
    {
      id: 4,
      name: "Audit Logs",
      description: "View system activity and logs",
      icon: "📋",
      action: "/logs"
    }
  ]
};

export default function RoleTools({ role }) {
  const handleToolClick = (tool) => {
    console.log(`Navigating to: ${tool.action}`);
    // navigate(tool.action);
  };

  return (
    <div className={`${styles.roleTools} ${styles[`${role}Tools`]}`}>
      <h3 className={styles.roleToolsTitle}>
        {role === "manager" ? "👨‍💼 Manager Tools" : "🔧 Admin Tools"}
      </h3>
      <ul className={styles.roleToolsList}>
        {ROLE_TOOLS[role].map((tool) => (
          <li
            key={tool.id}
            className={styles.roleToolItem}
            onClick={() => handleToolClick(tool)}
          >
            <div className={styles.roleToolIcon}>
              {tool.icon}
            </div>
            <div className={styles.roleToolText}>
              <div className={styles.roleToolName}>{tool.name}</div>
              <div className={styles.roleToolDesc}>{tool.description}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}