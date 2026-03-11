import React, { useState, useEffect } from "react";
import MainLayout from "../../layouts/MainLayout/MainLayout";
import TRANSLATIONS from "../../utils/translations";
import { useSettings } from "../../context/SettingsContext";
import styles from "./Notifications.module.css";
import { apiRequest } from "../../utils/api";

import NotificationForm from "../../components/Notification/NotificationForm";
import NotificationsTable from "../../components/Notification/NotificationTable";
import {
  mapAudience,
  normalizeDepartments,
  normalizeUsers,
} from "../../utils/notifications";

const NOTIF_PATH = "/notifications";
const USER_PATH = "/admin/users";
const DEPT_PATH = "/departments";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [users, setUsers] = useState([]);
  const [_departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingNotif, setEditingNotif] = useState(null);
  const [formData, setFormData] = useState({
    // Simplified audience control: sendToAll true -> broadcast; false -> specific user
    sendToAll: true,
    specificUser: "",
    title: "",
    body: "",
    department: "",
  });
  const [successMsg, setSuccessMsg] = useState("");
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings.language];

  const fetchData = React.useCallback(async () => {
    setLoading(true);
    try {
      const [notifRes, userRes, deptRes] = await Promise.all([
        apiRequest(NOTIF_PATH, "GET"),
        apiRequest(USER_PATH, "GET"),
        apiRequest(DEPT_PATH, "GET"),
      ]);
      setNotifications(notifRes || []);
      setUsers(normalizeUsers(userRes || []));
      setDepartments(normalizeDepartments(deptRes || []));
    } catch (err) {
      setError(err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSubmit = async () => {
    const payload = {
      ...formData,
      audience: mapAudience(formData.sendToAll ? "All users" : "Specific User"),
      userId: formData.sendToAll ? null : formData.specificUser || null,
      ...(formData.department ? { department: formData.department } : {}),
    };
    // remove debug logging in production
    try {
      if (editingNotif) {
        await apiRequest(`${NOTIF_PATH}/${editingNotif._id}`, "PUT", payload);
        setEditingNotif(null);
      } else {
        await apiRequest(NOTIF_PATH, "POST", payload);
      }
      // show success message briefly
      setSuccessMsg("Notification sent successfully.");
      setTimeout(() => setSuccessMsg(""), 3000);
      setFormData({
        sendToAll: true,
        specificUser: "",
        title: "",
        body: "",
        department: "",
      });
      fetchData();
      setError("");
    } catch (err) {
      setError(err.response?.data || err.message);
    }
  };

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        t.deleteNotificationConfirm || "Delete this notification?"
      )
    )
      return;
    try {
      await apiRequest(`${NOTIF_PATH}/${id}`, "DELETE");
      fetchData();
      setError("");
    } catch (err) {
      setError(err.response?.data || err.message);
    }
  };

  const handleEdit = (notif) => {
    setEditingNotif(notif);
    const isAll =
      notif &&
      notif.audience &&
      String(notif.audience).toLowerCase().includes("all");
    setFormData({
      _id: notif._id,
      sendToAll: !!isAll,
      department: notif.department || "",
      specificUser: notif.userId || notif.specificUser || "",
      title: notif.title || "",
      body: notif.body || notif.message || "",
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    // If admin selects a specific user, automatically set audience to "Specific User"
    if (name === "sendToAll") {
      // value may be boolean here (from checkbox change handler) or string
      const booleanValue = value === true || value === "true" || value === "on";
      setFormData({ ...formData, sendToAll: booleanValue });
      return;
    }
    setFormData({ ...formData, [name]: value });
  };

  return (
    <MainLayout>
      <div className={styles.container}>
        <h1 className={styles.title}>
          {t.managerNotifications?.title || "Notifications Management"}
        </h1>
        <p className={styles.subtitle}>
          {t.managerNotifications?.sendNotification ||
            "Send and manage notifications"}
        </p>

        {error && <div className={styles.errorBox}>{error}</div>}

        <div className={styles.grid}>
          {loading ? (
            <div className={styles.loading}>Loading notifications...</div>
          ) : (
            <NotificationsTable
              notifications={notifications}
              users={users}
              onEdit={handleEdit}
              onDelete={handleDelete}
              labels={{
                notifications:
                  t.managerNotifications?.notifications || "Notifications",
                titleLabel: t.managerNotifications?.titleLabel || "Title",
                body: t.managerNotifications?.body || "Body",
                actions: t.managerNotifications?.actions || "Actions",
                delete: t.managerNotifications?.delete || "Delete",
                loading: t.managerNotifications?.loading || "Loading...",
                noNotifications:
                  t.managerNotifications?.noNotifications ||
                  "No notifications.",
              }}
            />
          )}

          <NotificationForm
            form={formData}
            employees={users}
            success={successMsg}
            labels={{
              sendNotification:
                t.managerNotifications?.sendNotification || "Send Notification",
              titleLabel: t.managerNotifications?.titleLabel || "Title",
              body: t.managerNotifications?.body || "Body",
              employee: t.managerNotifications?.employee || "Employee",
              selectEmployee:
                t.managerNotifications?.selectEmployee || "Select employee",
              sending: t.managerNotifications?.sending || "Sending...",
            }}
            loading={loading}
            onChange={handleChange}
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
            error={error}
          />
        </div>
      </div>
    </MainLayout>
  );
};

export default Notifications;
