import React from "react";
import styles from "./MeetingEditForm.module.css";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";

const MeetingEditForm = ({
  editForm,
  departments,
  //managers,
  teams,
  users,
  editError,
  editSuccess,
  editLoading,
  handleEditFormChange,
  handleEditFormSubmit,
  setEditId,
  disabledFields = [],
}) => {
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;
  // Normalize IDs helper
  const normalizeId = (v) => {
    if (!v) return null;
    if (typeof v === "string") return v;
    if (typeof v === "object") return v._id || v.id || v.$oid || null;
    return null;
  };

  // Selected department and its manager
  const targetDeptId = normalizeId(editForm.department);
  const selectedDepartment = departments?.find(
    (dep) =>
      normalizeId(dep) === targetDeptId || normalizeId(dep._id) === targetDeptId
  );
  const departmentManager = selectedDepartment?.manager || null;

  // Employees in the selected department
  const departmentEmployees = targetDeptId
    ? users.filter((u) => {
        const userDeptId =
          normalizeId(u.department) || normalizeId(u.departmentId);
        return userDeptId === targetDeptId;
      })
    : [];

  return (
    <div className={styles.wrapper} dir={settings?.language === "ar" ? "rtl" : "ltr"}>
      <h3 className={styles.title}>{t.meetingEditForm?.title || "Edit Meeting"}</h3>

      <form className={styles.form} onSubmit={handleEditFormSubmit}>
        {/* Title */}
        <label>
          {t.meetingEditForm?.labels?.title || "Title"}
          <input
            type="text"
            name="title"
            value={editForm.title}
            onChange={handleEditFormChange}
            required
            disabled={disabledFields.includes("title")}
          />
        </label>

        {/* Date */}
        <label>
          {t.meetingEditForm?.labels?.dateTime || "Date & Time"}
          <input
            type="datetime-local"
            name="date"
            value={editForm.date}
            onChange={handleEditFormChange}
            required
            min={new Date().toISOString().slice(0, 16)}
            disabled={disabledFields.includes("date")}
          />
        </label>

        {/* Department */}
        <label>
          {t.meetingEditForm?.labels?.department || "Department"}
          <select
            name="department"
            value={editForm.department || ""}
            onChange={handleEditFormChange}
            required
            disabled={true} // always disabled in edit form
          >
            {departments.map((dept) => (
              <option key={dept._id} value={dept._id}>
                {dept.name}
              </option>
            ))}
          </select>
        </label>

        {/* Manager */}
        <label>
          {t.meetingEditForm?.labels?.manager || "Manager"}
          <div
            style={{
              minHeight: "38px",
              display: "flex",
              alignItems: "center",
              background: "#f5f5f5",
              borderRadius: "4px",
              padding: "0 10px",
            }}
          >
            {departmentManager ? (
              <span>{departmentManager.name}</span>
            ) : (
              <span style={{ color: "#888" }}>
                {t.meetingEditForm?.noManagerText || "Select a department to view the manager"}
              </span>
            )}
          </div>
        </label>

        {/* Team */}
        <label>
          Team
          <select
            name="team"
            value={editForm.team}
            onChange={handleEditFormChange}
            disabled={disabledFields.includes("team") || !editForm.department}
          >
            <option value="">Select a team (optional)</option>
            {teams
              .filter((team) => normalizeId(team.department) === targetDeptId)
              .map((team) => (
                <option key={team._id} value={team._id}>
                  {team.name}
                </option>
              ))}
          </select>
        </label>

        {/* Participants */}
        <label>
          {t.meetingEditForm?.labels?.participants || "Participants"}
          <select
            name="participants"
            multiple
            value={editForm.participants}
            onChange={handleEditFormChange}
            required
            disabled={!editForm.department}
            className={styles.multiSelect}
          >
            <option disabled value="">{t.meetingEditForm?.selectParticipants || "Select participants"}</option>
            {departmentEmployees.map((emp) => (
              <option key={emp._id} value={emp._id}>
                {emp.name} ({emp.email || "no email"})
              </option>
            ))}
          </select>
          <span className={styles.helpText}>{t.meetingEditForm?.helpText}</span>
        </label>

        {/* Description */}
        <label>
          Description
          <input
            type="text"
            name="description"
            value={editForm.description}
            onChange={handleEditFormChange}
            disabled={disabledFields.includes("description")}
          />
        </label>

        {/* Buttons */}
        <div className={styles.buttons}>
          <button
            type="submit"
            className={styles.updateBtn}
            disabled={editLoading}
          >
            {editLoading ? (t.meetingEditForm?.updating || "Updating...") : (t.meetingEditForm?.updateButton || "Update")}
          </button>
          <button
            type="button"
            className={styles.cancelBtn}
            onClick={() => setEditId(null)}
          >
            {t.meetingEditForm?.cancel || "Cancel"}
          </button>
        </div>
      </form>

      {editError && <p className={styles.error}>{editError}</p>}
      {editSuccess && <p className={styles.success}>{editSuccess}</p>}
    </div>
  );
};

export default MeetingEditForm;
