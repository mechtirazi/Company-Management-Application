import React from "react";
import styles from "../../pages/Employee/EmployeeProfile.module.css";

export default function ProfileError({ error }) {
  return (
    <div className={styles.error} role="alert">
      {error}
    </div>
  );
}