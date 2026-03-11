import React from "react";
import styles from "./Select.module.css";

export default function Select({ value, onChange, options }) {
  return (
    <select value={value} onChange={onChange} className={styles.select}>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
