import React from "react";
import ErrorMessage from "../ErrorMessage.jsx";
import styles from "./DepartmentForm.module.css";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";

const DepartmentForm = ({
  form,
  managers = [],
  formError,
  formLoading,
  handleFormChange,
  handleFormSubmit,
}) => {
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;

  return (
    <div className={styles.card} dir={settings?.language === "ar" ? "rtl" : "ltr"}>
      <h2 className={styles.cardTitle}>{t.deptForm?.title || "Create New Department"}</h2>

      <form className={styles.form} onSubmit={handleFormSubmit}>
        <div className={styles.formRow}>
          {/* Department name input */}
          <div className={styles.formGroup}>
            <input
              type="text"
              name="name"
              placeholder={t.deptForm?.placeholders?.departmentName || "Department Name"}
              value={form.name}
              onChange={handleFormChange}
              className={styles.formInput}
              required
            />
          </div>

          {/* Manager selection */}
          <div className={styles.formGroup}>
            <select
              name="managerId"
              value={form.managerId}
              onChange={handleFormChange}
              className={styles.formSelect}
              required
            >
              <option value="">{t.deptForm?.placeholders?.assignManager || "Assign Manager"}</option>
              {managers.map((mgr) => (
                <option key={mgr._id} value={mgr._id}>
                  {mgr.name}
                </option>
              ))}
            </select>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            className={styles.submitButton}
            disabled={formLoading}
          >
            {formLoading ? (t.deptForm?.buttons?.creating || "Creating...") : (t.deptForm?.buttons?.create || "Create Department")}
          </button>
        </div>

        {formError && <ErrorMessage>{formError}</ErrorMessage>}
      </form>
    </div>
  );
};

export default DepartmentForm;
