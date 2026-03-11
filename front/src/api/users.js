import { apiRequest } from "../utils/api";

// Admin user management
export const fetchUsers = (token) =>
  apiRequest("/admin/users", "GET", null, token);
export const createUser = (user, token) =>
  apiRequest("/admin/users", "POST", user, token);
export const updateUser = (id, user, token) =>
  apiRequest(`/admin/users/${id}`, "PUT", user, token);
export const deleteUser = (id, token) =>
  apiRequest(`/admin/users/${id}`, "DELETE", null, token);

// Regular user operations
export const getMe = (token) => apiRequest("/users/me", "GET", null, token);
export const getUsers = (token) => apiRequest("/users", "GET", null, token);
export const fetchManagers = (token) =>
  apiRequest("/users/managers", "GET", null, token);
export const changePassword = (payload, token) =>
  apiRequest("/users/change-password", "PUT", payload, token);
