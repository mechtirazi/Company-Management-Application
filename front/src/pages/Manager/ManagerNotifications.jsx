import React, { useEffect, useState, useContext } from "react";
import ManagerMainLayout from "../../layouts/ManagerMainLayout/ManagerMainLayout";
import { AuthContext } from "../../context/auth/AuthContext";
import NotificationForm from "../../components/Notification/NotificationForm";
import NotificationTable from "../../components/Notification/NotificationTable";
import TRANSLATIONS from "../../utils/translations";
import { useSettings } from "../../context/SettingsContext";
import {
  fetchTasks,
  fetchEmployees,
  fetchNotifications,
  sendNotification,
  deleteNotification,
} from "../../api/notifications";

const ManagerNotifications = () => {
  const { token } = useContext(AuthContext);
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;
  const labels = t.managerNotifications || {}; 

  const [employees, setEmployees] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [form, setForm] = useState({ title: "", body: "", assignedTo: "" });
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // ...existing code...

  useEffect(() => {
    const decodeManagerId = () => {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        return payload.id || payload._id || "";
      } catch {
        return "";
      }
    };

    const fetchData = async () => {
      setLoading(true);
      try {
        const managerId = decodeManagerId();
        const adminTasks = await fetchTasks(token, managerId);
        // Removed setTasks(adminTasks) since 'tasks' is unused

        const managerDept = adminTasks[0]?.department || "";
        const empList = await fetchEmployees(token, managerDept);
        setEmployees(empList);

        const notifData = await fetchNotifications(token);
        setNotifications(notifData);
      } catch {
        setError(t.managerNotifications?.sendError || "Failed to send notification.");
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchData();
  }, [token, settings?.language]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess("");
    setError("");
    try {
      await sendNotification(token, {
        title: form.title,
        body: form.body,
        audience: "Specific",
        userId: form.assignedTo,
      });
      setSuccess(t.managerNotifications?.sentSuccess || "Notification sent successfully.");
      setForm({ title: "", body: "", assignedTo: "" });
      const notifData = await fetchNotifications(token);
      setNotifications(notifData);
    } catch {
      setError(t.managerNotifications?.sendError || "Failed to send notification.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t.managerNotifications?.confirmDelete || "Are you sure you want to delete this notification?")) return;
    try {
      await deleteNotification(token, id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch {
      setError(t.managerNotifications?.deleteError || "Failed to delete notification.");
    }
  }; 

  return (
    <ManagerMainLayout>
      <div
        style={{
          display: "grid",
          gap: "32px",
          gridTemplateColumns: "1fr 1fr",
          padding: "32px",
        }}
      >
        <NotificationForm
          form={form}
          employees={employees}
          loading={loading}
          labels={t.managerNotifications}
          onChange={handleChange}
          onSubmit={handleSubmit}
          success={success}
          error={error}
        />
        <NotificationTable
          notifications={notifications}
          loading={loading}
          labels={t.managerNotifications}
          onDelete={handleDelete}
        />
      </div>
    </ManagerMainLayout>
  );
};

export default ManagerNotifications;
