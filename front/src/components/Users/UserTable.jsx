import React, { useEffect, useState } from "react";
import styles from "./UserTable.module.css";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";

const UserTable = ({ users, onEdit, onDelete }) => {
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;
  const [deptNames, setDeptNames] = useState({}); // cache: { [id]: name }

  useEffect(() => {
    // if no users, nothing to fetch
    if (!users || users.length === 0) return;

    // Unique department IDs from users
    const ids = [...new Set(users.map((u) => u.department).filter(Boolean))];

    // Filter only those we don't already have cached
    const missing = ids.filter((id) => !deptNames[id]);

    if (missing.length === 0) return;

    const token = localStorage.getItem("token");

    // Fire concurrent fetches for missing departments
    (async () => {
      const promises = missing.map(async (id) => {
        try {
          const res = await fetch(
            `http://localhost:5000/api/departments/${id}`,
            {
              headers: token ? { Authorization: `Bearer ${token}` } : undefined,
            }
          );
          if (!res.ok) throw new Error("fetch failed");
          const dep = await res.json();
          return dep && dep._id ? { id: dep._id, name: dep.name } : null;
        } catch {
          return null; // ignore failures per id
        }
      });

      const results = await Promise.all(promises);
      const newMap = {};
      results.forEach((r) => {
        if (r) newMap[r.id] = r.name;
      });

      if (Object.keys(newMap).length > 0) {
        setDeptNames((prev) => ({ ...prev, ...newMap }));
      }
    })();
    // Intentionally not adding deptNames to deps to avoid refetch loop.
    // We want this effect to run when `users` changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [users]);

  if (!users || users.length === 0) return <p>No users found.</p>;

  return (
    <table className={styles.table}>
      <thead>
        <tr>
          {(t.userTable?.headers || ["Name","Email","Role","Department","Team","Status","Actions"]).map((h) => (
            <th key={h}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {users.map((user) => {
          // handle cases where user.department might be object instead of id
          const depId =
            typeof user.department === "string"
              ? user.department
              : user.department?._id;
          const deptName = depId ? deptNames[depId] : user.department?.name;
          return (
            <tr key={user._id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
              <td>{deptName || (depId ? (t.userTable?.loadingDept || "Loading...") : "-")}</td>
              <td>{user.team || "-"}</td>
              <td>{user.status || "Active"}</td>
              <td>
                <button onClick={() => onEdit(user)}>{t.userTable?.actions?.edit || "Edit"}</button>
                <button onClick={() => onDelete(user._id)}>{t.userTable?.actions?.delete || "Delete"}</button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

export default UserTable;
