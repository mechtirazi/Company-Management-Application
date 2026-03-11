// src/api/Manager.js
import { apiRequest } from "../utils/api";

export const fetchManagerData = async (token, signal = null) => {
  const [usersRes, tasksRes, notifRes] = await Promise.all([
    apiRequest("/admin/users", "GET", null, token, signal),
    apiRequest("/tasks", "GET", null, token, signal),
    apiRequest("/notifications", "GET", null, token, signal),
  ]);

  return {
    users: usersRes,
    tasks: tasksRes,
    notifications: notifRes,
  };
};

export const updateTaskStatus = async (taskId, newStatus, token) => {
  return apiRequest(
    `/tasks/${taskId}/status`,
    "PUT",
    { status: newStatus },
    token
  );
};
