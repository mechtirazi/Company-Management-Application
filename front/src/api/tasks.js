import { apiRequest } from "../utils/api";

export const taskAPI = {
  // Get all tasks
  getTasks: (token) => apiRequest("/tasks", "GET", null, token),

  // Get current user's tasks
  getMyTasks: (token) => apiRequest("/my-tasks", "GET", null, token),

  // Get tasks created by the current manager/admin
  // Uses the same /tasks endpoint but backend filters for current user if they're a manager
  getManagerTasks: (token) => apiRequest("/tasks", "GET", null, token),

  // Create new task
  addTask: (data, token) => apiRequest("/tasks", "POST", data, token),

  // Update entire task
  updateTask: (id, data, token) =>
    apiRequest(`/tasks/${id}`, "PUT", data, token),

  // Update only task status
  updateTaskStatus: (id, status, token) =>
    apiRequest(`/tasks/${id}/status`, "PUT", { status }, token),

  // Delete task
  deleteTask: (id, token) => apiRequest(`/tasks/${id}`, "DELETE", null, token),
};

export default taskAPI;
