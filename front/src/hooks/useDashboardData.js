import { useState, useEffect } from "react";
import { fetchDashboardData } from "../api/dashboard";

export default function useDashboardData(token) {
  const [state, setState] = useState({
    departments: [],
    employees: [],
    tasks: [],
    meetings: [],
    recentActivity: [],
    loading: true,
    error: "",
  });

  useEffect(() => {
    if (!token) return;

    const load = async () => {
      setState((s) => ({ ...s, loading: true, error: "" }));

      try {
        const [deptRes, usersRes, taskRes, meetRes, activityRes] =
          await fetchDashboardData(token);
        // Helper to extract arrays from different possible API response shapes
        const extractArray = (res, keys = []) => {
          if (!res) return [];
          // try provided keys first (e.g. { users: [...] }, { data: [...] })
          for (const k of keys) {
            if (Array.isArray(res[k])) return res[k];
          }
          // common fallback keys
          if (Array.isArray(res)) return res;
          if (Array.isArray(res.data)) return res.data;
          if (Array.isArray(res.results)) return res.results;
          return [];
        };

        const departments = extractArray(deptRes, ["departments"]);
        const users = extractArray(usersRes, ["users"]);

        const tasks = extractArray(taskRes, ["tasks"]);
        const meetings = extractArray(meetRes, ["meetings"]);
        const logs = extractArray(activityRes, ["logs"]);

        const recentActivity = logs
          .slice() // copy before sort
          .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
          .slice(0, 5);

        // Role field can vary in casing or key name; be tolerant
        const isEmployeeOrManager = (u) => {
          if (!u) return false;
          const roleVal = (u.role || u.type || u.roleName || "")
            .toString()
            .toLowerCase();
          return roleVal === "employee" || roleVal === "manager";
        };

        const employees = users.filter(isEmployeeOrManager);

        setState({
          departments,
          employees,
          tasks,
          meetings,
          recentActivity,
          loading: false,
          error: "",
        });
      } catch (err) {
        setState((s) => ({
          ...s,
          loading: false,
          error: err?.message || "Failed to load dashboard data",
        }));
      }
    };

    load();
  }, [token]);

  return state;
}
