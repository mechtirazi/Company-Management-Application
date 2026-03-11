import React from "react";
import styles from "./NotificationForm.module.css";
import { useSettings } from "../../context/SettingsContext";
const NotificationForm = ({
  form,
  employees,
  loading,
  labels,
  onChange,
  onSubmit,
  success,
  error,
}) => {
   const { settings } = useSettings();
  return (
    <div className={settings.theme === "dark" ? "dark" : "light"}>
      <h3>🔔 {labels.sendNotification}</h3>
      <form onSubmit={onSubmit}>
        {/* Audience is controlled by the checkbox at the bottom: Send to all users */}

        <div>
          <label className={styles.label}>{labels.titleLabel}</label>
          <input
            className={styles.input}
            name="title"
            value={form.title}
            onChange={onChange}
            required
          />
        </div>

        <div>
          <label className={styles.label}>{labels.body}</label>
          <textarea
            className={styles.textarea}
            name="body"
            value={form.body}
            onChange={onChange}
            required
          />
        </div>

        <div>
          <label className={styles.label}>{labels.employee}</label>
          <select
            className={styles.select}
            name="specificUser"
            value={form.specificUser}
            onChange={onChange}
            required={!form.sendToAll}
            disabled={form.sendToAll}
          >
            <option value="">{labels.selectEmployee}</option>
            {employees.map((e, index) => (
              <option key={e.id || e._id || index} value={e.id || e._id}>
                {e.name}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.checkboxRow}>
          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              name="sendToAll"
              checked={!!form.sendToAll}
              onChange={(e) =>
                onChange({
                  target: { name: "sendToAll", value: e.target.checked },
                })
              }
            />
            Send to all users
          </label>
        </div>

        <button type="submit" disabled={loading} className={styles.button}>
          {loading ? labels.sending : labels.sendNotification}
        </button>
      </form>

      {success && <div className={styles.success}>{success}</div>}
      {error && <div className={styles.error}>{error}</div>}
    </div>
  );
};

export default NotificationForm;
