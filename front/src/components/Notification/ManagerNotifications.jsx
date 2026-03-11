import React, { useEffect, useState, useContext } from "react";
import ManagerMainLayout from "../components/ManagerMainLayout";
import { AuthContext } from "../../context/auth/AuthContext";
import NotificationForm from "../components/NotificationForm";
import NotificationTable from "../components/NotificationTable";
import { LABELS, getLang } from "../utils/labels";
import {
  fetchTasks,
  fetchEmployees,
  fetchNotifications,
  sendNotification,
  deleteNotification,
} from "../api/notifications";

const ManagerNotifications = () => {
  const { token } = useContext(AuthContext);
  const [lang, setLang] = useState(getLang());
  const labels = LABELS[lang];

  const handleLanguageChange = (newLang) => {
    localStorage.setItem("lang", newLang);
    setLang(newLang);
  };

  const [employees, setEmployees] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [form, setForm] = useState({ title: "", body: "", assignedTo: "" });
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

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
        // Get tasks just to extract department
        const allTasks = await fetchTasks(token, managerId);

        // Get employees for the department from the first task
        const users = await fetchEmployees(
          token,
          allTasks[0]?.department || ""
        );
        setEmployees(users);

        // Get notifications
        const notifData = await fetchNotifications(token);
        setNotifications(notifData);

        setError("");
      } catch {
        setError(labels.sendError);
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchData();
  }, [token, lang, labels.sendError]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess("");
    setError("");
    setLoading(true);
    try {
      await sendNotification(token, {
        title: form.title,
        body: form.body,
        audience: "Specific",
        userId: form.assignedTo,
      });
      setSuccess(labels.sentSuccess);
      setForm({ title: "", body: "", assignedTo: "" });
      const notifData = await fetchNotifications(token);
      setNotifications(notifData);
    } catch {
      setError(labels.sendError);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(labels.confirmDelete)) return;
    try {
      await deleteNotification(token, id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch {
      setError(labels.deleteError);
    }
  };

  return (
    <ManagerMainLayout>
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "10px",
            marginBottom: "20px",
          }}
        >
          <button
            onClick={() => handleLanguageChange("en")}
            style={{ fontWeight: lang === "en" ? "bold" : "normal" }}
          >
            English
          </button>
          <button
            onClick={() => handleLanguageChange("fr")}
            style={{ fontWeight: lang === "fr" ? "bold" : "normal" }}
          >
            Français
          </button>
          <button
            onClick={() => handleLanguageChange("ar")}
            style={{ fontWeight: lang === "ar" ? "bold" : "normal" }}
          >
            العربية
          </button>
        </div>
        <h1>{labels.title}</h1>
        {error && (
          <div style={{ color: "red", marginBottom: "10px" }}>{error}</div>
        )}
        {success && (
          <div style={{ color: "green", marginBottom: "10px" }}>{success}</div>
        )}
        <NotificationForm
          form={form}
          employees={employees}
          loading={loading}
          labels={labels}
          onChange={handleChange}
          onSubmit={handleSubmit}
        />
        <NotificationTable
          notifications={notifications}
          loading={loading}
          labels={labels}
          onDelete={handleDelete}
        />
      </div>
    </ManagerMainLayout>
  );
};

export default ManagerNotifications;
