import React, { useState, useEffect } from "react";
import MainLayout from "../../layouts/MainLayout/MainLayout";
import UserTable from "../../components/Users/UserTable";
import UserForm from "../../components/Users/UserForm";
import styles from "./Users.module.css";
import {
  fetchUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../../api/users";
import { fetchDepartments } from "../../api/departments";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [userData, setUserData] = useState({
    name: "",
    email: "",
    password: "",
    role: "Employee",
    department: "",
    team: "",
  });
  const [editingUser, setEditingUser] = useState(null);
  const [search, setSearch] = useState("");

  const loadUsers = async () => setUsers(await fetchUsers());
  const loadDepartments = async () => setDepartments(await fetchDepartments());

  useEffect(() => {
    loadUsers();
    loadDepartments();
  }, []);

  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;

  const handleSubmit = async () => {
    try {
      if (editingUser) {
        await updateUser(editingUser._id, userData);
        setEditingUser(null);
      } else {
        await createUser(userData);
      }
      setUserData({
        name: "",
        email: "",
        password: "",
        role: "Employee",
        department: "",
        team: "",
      });
      loadUsers();
    } catch (err) {
      console.error(err);
      alert(t.users?.operationFailed || "Operation failed.");
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setUserData({ ...user, password: "" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t.users?.confirmDelete || "Are you sure?")) return;
    await deleteUser(id);
    loadUsers();
  };

  const filteredUsers = users.filter((u) =>
    [
      u.name,
      u.role,
      departments.find((d) => d._id === u.department)?.name || "",
    ].some((val) => val?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <MainLayout>
      <div className={styles.container} dir={settings?.language === "ar" ? "rtl" : "ltr"}>
        <header className={styles.header}>
          <h1 className={styles.title}>{t.users?.title || "User Management"}</h1>
          <p className={styles.subtitle}>{t.users?.subtitle || "Manage system users and their roles"}</p>
        </header>

        <div className={styles.content}>
          <input
            className={styles.searchInput}
            placeholder={t.users?.searchPlaceholder || "Search users by name, role, or department..."}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className={styles.grid}>
            <div className={styles.tableWrapper}>
              <UserTable
                users={filteredUsers}
                departments={departments}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            </div>

            <div className={styles.formSection}>
              <div className={styles.formHeader}>
                <h2 className={styles.formTitle}>
                  {editingUser ? (t.users?.editUser || "Edit User") : (t.users?.addUser || "Add New User")}
                  <span className={styles.userCount}>
                    {filteredUsers.length} {filteredUsers.length === 1 ? (t.users?.userSingle || "user") : (t.users?.userPlural || "users")}
                  </span>
                </h2>
              </div>
              <UserForm
                userData={userData}
                setUserData={setUserData}
                onSubmit={handleSubmit}
                onCancel={() => {
                  setEditingUser(null);
                  setUserData({
                    name: "",
                    email: "",
                    password: "",
                    role: "Employee",
                    department: "",
                    team: "",
                  });
                }}
                isEditing={!!editingUser}
                departments={departments}
              />
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Users;