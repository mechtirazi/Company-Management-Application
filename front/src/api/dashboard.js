// src/api/dashboard.js
import { apiRequest } from "../utils/api";

export function fetchDashboardData(token) {
  return Promise.all([
    apiRequest("/departments", "GET", null, token),
    apiRequest("/admin/users", "GET", null, token),
    apiRequest("/tasks", "GET", null, token),
    apiRequest("/meetings", "GET", null, token),
    apiRequest("/logs", "GET", null, token),
  ]);
}
