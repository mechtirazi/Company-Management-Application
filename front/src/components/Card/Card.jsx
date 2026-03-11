import React from "react";
import { useSettings } from "../../context/SettingsContext";
import styles from "./Card.module.css";

export default function Card({ children }) {
  const { settings } = useSettings();

  const themeClass = settings.theme === "dark" ? styles.dark : styles.light;

  return (
    <div className={`${styles.card} ${themeClass}`}>
      {children}
    </div>
  );
}
