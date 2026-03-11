import React, { useState, useContext } from "react";
import { useSettings } from "../../context/SettingsContext";
import MainLayout from "../../layouts/MainLayout/MainLayout";
import ManagerMainLayout from "../../layouts/ManagerMainLayout/ManagerMainLayout";
import EmployeeSettingsLayout from "../../layouts/EmployeeLayout/EmployeeSettingsLayout";
import Button from "../../components/Button/Button";
import Card from "../../components/Card/Card";
import Checkbox from "../../components/Checkbox/Checkbox";
import Select from "../../components/Select/Select";
import styles from "./Settings.module.css";
import { AuthContext } from "../../context/auth/AuthContext";
// ✅ NEW: IMPORT TRANSLATIONS
import TRANSLATIONS from "../../utils/translations";

const LANG_OPTIONS = [
  { value: "en", label: "English" },
  { value: "fr", label: "Français" },
  { value: "ar", label: "العربية" },
];

const THEME_OPTIONS = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export default function Settings() {
  const { settings, setSettings } = useSettings();
  const [successMsg, setSuccessMsg] = useState("");

  // ✅ NEW: translation object 
  const t = TRANSLATIONS[settings.language] || TRANSLATIONS.en;

  const { user, role } = useContext(AuthContext);

  if (!user) {
    return <div style={{ padding: 50, textAlign: "center" }}>Loading...</div>;
  }

  // layout by role
  let Layout = MainLayout;
  if (role === "Manager") Layout = ManagerMainLayout;
  else if (role === "Employee") Layout = EmployeeSettingsLayout;

  const containerStyle = {
    backgroundColor: settings.theme === "dark" ? "#0b1220" : "#ffffff",
    color: settings.theme === "dark" ? "#e6eef8" : "#0b1220",
    transition: "background-color 220ms ease, color 220ms ease",
    opacity: settings.emailNotif ? 1 : 0.96,
    minHeight: "100%",
  };

  const handleSave = () => {
    setSettings({ ...settings });
    setSuccessMsg(t.updated);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleReset = () => {
    setSettings({ theme: "light", language: "en", emailNotif: true });
    setSuccessMsg(t.reset);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  return (
    <Layout>
      <div className={styles.pageTitle}>
        <h1>{t.settings}</h1>
        <p>{t.preferences}</p>
      </div>

      <div
        className={styles.container}
        dir={settings.language === "ar" ? "rtl" : "ltr"}
        style={containerStyle}
      >
        {successMsg && (
          <div className={styles.success} role="status" aria-live="polite">
            {successMsg}
          </div>
        )}

        <div className={styles.grid}>
          <Card>
            <h3>{t.theme}</h3>
            <Select
              value={settings.theme}
              onChange={(e) =>
                setSettings({ ...settings, theme: e.target.value })
              }
              options={THEME_OPTIONS}
            />
          </Card>

          <Card>
            <h3>{t.language}</h3>
            <Select
              value={settings.language}
              onChange={(e) =>
                setSettings({ ...settings, language: e.target.value })
              }
              options={LANG_OPTIONS}
            />
          </Card>

          <Card>
            <h3>{t.notifications}</h3>
            {t.receiveEmail}
            <Checkbox
              checked={settings.emailNotif}
              onChange={() =>
                setSettings({
                  ...settings,
                  emailNotif: !settings.emailNotif,
                })
              }
            />
          </Card>
        </div>

        <div className={styles.actions}>
          <Button onClick={handleSave}>{t.save}</Button>
          <Button onClick={handleReset} variant="secondary">
            {t.reset}
          </Button>
        </div>
      </div>
    </Layout>
  );
}
