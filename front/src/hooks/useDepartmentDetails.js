import { useEffect, useState } from "react";
import apiRequest from "../utils/api";

export default function useDepartmentDetails(id, token) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError("");

      try {
        const [usersRes, departmentsRes] = await Promise.all([
          apiRequest("/admin/users", "GET", null, token),
          apiRequest("/departments", "GET", null, token),
        ]);

        setUsers(usersRes);
        setDepartments(departmentsRes);
      } catch (err) {
        setError(err.message || "Failed to load data");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [id, token]);

  const department = departments.find((d) => d._id === id);
  const departmentName = department?.name || "Unknown";

  const employees = users.filter(
    (u) =>
      u.department &&
      (u.department._id === id || u.department === id) &&
      u.role === "Employee"
  );

  const manager =
    users.find(
      (u) =>
        u.department &&
        (u.department._id === id || u.department === id) &&
        u.role === "Manager"
    )?.name || "Unassigned";

  return { loading, error, departmentName, employees, manager };
}
