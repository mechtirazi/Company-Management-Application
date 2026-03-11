import { useState, useEffect } from "react";
import taskAPI from "../api/tasks";

export function useManagerTasks(token) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch tasks created by the current manager
  const fetchTasks = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await taskAPI.getManagerTasks(token);
      setTasks(data || []);
    } catch (err) {
      setError(err.message || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  // Create new task
  const createTask = async (taskData) => {
    try {
      await taskAPI.addTask(taskData, token);
      await fetchTasks(); // Refresh task list
    } catch (err) {
      setError(err.message || "Failed to create task");
      throw err;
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return {
    // State
    tasks,
    loading,
    error,

    // Actions
    createTask,
    editTask,
    removeTask,
    refreshTasks,
  };
}
