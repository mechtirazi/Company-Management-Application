import React from "react";
import styles from "./ProfileCard.module.css";

export default function ProfileCard({ user, departmentName }) {
  return (
    <div className={styles.card}>
      <div className={styles.name}>{user.name}</div>
      <div className={styles.email}>{user.email}</div>

      <div className={styles.info}>Department: {departmentName || "—"}</div>
      <div className={styles.info}>Team: {user.team || "—"}</div>
      <div className={styles.info}>Role: {user.role || "Employee"}</div>
    </div>
  );
}
