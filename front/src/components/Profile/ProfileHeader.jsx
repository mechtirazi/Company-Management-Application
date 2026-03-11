import React from "react";
import styles from "../../pages/Employee/EmployeeProfile.module.css";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";


export default function ProfileHeader({ role }) {
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings.language];

  return (
    <div className={styles.header}>
      <h1 className={styles.title}>
        {t.profile}

        <span className={styles.roleBadge}>
          {role.toUpperCase()}
        </span>
      </h1>
      <p className={styles.subtitle}>
        {t.manageProfile}
      </p>

    </div>
  );
}