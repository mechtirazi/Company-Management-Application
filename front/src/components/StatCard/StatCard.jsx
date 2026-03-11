import React from "react";
import styles from "./StatCard.module.css";

const StatCard = ({ title, value, label, color, icon, loading = false }) => (
  <div className={styles.card}>
    {icon && <div className={styles.icon}>{icon}</div>}

    <div className={styles.content}>
      {title && <h4 className={styles.title}>{title}</h4>}

      <div className={styles.value} style={color ? { color } : {}}>
        {loading ? "…" : value}
      </div>

      {label && <div className={styles.label}>{label}</div>}
    </div>
  </div>
);

export default StatCard;
