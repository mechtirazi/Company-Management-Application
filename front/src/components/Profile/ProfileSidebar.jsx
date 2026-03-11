import React from "react";
import RoleTools from "./RoleTools";
import QuickStats from "./QuickStats";
import QuickActions from "./QuickActions";
import styles from "../../pages/Employee/EmployeeProfile.module.css";

export default function ProfileSidebar({ role, user }) {
  return (
    <div className={styles.sidebar}>
      {role === "employee" && <QuickStats />}
      
      {(role === "manager" || role === "admin") && (
        <RoleTools role={role} />
      )}

      <QuickActions />
    </div>
  );
}