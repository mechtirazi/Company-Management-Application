import { apiRequest } from "../utils/api";

/**
 * Unified Department Management API
 */

// Department CRUD operations
export const getDepartments = (token) =>
  apiRequest("/departments", "GET", null, token);

export const createDepartment = (payload, token) =>
  apiRequest("/departments", "POST", payload, token);

export const updateDepartment = (id, payload, token) =>
  apiRequest(`/departments/${id}`, "PUT", payload, token);

export const deleteDepartment = (id, token) =>
  apiRequest(`/departments/${id}`, "DELETE", null, token);

// Alias for getDepartments to maintain compatibility
export const fetchDepartments = getDepartments;

// Utility functions (moved from user API if needed)
export const getAdminUsers = (token) =>
  apiRequest("/admin/users", "GET", null, token);

export default {
  getDepartments,
  fetchDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getAdminUsers,
};
