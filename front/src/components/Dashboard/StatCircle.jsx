import React from "react";
import styles from "./StatCircle.module.css";

export const StatCircle = ({ value, total, label, color }) => {
  const radius = 38;
  const stroke = 8;
  const normalizedValue = total > 0 ? value / total : 0;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - normalizedValue);

  return (
    <div className={styles.container}>
      <svg width="90" height="90">
        <circle
          cx="45"
          cy="45"
          r={radius}
          stroke="#e2e8f0"
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          cx="45"
          cy="45"
          r={radius}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={styles.circle}
        />
        <text
          x="45"
          y="52"
          textAnchor="middle"
          fontSize="20"
          fill={color}
          fontWeight="bold"
        >
          {value}/{total}
        </text>
      </svg>
      <div className={styles.label} style={{ color }}>
        {label}
      </div>
    </div>
  );
};
