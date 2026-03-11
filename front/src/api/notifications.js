// src/api/notifications.js
import { apiRequest } from "../utils/api";

export const fetchTasks = (token, managerId) =>
  apiRequest("/tasks", "GET", null, token).then((data) =>
    data.filter(
      (t) => t.assignedTo?._id === managerId && t.assignedBy?.role === "Admin"
    )
  );

export const fetchEmployees = (token, department) =>
  apiRequest("/admin/users", "GET", null, token).then((users) =>
    users.filter((u) => u.role === "Employee" && u.department === department)
  );

export const fetchNotifications = (token) =>
  apiRequest("/notifications", "GET", null, token);

export const sendNotification = (token, payload) =>
  apiRequest("/notifications", "POST", payload, token);

export const deleteNotification = (token, id) =>
  apiRequest(`/notifications/${id}`, "DELETE", null, token);

export const getMyNotifications = (token) =>
  apiRequest("/notifications/my-notifications", "GET", null, token);

export const markNotificationRead = (token, id) =>
  apiRequest(`/notifications/${id}/read`, "PUT", null, token);
