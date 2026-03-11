// src/hooks/useDepartments.js
import { useCallback, useEffect, useState } from "react";
import {
  getDepartments,
  getAdminUsers,
  createDepartment,
  updateDepartment,
  deleteDepartment as apiDeleteDepartment,
} from "../api/departments";

/**
 * useDepartments(token)
 * - Fetches departments, managers, employees
 * - Exposes create/edit/delete handlers
 * - Keeps local loading/error/success state
 *
 * Minimal and directly maps to the behavior you had in the component.
 */

export default function useDepartments(token) {
  const [departments, setDepartments] = useState([]);
  const [managers, setManagers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const fetchDepartments = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getDepartments(token);
      setDepartments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError("Failed to fetch departments: " + (err?.message || err));
    } finally {
      setLoading(false);
    }
  }, [token]);

  const fetchUsers = useCallback(async () => {
    try {
      const allUsers = await getAdminUsers(token);
      const arr = Array.isArray(allUsers) ? allUsers : [];

      // Get all managers and employees
      const allManagers = arr.filter((u) => u?.role === "Manager");
      const allEmployees = arr.filter((u) => u?.role === "Employee");

      // Get department manager IDs for efficient lookup
      const departmentManagerIds = new Set(
        departments
          .map((dept) => dept.managerId || (dept.manager && dept.manager._id))
          .filter(Boolean)
      );

      // Filter out managers who already have departments
      const availableManagers = allManagers.filter(
        (manager) => !departmentManagerIds.has(manager._id)
      );

      setManagers(availableManagers);
      setEmployees(allEmployees);
    } catch (err) {
      setManagers([]);
      setEmployees([]);
      setError("Failed to fetch users: " + (err?.message || err));
    }
  }, [token, departments]);

  useEffect(() => {
    // initial load
    const loadData = async () => {
      await fetchDepartments();
    };
    loadData();
  }, [fetchDepartments]); // Load departments first

  useEffect(() => {
    // Load users after departments are loaded
    fetchUsers();
  }, [fetchUsers, departments]); // Reload users when departments change

  // create
  const handleCreate = useCallback(
    async (payload) => {
      setFormError("");
      setFormLoading(true);
      try {
        await createDepartment(payload, token);
        await fetchDepartments();
        await fetchUsers();
        setSuccessMsg("Department created successfully!");
        setTimeout(() => setSuccessMsg(""), 3000);
        return true;
      } catch (err) {
        setFormError("Failed to create department: " + (err?.message || err));
        return false;
      } finally {
        setFormLoading(false);
      }
    },
    [token, fetchDepartments, fetchUsers]
  );

  // edit
  const handleUpdate = useCallback(
    async (id, payload) => {
      setEditError("");
      setEditLoading(true);
      try {
        await updateDepartment(id, payload, token);
        await fetchDepartments();
        await fetchUsers();
        setSuccessMsg("Department updated successfully!");
        setTimeout(() => setSuccessMsg(""), 3000);
        return true;
      } catch (err) {
        setEditError("Failed to update department: " + (err?.message || err));
        return false;
      } finally {
        setEditLoading(false);
      }
    },
    [token, fetchDepartments, fetchUsers]
  );

  // delete
  const handleDelete = useCallback(
    async (id) => {
      try {
        await apiDeleteDepartment(id, token);
        await fetchDepartments();
        await fetchUsers();
        setSuccessMsg("Department deleted successfully!");
        setTimeout(() => setSuccessMsg(""), 3000);
        return true;
      } catch (err) {
        setError("Failed to delete department: " + (err?.message || err));
        return false;
      }
    },
    [token, fetchDepartments, fetchUsers]
  );

  return {
    // data
    departments,
    managers,
    employees,

    // state
    loading,
    error,
    formLoading,
    formError,
    editLoading,
    editError,
    successMsg,

    // actions
    fetchDepartments,
    fetchUsers,
    handleCreate,
    handleUpdate,
    handleDelete,

    // utilities
    setError,
    setSuccessMsg,
  };
}
