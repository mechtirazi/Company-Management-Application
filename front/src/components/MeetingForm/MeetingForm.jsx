import React from "react";
import styles from "./MeetingForm.module.css";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";

const MeetingForm = ({
  form,
  departments = [],
  teams = [],
  formError,
  formSuccess,
  formLoading,
  handleFormChange,
  handleFormSubmit,
  departmentManager,
  departmentEmployees,
}) => {
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;

  return (
    <div
      className={styles["meeting-form-container"]}
      dir={settings?.language === "ar" ? "rtl" : "ltr"}
    >
      <h3 className={styles["form-title"]}>
        {t.meetingForm?.title || "Schedule a Meeting"}
      </h3>

      <form onSubmit={handleFormSubmit} className={styles["meeting-form"]}>
        <div className={styles["form-grid"]}>
          {/* Title */}
          <div className={styles["form-group"]}>
            <label className={styles["form-label"]}>
              {t.meetingForm?.labels?.title || "Title"}
            </label>
            <input
              type="text"
              name="title"
              placeholder={
                t.meetingForm?.placeholders?.enterTitle ||
                "Enter meeting title"
              }
              value={form.title}
              onChange={handleFormChange}
              required
              className={styles["form-input"]}
            />
          </div>

          {/* Date & Time */}
          <div className={styles["form-group"]}>
            <label className={styles["form-label"]}>
              {t.meetingForm?.labels?.dateTime || "Date & Time"}
            </label>
            <input
              type="datetime-local"
              name="date"
              value={form.date}
              onChange={handleFormChange}
              required
              className={styles["form-input"]}
              min={new Date().toISOString().slice(0, 16)}
            />
          </div>

          {/* Department */}
          <div className={styles["form-group"]}>
            <label className={styles["form-label"]}>
              {t.meetingForm?.labels?.department || "Department"}
            </label>
            <select
              name="department"
              value={form.department || ""}
              onChange={handleFormChange}
              required
              className={styles["form-select"]}
            >
              <option value="">
                {t.meetingForm?.placeholders?.selectDepartment ||
                  "Select a department"}
              </option>
              {departments.map((dept) => (
                <option key={dept._id} value={dept._id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          {/* Manager */}
          <div className={styles["form-group"]}>
            <label className={styles["form-label"]}>
              {t.meetingForm?.labels?.manager || "Manager"}
            </label>
            <div
              className={styles["form-input"]}
              style={{
                minHeight: "38px",
                display: "flex",
                alignItems: "center",
                background: "#f5f5f5",
                borderRadius: "4px",
                padding: "0 10px",
              }}
            >
              {form.department && departmentManager ? (
                <span>{departmentManager.name}</span>
              ) : (
                <span style={{ color: "#888" }}>
                  {t.meetingForm?.noManagerSelected ||
                    "Select a department to show its manager"}
                </span>
              )}
            </div>
          </div>

          {/* Team */}
          <div className={styles["form-group"]}>
            <label className={styles["form-label"]}>
              {t.meetingForm?.labels?.team || "Team"}
            </label>
            <select
              name="team"
              value={form.team}
              onChange={handleFormChange}
              className={styles["form-select"]}
              disabled={!form.department}
            >
              <option value="">
                {t.meetingForm?.placeholders?.selectTeam ||
                  "Select a team (optional)"}
              </option>
              {teams
                .filter((team) => team.department?._id === form.department)
                .map((team) => (
                  <option key={team._id} value={team._id}>
                    {team.name}
                  </option>
                ))}
            </select>
          </div>

          {/* Participants */}
          <div className={styles["form-group"]}>
            <label className={styles["form-label"]}>
              {t.meetingForm?.labels?.participants || "Participants"}
            </label>
            <select
              name="participants"
              multiple
              value={form.participants}
              onChange={handleFormChange}
              required
              className={styles["form-select"]}
              disabled={!form.department}
            >
              <option disabled value="">
                {t.meetingForm?.placeholders?.selectParticipants ||
                  "Select participants"}
              </option>

              {form.department && departmentEmployees && departmentEmployees.length > 0
                ? departmentEmployees.map((emp) => (
                    <option key={emp._id} value={emp._id}>
                      {emp.name} (
                      {emp.email || t.meetingForm?.labels?.manager || "no email"})
                    </option>
                  ))
                : null}
            </select>
            <div className={styles["form-help"]}>
              {t.meetingForm?.helpText}
            </div>
          </div>

          {/* Description */}
          <div className={`${styles["form-group"]} ${styles["full-width"]}`}>
            <label className={styles["form-label"]}>
              {t.meetingForm?.labels?.description || "Description"}
            </label>
            <textarea
              name="description"
              placeholder={
                t.meetingForm?.placeholders?.enterTitle ||
                "Enter meeting description"
              }
              value={form.description}
              onChange={handleFormChange}
              className={styles["form-textarea"]}
              rows="3"
            />
          </div>

          {/* Submit */}
          <div className={`${styles["form-group"]} ${styles["full-width"]}`}>
            <button
              type="submit"
              disabled={formLoading}
              className={`${styles["btn"]} ${styles["btn-primary"]}`}
            >
              {formLoading ? (
                <>
                  <div className={styles["loading-spinner-small"]}></div>
                  {t.meetingForm?.scheduling || "Scheduling..."}
                </>
              ) : (
                t.meetingForm?.scheduleButton || "Schedule Meeting"
              )}
            </button>
          </div>
        </div>
      </form>

      {formError && <div className={styles["error-message"]}>{formError}</div>}
      {formSuccess && <div className={styles["success-message"]}>{formSuccess}</div>}
    </div>
  );
};

export default MeetingForm;
