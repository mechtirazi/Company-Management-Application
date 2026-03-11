import { useState, useEffect, useCallback } from "react";
import { ManagerContext } from "./ManagerContext";
import { fetchManagerData, updateTaskStatus } from "../../../api/Manager";
import { useAuth } from "../../../hooks/useAuth";

export const ManagerProvider = ({ children }) => {
  const { token } = useAuth();
  const [data, setData] = useState({
    team: [],
    sentTasks: [],
    receivedTasks: [],
    notifications: [],
    loading: true,
    error: "",
    managerDept: "",
    statusLoading: {},
  });

  // Utility to normalize ID fields
  const normalizeId = useCallback((field) => {
    if (!field) return "";
    if (typeof field === "string") return field;
    if (typeof field === "object") return field._id || "";
    return "";
  }, []);

  // Determine whether a notification applies to this manager
  const notificationAppliesTo = useCallback(
    (notif, managerId) => {
      if (!notif) return false;

      // If notification has an explicit audience field (e.g. 'All', 'Managers', 'Specific')
      const audience = notif.audience || notif.aud || "";
      if (typeof audience === "string") {
        const a = audience.toLowerCase();
        if (a === "all" || a === "managers") return true;
        // 'specific' means check recipient fields below
      }

      // Common shapes: notif.to can be string, object {_id}, or array of those
      const toField =
        notif.to ||
        notif.toUser ||
        notif.userId ||
        notif.user ||
        notif.recipient;

      if (!toField) return false;

      if (typeof toField === "string") return toField === managerId;

      if (Array.isArray(toField)) {
        return toField.some(
          (item) => normalizeId(item) === managerId || item === managerId
        );
      }

      // object
      return normalizeId(toField) === managerId;
    },
    [normalizeId]
  );

  const refreshData = useCallback(async () => {
    if (!token) return;

    setData((prev) => ({ ...prev, loading: true, error: "" }));

    try {
      const { users, tasks, notifications } = await fetchManagerData(token);

      // Extract manager ID from JWT
      const payload = JSON.parse(atob(token.split(".")[1]));
      const managerId = payload.id || payload._id;

      if (!managerId) throw new Error("Manager ID not found in token");

      // Get current manager info
      const manager = users.find(
        (u) => u.role === "Manager" && u._id === managerId
      );
      if (!manager?.department) throw new Error("Manager department not found");

      // Team: only employees in the same department
      const teamList = users.filter(
        (u) => u.department === manager.department && u.role !== "Manager"
      );

      // Tasks
      const sentTasks = tasks.filter(
        (t) => normalizeId(t.assignedBy) === managerId
      );
      const receivedTasks = tasks.filter(
        (t) => normalizeId(t.assignedTo) === managerId
      );

      // Notifications only for this manager
      const managerNotifications = (notifications || []).filter((n) =>
        notificationAppliesTo(n, managerId)
      );

      setData({
        team: teamList,
        sentTasks,
        receivedTasks,
        notifications: managerNotifications,
        loading: false,
        error: "",
        managerDept: manager.department,
        statusLoading: {},
      });
    } catch (err) {
      console.error("Error fetching manager data:", err);
      setData((prev) => ({
        ...prev,
        loading: false,
        error: err.message || "Failed to load manager data",
      }));
    }
  }, [token, normalizeId, notificationAppliesTo]);

  const changeTaskStatus = async (taskId, newStatus) => {
    setData((prev) => ({
      ...prev,
      statusLoading: { ...prev.statusLoading, [taskId]: true },
    }));

    try {
      await updateTaskStatus(taskId, newStatus, token);
      await refreshData();
    } catch (err) {
      console.error("Failed to update task status:", err);
      throw new Error("Failed to update task status");
    } finally {
      setData((prev) => ({
        ...prev,
        statusLoading: { ...prev.statusLoading, [taskId]: false },
      }));
    }
  };

  useEffect(() => {
    // Use the shared refreshData function to populate manager data.
    // This keeps logic in one place and avoids stale-hook dependency issues.
    if (token) {
      refreshData();
    }
    // No cleanup necessary here because refreshData handles its own state updates.
  }, [token, refreshData]);

  return (
    <ManagerContext.Provider value={{ ...data, changeTaskStatus, refreshData }}>
      {children}
    </ManagerContext.Provider>
  );
};
