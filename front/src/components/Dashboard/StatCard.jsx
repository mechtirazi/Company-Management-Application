// src/components/Dashboard/StatCard.jsx
import React from "react";
import styles from "./StatCard.module.css";

export default function StatCard({ label, value, color }) {
  return (
    <div className={styles.card}>
      <div className={styles.value} style={{ color: color || "#111" }}>
        {value}
      </div>
      <div className={styles.label}>{label}</div>
    </div>
  );
}
