import React, { useState, useEffect, useContext } from "react";
import TaskTable from "../../components/Task/TaskTable";
import TaskForm from "../../components/TaskForm/TaskForm";
import { useTasks } from "../../hooks/useTasks";
import { fetchManagers } from "../../api/users";
import styles from "./Tasks.module.css";
import MainLayout from "../../layouts/MainLayout/MainLayout";
import { AuthContext } from "../../context/auth/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";

const Tasks = () => {
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;
  const { token } = useContext(AuthContext);
  const {
    tasks,
    loading: tasksLoading,
    createTask,
    editTask,
    removeTask,
    changeStatus,
  } = useTasks(token);
  const [managers, setManagers] = useState([]);
  const [selectedTask, setSelectedTask] = useState({
    title: "",
    description: "",
    priority: "low",
    status: "Pending",
    assignedTo: "",
    assignToAll: false,
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);

  // Status options - must match backend valid statuses
  const statusOptions = ["Pending", "In Progress", "Completed"];

  // Load managers
  useEffect(() => {
    const loadManagers = async () => {
      try {
        const data = await fetchManagers(token);
        setManagers(data || []);
      } catch (err) {
        console.error(err);
        setManagers([]);
      }
    };
    loadManagers();
  }, [token]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSelectedTask((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await changeStatus(taskId, newStatus);
      setSuccess(t.tasksPage?.statusUpdated || "Task status updated successfully.");
    } catch (err) {
      console.error(err);
      setError(t.tasksPage?.statusUpdateFailed || "Failed to update task status.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(null);
    setError(null);

    try {
      const taskData = { ...selectedTask };

      // If assigning to all, send all manager IDs as assignedTo (array)
      if (taskData.assignToAll) {
        // Ensure we have managers loaded; map to IDs
        taskData.assignedTo =
          managers && managers.length ? managers.map((m) => m._id || m.id) : [];
      } else {
        // Only include assignedTo if it has a non-empty value; otherwise remove it
        if (!taskData.assignedTo) {
          delete taskData.assignedTo;
        }
      }

      if (selectedTask._id) {
        // Editing an existing task: keep existing behavior
        await editTask(selectedTask._id, taskData);
        setSuccess("Task updated successfully.");
      } else {
        // Creating a new task
        if (taskData.assignToAll) {
          // Create one task per manager by sending individual requests
          if (!managers || managers.length === 0) {
            throw new Error("No managers available to assign the task to.");
          }

          // Build per-manager payloads (remove assignToAll flag)
          const payloads = managers.map((m) => {
            const single = { ...taskData };
            delete single.assignToAll;
            single.assignedTo = m._id || m.id;
            return single;
          });

          // Run creates in parallel; reuse createTask so state stays consistent
          await Promise.all(payloads.map((p) => createTask(p)));
          setSuccess("Task assigned to all managers successfully.");
        } else {
          // Single create
          if (taskData.assignToAll) delete taskData.assignToAll;
          await createTask(taskData);
          setSuccess("Task created successfully.");
        }
      }
      setSelectedTask({
        title: "",
        description: "",
        assignedTo: "",
        assignToAll: false,
      });
    } catch (err) {
      console.error(err);
      setError(t.tasksPage?.loading || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (tasksLoading) {
    return (
      <MainLayout>
        <div className={styles.container}>
          <div className={styles.loading}>{t.tasksPage?.loading || "Loading..."}</div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className={styles.container} dir={settings?.language === "ar" ? "rtl" : "ltr"}>
        <header className={styles.header}>
          <h1 className={styles.title}>{t.tasksPage?.title || "Tasks Management"}</h1>
          <p className={styles.subtitle}>{t.tasksPage?.subtitle || "Create and manage tasks for your team"}</p>
        </header>

        {error && <div className={styles.error}>{error}</div>}
        {success && <div className={styles.success}>{success}</div>}

        <div className={styles.grid}>
          <div className={styles.content}>
            <TaskTable
              tasks={tasks}
              loading={tasksLoading}
              onEdit={(t) => setSelectedTask(t)}
              onDelete={removeTask}
              onStatusChange={handleStatusChange}
              statusOptions={statusOptions}
            />
          </div>

          <div className={styles.formSection}>
            <h3 style={{ 
              marginBottom: '24px', 
              fontSize: '20px', 
              fontWeight: '600',
              color: 'inherit'
            }}>
              {selectedTask._id ? (t.taskForm?.labels?.title || 'Edit Task') : (t.taskForm?.title || 'Create New Task')}
            </h3>
            <TaskForm
              form={selectedTask}
              employees={managers}
              loading={loading}
              labels={{
                title: selectedTask._id ? (t.taskForm?.title || "Task Form") : (t.taskForm?.title || "Task Form"),
                labels: {
                  title: t.taskForm?.labels?.title || "Title",
                  description: t.taskForm?.labels?.description || "Description",
                  assignToAll: t.taskForm?.labels?.assignToAll || "Assign to all managers",
                },
                buttons: {
                  assignTask: t.taskForm?.buttons?.assignTask || "Assign Task",
                  assigning: t.taskForm?.buttons?.assigning || "Assigning...",
                },
                placeholders: { selectEmployee: t.taskForm?.placeholders?.selectEmployee || "Select a manager" },
              }}
              onChange={handleChange}
              onSubmit={handleSubmit}
              success={success}
              error={error}
            />
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Tasks;