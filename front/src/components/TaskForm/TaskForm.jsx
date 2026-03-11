import React from "react";
import styles from "./TaskForm.module.css";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";

const TaskForm = ({
  form,
  employees = [],
  loading = false,
  labels = {
    title: "Task Form",
    labels: {
      title: "Title",
      description: "Description",
      assignToAll: "Assign to all",
    },
    buttons: { assignTask: "Assign Task", assigning: "Assigning..." },
    placeholders: { selectEmployee: "Select an employee" },
  },
  onChange = () => {},
  onSubmit = (e) => e.preventDefault(),
  success,
  error,
}) => {
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;
  const effective = {
    title: labels.title || t.taskForm?.title || "Task Form",
    labels: {
      title: labels.labels?.title || t.taskForm?.labels?.title || "Title",
      description:
        labels.labels?.description ||
        t.taskForm?.labels?.description ||
        "Description",
      assignToAll:
        labels.labels?.assignToAll ||
        t.taskForm?.labels?.assignToAll ||
        "Assign to all",
    },
    buttons: {
      assignTask:
        labels.buttons?.assignTask ||
        t.taskForm?.buttons?.assignTask ||
        "Assign Task",
      assigning:
        labels.buttons?.assigning ||
        t.taskForm?.buttons?.assigning ||
        "Assigning...",
    },
    placeholders: {
      selectEmployee:
        labels.placeholders?.selectEmployee ||
        t.taskForm?.placeholders?.selectEmployee ||
        "Select an employee",
    },
  };

  return (
    <div
      className={styles.formContainer}
      dir={settings?.language === "ar" ? "rtl" : "ltr"}
    >
      <div className={styles.header}>
        <h1 className={styles.title}>{effective.title}</h1>
        <p className={styles.subtitle}>
          {t.taskForm?.subtitle || "Create and assign tasks to your team members"}
        </p>
      </div>

      <form onSubmit={onSubmit}>
        <input
          type="text"
          name="title"
          value={form?.title || ""}
          onChange={onChange}
          placeholder={effective.labels.title}
          className={styles.input}
          required
        />

        <textarea
          name="description"
          value={form?.description || ""}
          onChange={onChange}
          placeholder={effective.labels.description}
          className={styles.textarea}
          required
        />

        {/* Date input with past dates disabled */}
        <input
          type="date"
          name="dueDate"
          value={form?.dueDate || ""}
          onChange={onChange}
          className={styles.input}
          min={new Date().toISOString().split("T")[0]}
          required
        />

        <label className={styles.checkboxContainer}>
          <input
            type="checkbox"
            name="assignToAll"
            checked={form?.assignToAll || false}
            onChange={onChange}
            className={styles.checkbox}
          />
          <span>{effective.labels.assignToAll}</span>
        </label>

        {!form?.assignToAll && Array.isArray(employees) && (
          <select
            name="assignedTo"
            value={form?.assignedTo || ""}
            onChange={onChange}
            className={styles.select}
            required
          >
            <option value="">{effective.placeholders.selectEmployee}</option>
            {employees.map((emp) => (
              <option key={emp._id} value={emp._id}>
                {emp.name}{" "}
                {emp.role === "Manager"
                  ? ` (${t.navbar?.manager || "Manager"})`
                  : ""}
              </option>
            ))}
          </select>
        )}

        <button type="submit" disabled={loading} className={styles.button}>
          {loading && <div className={styles.spinner} />}
          {loading ? effective.buttons.assigning : effective.buttons.assignTask}
        </button>
      </form>

      {success && <div className={styles.messageSuccess}>{success}</div>}
      {error && <div className={styles.messageError}>{error}</div>}
    </div>
  );
};

export default TaskForm;
