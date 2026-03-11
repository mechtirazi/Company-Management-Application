import React from "react";
import styles from "./UserForm.module.css";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";

const UserForm = ({
  userData,
  setUserData,
  onSubmit,
  onCancel,
  isEditing,
  departments = [],
}) => {
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;

  const handleChange = (field, value) => {
    setUserData({ ...userData, [field]: value });
  };

  const canSubmit = Boolean(
    userData.name?.trim() &&
      userData.email?.trim() &&
      userData.role &&
      (isEditing ? true : userData.password?.trim())
  );

  return (
    <form
      className={styles.form}
      dir={settings?.language === "ar" ? "rtl" : "ltr"}
      onSubmit={(e) => {
        e.preventDefault();
        if (typeof onSubmit === "function") onSubmit();
      }}
    >
      {["name", "email", "password"].map((field) => (
        <div key={field}>
          <label>
            {field === "password" && isEditing
              ? t.userForm?.labels?.newPassword || "New Password"
              : t.userForm?.labels?.[field] || field}
          </label>
          <input
            type={field === "password" ? "password" : "text"}
            value={userData[field]}
            onChange={(e) => handleChange(field, e.target.value)}
          />
        </div>
      ))}

      <div>
        <label>{t.userForm?.labels?.role || "Role"}</label>
        <select
          value={userData.role}
          onChange={(e) => handleChange("role", e.target.value)}
        >
          <option value="Admin">Admin</option>
          <option value="Manager">Manager</option>
          <option value="Employee">Employee</option>
        </select>
      </div>

      <div>
        <label>{t.userForm?.labels?.department || "Department"}</label>
        <select
          value={userData.department}
          onChange={(e) => handleChange("department", e.target.value)}
        >
          <option value="">
            {t.userForm?.placeholders?.selectDepartment || "Select department"}
          </option>
          {departments.map((d) => (
            <option key={d._id} value={d._id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label>{t.userForm?.labels?.team || "Team"}</label>
        <input
          value={userData.team}
          placeholder={t.userForm?.placeholders?.teamOptional || "Optional"}
          onChange={(e) => handleChange("team", e.target.value)}
        />
      </div>

      <div className={styles.buttons}>
        <button
          type="submit"
          disabled={!canSubmit}
          className={!canSubmit ? styles.submitDisabled : styles.submitEnabled}
        >
          {isEditing
            ? t.userForm?.buttons?.saveChanges || "Save Changes"
            : t.userForm?.buttons?.addUser || "Add User"}
        </button>
        {isEditing && (
          <button type="button" onClick={onCancel}>
            {t.userForm?.buttons?.cancel || "Cancel"}
          </button>
        )}
      </div>
    </form>
  );
};

export default UserForm;
