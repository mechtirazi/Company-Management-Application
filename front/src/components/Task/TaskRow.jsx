import React, { useContext } from "react";
import { AuthContext } from "../../context/auth/AuthContext";

export default function TaskRow({
  task,
  onStatusChange,
  onDelete,
  isAssignedToMe,
  hideAssignmentColumns = false,
}) {
  const { role } = useContext(AuthContext) || {};
  // Project uses capitalized roles like "Admin", "Manager"; handle case-insensitively
  const isAdmin = typeof role === "string" && role.toLowerCase() === "admin";
  const isManager =
    typeof role === "string" && role.toLowerCase() === "manager";

  const displayStatus = (s) => {
    const st = s || "Pending";
    if (typeof st !== "string") return "Pending";

    // Map various formats to standard format
    const lower = st.toLowerCase().trim();
    if (lower.includes("in progress") || lower === "inprogress") {
      return "In Progress";
    } else if (lower === "completed" || lower === "complete") {
      return "Completed";
    } else if (lower === "pending") {
      return "Pending";
    }

    // Fallback: capitalize first letter of each word
    return st
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  // Show dropdown if:
  // - It's an employee (not admin/manager)
  // - OR it's a manager viewing their own assigned tasks and onStatusChange is provided
  const canEditStatus =
    !isAdmin && (!isManager || (isManager && isAssignedToMe && onStatusChange));

  // Linear status progression: Pending -> In Progress -> Completed
  // Get available next statuses based on current status
  const getAvailableStatuses = (currentStatus) => {
    const normalized = displayStatus(currentStatus);

    if (normalized === "Completed") {
      // Once completed, no more changes allowed
      return [];
    } else if (normalized === "In Progress") {
      // From In Progress, can only go to Completed
      return ["In Progress", "Completed"];
    } else {
      // From Pending, can go to Pending or In Progress
      return ["Pending", "In Progress"];
    }
  };

  const availableStatuses = getAvailableStatuses(task.status);
  const isTaskCompleted = displayStatus(task.status) === "Completed";

  return (
    <tr>
      <td>{task.title}</td>
      <td>{task.description}</td>
      <td>{task.dueDate ? new Date(task.dueDate).toLocaleString() : "—"}</td>

      <td>
        {canEditStatus && !isTaskCompleted ? (
          <select
            value={task.status || "Pending"}
            onChange={(e) => {
              e.preventDefault();
              onStatusChange && onStatusChange(task._id, e.target.value);
            }}
            style={{
              padding: "4px 8px",
              borderRadius: "4px",
              border: "1px solid #e2e8f0",
              backgroundColor: "#fff",
              color: "#1e293b",
              cursor: "pointer",
            }}
          >
            {availableStatuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        ) : (
          <span
            style={{
              display: "inline-block",
              padding: "6px 10px",
              borderRadius: "6px",
              backgroundColor: isTaskCompleted ? "#22c55e" : "#f1f5f9",
              color: isTaskCompleted ? "#fff" : "#0f172a",
              fontWeight: 500,
            }}
          >
            {displayStatus(task.status)}
          </span>
        )}
      </td>

      {!hideAssignmentColumns && (
        <td>
          {task.assignedTo?.name || (task.assignToAll ? "All Users" : "—")}
        </td>
      )}
      <td>{task.assignedBy?.name || "—"}</td>
      {!hideAssignmentColumns && (
        <td>
          <button
            onClick={() => {
              // simple confirmation to avoid accidental deletions
              if (
                typeof window !== "undefined" &&
                window.confirm(
                  `Delete task "${task.title}"? This action cannot be undone.`
                )
              ) {
                onDelete && onDelete(task._id);
              }
            }}
            style={{
              backgroundColor: "#ef4444",
              color: "#fff",
              border: "none",
              padding: "6px 10px",
              borderRadius: "6px",
              cursor: "pointer",
            }}
            title="Delete task"
          >
            Delete
          </button>
        </td>
      )}
    </tr>
  );
}
