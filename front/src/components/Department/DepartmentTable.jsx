import React from "react";
import styles from "./DepartmentTable.module.css";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";

const DepartmentTable = ({
  departments = [],
  managers = [],
  employees = [],
  editId,
  editForm = {},
  editError,
  editLoading,
  handleEditClick,
  handleEditFormChange,
  handleEditFormSubmit,
  setEditId,
  handleDelete,
  navigate,
  page = 1,
  setPage,
  total = 0,
  rowsPerPage = 5,
}) => {
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;

  const totalPages = rowsPerPage
    ? Math.max(1, Math.ceil(total / rowsPerPage))
    : 1;

  // Helper: count employees for each department
  const getEmployeeCount = (deptId) => {
    if (!Array.isArray(employees)) return 0;
    return employees.filter((emp) => emp?.department === deptId).length;
  };

  if (!departments || departments.length === 0) {
    return <div className={styles.noData}>{t.deptTable.noData}</div>;
  }

  return (
    <>
      <table className={styles.departmentsTable}>
        <thead>
          <tr>
            <th>{t.deptTable.headers.name}</th>
            <th>{t.deptTable.headers.manager}</th>
            <th>{t.deptTable.headers.employees}</th>
            <th>{t.deptTable.headers.actions}</th>
          </tr>
        </thead>
        <tbody>
          {departments.map((dept) => (
            <React.Fragment key={dept._id}>
              {editId === dept._id ? (
                <tr>
                  <td colSpan={4}>
                    <form
                      className={styles.editDepartmentForm}
                      onSubmit={handleEditFormSubmit}
                    >
                      <input
                        type="text"
                        name="name"
                        placeholder={t.deptTable.placeholders.departmentName}
                        value={editForm?.name || ""}
                        onChange={handleEditFormChange}
                        required
                      />
                      <select
                        name="managerId"
                        value={editForm?.managerId || ""}
                        onChange={handleEditFormChange}
                        required
                      >
                        <option value="">
                          {t.deptTable.placeholders.assignManager}
                        </option>
                        {(managers || []).map((mgr) => (
                          <option key={mgr._id} value={mgr._id}>
                            {mgr.name}
                          </option>
                        ))}
                      </select>
                      <button type="submit" disabled={editLoading}>
                        {editLoading
                          ? t.deptTable.buttons.saving
                          : t.deptTable.buttons.save}
                      </button>
                      <button type="button" onClick={() => setEditId(null)}>
                        {t.deptTable.buttons.cancel}
                      </button>
                      {editError && <p className={styles.error}>{editError}</p>}
                    </form>
                  </td>
                </tr>
              ) : (
                <tr>
                  <td>{dept.name}</td>
                  <td>{dept.manager ? dept.manager.name : t.deptTable.unassigned}</td>
                  <td>{getEmployeeCount(dept._id)}</td>
                  <td>
                    <div className={styles.actionButtons}>
                      <button
                        className={styles.viewBtn}
                        onClick={() => navigate?.(`/departments/${dept._id}`)}
                      >
                        {"View"}
                      </button>
                      <button
                        className={styles.controlBtn}
                        onClick={() => handleEditClick(dept)}
                      >
                        edit
                      </button>
                      <button
                        className={styles.deleteBtn}
                        onClick={() => handleDelete && handleDelete(dept._id)}
                      >
                        delete
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>

      <div className={styles.pagination}>
        <button
          onClick={() => setPage(Math.max(1, page - 1))}
          disabled={page === 1}
        >
          previous
        </button>
        <span>
          {"pageof"
            .replace("{page}", String(page))
            .replace("{totalPages}", String(totalPages))}
        </span>
        <button
          onClick={() => setPage(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
        >
          next
        </button>
      </div>
    </>
  );
};

export default DepartmentTable;
