import React from "react";
import styles from "../../pages/Employee/EmployeeProfile.module.css";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";


export default function ProfileLoading() {
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings.language];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>{t.profile}</h1>
        <p className={styles.subtitle}>{t.loadingProfileInfo}</p>
      </div>

      <div className={styles.loading}>
        <div className={styles.spinner}></div>
        <p className={styles.loadingText}>{t.loadingProfile}</p>
      </div>

    </div>
  );
}