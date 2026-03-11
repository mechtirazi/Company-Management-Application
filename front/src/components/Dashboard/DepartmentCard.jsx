// src/components/Dashboard/DepartmentCard.jsx
import React from "react";
import styles from "./DepartmentCard.module.css";

export default function DepartmentCard({ dept }) {
  return (
    <div className={styles.card}>
      <div className={styles.name}>{dept?.name || "Unnamed"}</div>
      {dept?.manager && (
        <div className={styles.manager}>
          Manager:{" "}
          <span className={styles.managerName}>
            {typeof dept.manager === "object"
              ? dept.manager.name
              : dept.manager}
          </span>
        </div>
      )}
    </div>
  );
}
