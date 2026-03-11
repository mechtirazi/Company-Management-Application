import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/auth/AuthContext";
import { fetchUsers } from "../api/users";
import { fetchTeams } from "../api/teams";
import { fetchDepartments } from "../api/departments";

export const useTeam = () => {
  const { token } = useContext(AuthContext);
  const [team, setTeam] = useState([]);
  const [empTeamMap, setEmpTeamMap] = useState({});
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadTeam = async () => {
      setLoading(true);
      try {
        if (!token) throw new Error("Not authenticated");
        const payload = JSON.parse(atob(token.split(".")[1]));
        const managerId = payload.id || payload._id;
        if (!managerId) throw new Error("Manager ID not found");

        const users = await fetchUsers(token);
        const manager = users.find(
          (u) =>
            (u._id === managerId || u.id === managerId) && u.role === "Manager"
        );
        if (!manager) throw new Error("Manager not found");

        const managerDeptId = manager.department;
        if (!managerDeptId) throw new Error("Manager has no department");

        const teams = await fetchTeams(token);
        const map = {};
        const empIds = new Set();

        // Build a map of employeeId -> comma-separated team names
        teams.forEach((t) => {
          const tName = t.name || t.title || "";
          if (!Array.isArray(t.employees)) return;
          t.employees.forEach((e) => {
            const id = typeof e === "string" ? e : e && (e._id || e.id);
            if (!id) return;
            const sid = id.toString();
            empIds.add(sid);
            map[sid] = map[sid] ? map[sid] + ", " + tName : tName;
          });
        });

        // Return all employees in the manager's department (including those not assigned to any team).
        // empTeamMap will contain team names for those who are in teams; others will simply not have an entry.
        const members = users.filter((u) => {
          const uid = (u._id || u.id) && (u._id || u.id).toString();
          return uid && u.department === managerDeptId && u.role === "Employee";
        });

        setTeam(members);
        setEmpTeamMap(map);
        setDepartments(await fetchDepartments(token));
        setError("");
      } catch (err) {
        setError(err.message || "Failed to load team data.");
      } finally {
        setLoading(false);
      }
    };

    loadTeam();
  }, [token]);

  return { team, empTeamMap, departments, loading, error };
};
