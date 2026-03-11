import { useEffect, useState } from "react";
import useAuth from "./useAuth";
import {
  getMeetings,
  createMeeting,
  updateMeeting,
  deleteMeeting,
} from "../api/meetings";
import { getUsers } from "../api/users";
import { fetchTeams } from "../api/teams";
import { getDepartments } from "../api/departments";

export default function useMeetings() {
  // Helper to normalize MongoDB Extended JSON
  function normalizeMeeting(meeting) {
    const norm = { ...meeting };
    // Normalize _id
    if (norm._id && norm._id.$oid) norm._id = norm._id.$oid;
    // Normalize scheduledBy
    if (norm.scheduledBy && norm.scheduledBy.$oid)
      norm.scheduledBy = norm.scheduledBy.$oid;
    // Normalize date
    if (norm.date && norm.date.$date) norm.date = norm.date.$date;
    // Normalize createdAt/updatedAt
    if (norm.createdAt && norm.createdAt.$date)
      norm.createdAt = norm.createdAt.$date;
    if (norm.updatedAt && norm.updatedAt.$date)
      norm.updatedAt = norm.updatedAt.$date;
    // Normalize participants
    if (Array.isArray(norm.participants)) {
      norm.participants = norm.participants.map((p) =>
        p && p.$oid ? p.$oid : p
      );
    }
    return norm;
  }
  const { token, user, role } = useAuth() || {};

  const [meetings, setMeetings] = useState([]);
  const [users, setUsers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [meetingsData, usersData, teamsData, departmentsData] =
          await Promise.all([
            getMeetings(token),
            getUsers(token),
            fetchTeams(token),
            getDepartments(token),
          ]);

        setMeetings((meetingsData || []).map(normalizeMeeting));
        setUsers(usersData || []);
        setTeams(teamsData || []);
        setDepartments(departmentsData || []);

        // derive managers from users list
        const mgrs = (usersData || []).filter((u) => u.role === "Manager");
        setManagers(mgrs);
      } catch (err) {
        setError(err.message || "Failed to load meeting data");
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [token]);

  const addMeeting = async (form) => {
    setLoading(true);
    try {
      const created = await createMeeting(form, token);
      setMeetings((prev) => [created, ...(prev || [])]);
      return created;
    } catch (err) {
      setError(err.message || "Failed to create meeting");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const editMeeting = async (id, form) => {
    setLoading(true);
    try {
      const updated = await updateMeeting(id, form, token);
      setMeetings((prev) =>
        (prev || []).map((m) => (m._id === id || m.id === id ? updated : m))
      );
      return updated;
    } catch (err) {
      setError(err.message || "Failed to update meeting");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const removeMeeting = async (id) => {
    setLoading(true);
    try {
      await deleteMeeting(id, token);
      setMeetings((prev) =>
        (prev || []).filter((m) => m._id !== id && m.id !== id)
      );
    } catch (err) {
      setError(err.message || "Failed to delete meeting");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    meetings,
    users,
    teams,
    departments,
    managers,
    addMeeting,
    editMeeting,
    removeMeeting,
    role,
    user,
    loading,
    error,
  };
}
