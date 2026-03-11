import React, { useState } from "react";
import MainLayout from "../../layouts/MainLayout/MainLayout";
import useMeetings from "../../hooks/useMeetings";

import MeetingForm from "../../components/MeetingForm/MeetingForm";
import MeetingEditForm from "../../components/MeetingEditForm/MeetingEditForm";
import MeetingsTable from "../../components/MeetingsTable/MeetingsTable";

import styles from "./Meetings.module.css";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";

const Meetings = () => {
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;
  const {
    meetings,
    loading,
    error,
    users,
    teams,
    departments,
    managers,
    addMeeting,
    editMeeting,
    removeMeeting,
    role,
    user,
  } = useMeetings();

  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    participants: [],
    team: "",
    department: "",
  });

  const [editId, setEditId] = useState(null);

  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    date: "",
    participants: [],
    team: "",
    department: "",
  });

  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [editError, setEditError] = useState("");
  const [editSuccess, setEditSuccess] = useState("");

  const managerTeamId = role === "Manager" && user?.teamId ? user.teamId : null;

  // -----------------------
  // FORM CHANGE HANDLER
  // -----------------------
  const handleFormChange = (e) => {
    const { name, value, type, selectedOptions } = e.target;

    setForm((prev) => {
      if (name === "department") {
        return {
          ...prev,
          department: value,
          participants: [],
          team: "",
        };
      }

      if (type === "select-multiple" && name === "participants") {
        return {
          ...prev,
          participants: Array.from(selectedOptions, (opt) => String(opt.value)),
        };
      }

      return {
        ...prev,
        [name]: value,
      };
    });
  };

  // Employees filtered by department
  const departmentEmployees = form.department
    ? users.filter(
        (u) =>
          u.department === form.department ||
          u.department?._id === form.department ||
          u.departmentId === form.department
      )
    : [];

  // -----------------------
  // CREATE MEETING
  // -----------------------
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    try {
      await addMeeting(form);
      setFormSuccess(t.meetings?.scheduledSuccess || "Meeting scheduled successfully.");

      setForm({
        title: "",
        description: "",
        date: "",
        participants: [],
        team: "",
        department: "",
      });
    } catch (err) {
      setFormError(err.message);
    }
  };

  // -----------------------
  // EDIT FORM CHANGE
  // -----------------------
  const handleEditFormChange = (e) => {
    const { name, value, type, selectedOptions } = e.target;

    setEditForm((prev) => ({
      ...prev,
      [name]:
        type === "select-multiple"
          ? Array.from(selectedOptions, (opt) => String(opt.value))
          : value,
    }));
  };

  // -----------------------
  // EDIT SUBMIT
  // -----------------------
  const handleEditFormSubmit = async (e) => {
    e.preventDefault();
    setEditError("");
    setEditSuccess("");

    try {
      await editMeeting(editId, editForm);
      setEditSuccess(t.meetings?.updatedSuccess || "Meeting updated successfully.");
      setEditId(null);
    } catch (err) {
      setEditError(err.message);
    }
  };

  // -----------------------
  // OPEN EDIT FORM
  // -----------------------
  const openEditForm = (meeting) => {
    setEditId(meeting._id);

    setEditForm({
      title: meeting.title,
      description: meeting.description,
      date: meeting.date ? meeting.date.slice(0, 16) : "",
      participants: meeting.participants?.map((p) => p._id || p) || [],
      team: meeting.team?._id || meeting.team || "",
      department:
        meeting.department?._id ||
        meeting.department ||
        meeting.departmentId ||
        "",
    });

    setEditError("");
    setEditSuccess("");
  };

  // -----------------------
  // DELETE MEETING
  // -----------------------
  const handleDeleteMeeting = async (id) => {
    if (window.confirm(t.meetings?.confirmDelete || "Are you sure?")) {
      await removeMeeting(id);
    }
  };

  return (
    <MainLayout>
      <div className={styles.container} dir={settings?.language === "ar" ? "rtl" : "ltr"}>
        <header className={styles.header}>
          <h1>{t.meetings?.title || "Meetings"}</h1>
          <p>{t.meetings?.subtitle || "Schedule and manage team meetings"}</p>
        </header>

        {(role === "Admin" || role === "Manager") && (
          <MeetingForm
            form={form}
            users={users}
            teams={teams}
            departments={departments}
            managers={managers}
            handleFormChange={handleFormChange}
            handleFormSubmit={handleFormSubmit}
            formError={formError}
            formSuccess={formSuccess}
            departmentEmployees={departmentEmployees}
          />
        )}

        {editId && (role === "Admin" || role === "Manager") && (
          <MeetingEditForm
            editForm={editForm}
            users={users}
            teams={teams}
            departments={departments}
            managers={managers}
            handleEditFormChange={handleEditFormChange}
            handleEditFormSubmit={handleEditFormSubmit}
            setEditId={setEditId}
            editError={editError}
            editSuccess={editSuccess}
          />
        )}

        <div className={styles.tableCard}>
          {loading && <p>{t.meetings?.loading || "Loading..."}</p>}
          {error && <p className={styles.error}>{error}</p>}

          {!loading && !error && (
            <MeetingsTable
              meetings={meetings}
              role={role}
              managerTeamId={managerTeamId}
              openEditForm={openEditForm}
              handleDeleteMeeting={handleDeleteMeeting}
            />
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default Meetings;
