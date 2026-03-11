import React from "react";
import styles from "../../pages/Employee/EmployeeProfile.module.css";
export default function ProfileLayout({ children }) {
  return (
    <div className={styles.layout}>
      {children}
    </div>
  );
}