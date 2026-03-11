import { useState, useEffect } from "react";
import taskAPI from "../api/tasks";

export function useTasks(token) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [view, setView] = useState("my-tasks"); // "my-tasks" or "all-tasks"

  // Fetch tasks based on current view
  const fetchTasks = async () => {
    setLoading(true);
    setError("");
    try {
      const data =
        view === "my-tasks"
          ? await taskAPI.getMyTasks(token)
          : await taskAPI.getTasks(token);
      setTasks(data || []);
    } catch (err) {
      setError(err.message || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  // Switch between views
  const switchView = (newView) => {
    setView(newView);
  };

  // Create new task
  const createTask = async (taskData) => {
    try {
      await taskAPI.addTask(taskData, token);
      await fetchTasks(); // Refresh current view
    } catch (err) {
      setError(err.message || "Failed to create task");
      throw err; // Re-throw so component can handle it
    }
  };

  // Update entire task
  const editTask = async (id, taskData) => {
    try {
      await taskAPI.updateTask(id, taskData, token);
      await fetchTasks();
    } catch (err) {
      setError(err.message || "Failed to update task");
      throw err;
    }
  };

  // Update only status (quick status change)
  const changeStatus = async (id, status) => {
    try {
      await taskAPI.updateTaskStatus(id, status, token);
      await fetchTasks();
    } catch (err) {
      setError(err.message || "Failed to update task status");
      throw err;
    }
  };

  // Delete task
  const removeTask = async (id) => {
    try {
      await taskAPI.deleteTask(id, token);
      await fetchTasks();
    } catch (err) {
      setError(err.message || "Failed to delete task");
      throw err;
    }
  };

  // Refresh manually
  const refreshTasks = () => {
    fetchTasks();
  };

  useEffect(() => {
    if (token) {
      fetchTasks();
    }
  }, [view, token]); // Re-fetch when view or token changes

  return {
    // State
    tasks,
    loading,
    error,
    view,

    // Actions
    switchView,
    createTask,
    editTask,
    changeStatus,
    removeTask,
    refreshTasks,

    // Convenience flags
    isMyTasksView: view === "my-tasks",
    isAllTasksView: view === "all-tasks",
  };
}
