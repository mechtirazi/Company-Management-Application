// src/pages/Departments/Departments.jsx
import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/auth/AuthContext"; // adjust path to your auth context file
import MainLayout from "../../layouts/MainLayout/MainLayout"; // adjust path if needed

import DepartmentTable from "../../components/Department/DepartmentTable";
import DepartmentForm from "../../components/Department/DepartmentForm";
import DepartmentFilter from "../../components/Department/DepartmentFilter";
import SuccessMessage from "../../components/SuccessMessage";
import ErrorMessage from "../../components/ErrorMessage";

import useDepartments from "../../hooks/useDepartment";
import styles from "./Departments.module.css";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";

export default function Departments() {
  const { token } = useContext(AuthContext);
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;
  const {
    departments,
    managers,
    employees,
    loading,
    error,
    formLoading,
    formError,
    editLoading,
    editError,
    successMsg,
    handleCreate,
    handleUpdate,
    handleDelete,
  } = useDepartments(token);

  const [form, setForm] = useState({ name: "", managerId: "" });
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", managerId: "" });
  const [page, setPage] = useState(1);
  const [rowsPerPage] = useState(5);
  const [filterName, setFilterName] = useState("");
  const navigate = useNavigate();

  // handlers for forms (kept same behavior)
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.managerId) {
      // local quick validation — also handled in hook
      return;
    }
    await handleCreate({ name: form.name, managerId: form.managerId });
    setForm({ name: "", managerId: "" });
  };

  // edit handlers
  const handleEditClick = (dept) => {
    setEditId(dept._id);
    setEditForm({
      name: dept.name,
      managerId: dept.managerId || (dept.manager ? dept.manager._id : ""),
    });
  };

  const handleEditFormChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditFormSubmit = async (e) => {
    e.preventDefault();
    if (!editForm.name || !editForm.managerId) return;
    await handleUpdate(editId, {
      name: editForm.name,
      managerId: editForm.managerId,
    });
    setEditId(null);
  };

  // pagination + filtering derived values
  const filtered = (departments || []).filter((dept) =>
    dept.name.toLowerCase().includes(filterName.toLowerCase())
  );

  return (
    <MainLayout>
      <div className={styles.pageWrapper} dir={settings?.language === "ar" ? "rtl" : "ltr"}>
        <div className={styles.header}>
          <h1 className={styles.title}>{t.navbar?.departments || "Departments"}</h1>
          <p className={styles.subtitle}>{t.departmentsSubtitle}</p>
        </div>

        <div className={styles.content}>
          <DepartmentForm
            form={form}
            managers={managers}
            formError={formError}
            formLoading={formLoading}
            handleFormChange={handleFormChange}
            handleFormSubmit={handleFormSubmit}
          />

          {successMsg && <SuccessMessage>{successMsg}</SuccessMessage>}
          {error && <ErrorMessage>{error}</ErrorMessage>}

          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>{t.departmentList}</h2>
              <DepartmentFilter
                filterName={filterName}
                setFilterName={setFilterName}
                setPage={setPage}
              />
            </div>

            {loading ? (
              <div className={styles.loadingState}>
                <div className={styles.loadingSpinner} />
                {t.loadingDepartments}
              </div>
            ) : error ? (
              <ErrorMessage>{error}</ErrorMessage>
            ) : (
              <DepartmentTable
                departments={filtered.slice(
                  (page - 1) * rowsPerPage,
                  page * rowsPerPage
                )}
                managers={managers || []}
                employees={employees || []}
                editId={editId}
                editForm={editForm}
                editError={editError}
                editLoading={editLoading}
                handleEditClick={handleEditClick}
                handleEditFormChange={handleEditFormChange}
                handleEditFormSubmit={handleEditFormSubmit}
                setEditId={setEditId}
                handleDelete={handleDelete}
                navigate={navigate}
                page={page}
                setPage={setPage}
                total={filtered.length}
                rowsPerPage={rowsPerPage}
              />
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
