import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../../context/auth/AuthContext";
import axios from "axios";
import ManagerMainLayout from "../../layouts/ManagerMainLayout/ManagerMainLayout";
import TaskForm from "../../components/TaskForm/TaskForm";
import TaskTable from "../../components/Task/TaskTable";
import { useManagerTasks } from "../../hooks/useManagerTasks";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";
import taskAPI from "../../api/tasks";
import styles from "./ManagerTaskAssign.module.css";

const USER_API = "http://localhost:5000/api/admin/users";
const TASK_API = "http://localhost:5000/api/tasks";

const ManagerTaskAssign = () => {
  const { token } = useContext(AuthContext);
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;

  // Use the manager tasks hook to fetch only tasks created by this manager
  const {
    tasks,
    loading: tasksLoading,
    createTask,
    editTask,
    removeTask,
    // refreshTasks,
  } = useManagerTasks(token);

  // Map generic LABELS entries into the nested shape expected by TaskForm
  const taskFormLabels = {
    title: t.taskForm?.title || "Task Form",
    labels: {
      title: t.taskForm?.labels?.title || "Title",
      description: t.taskForm?.labels?.description || "Description",
      assignToAll: t.taskForm?.labels?.assignToAll || "Assign to all",
    },
    buttons: {
      assignTask: t.taskForm?.buttons?.assignTask || "Assign Task",
      assigning: t.taskForm?.buttons?.assigning || "Assigning...",
    },
    placeholders: {
      selectEmployee: t.taskForm?.placeholders?.selectEmployee || "Select an employee",
    },
  }; 

  const [employees, setEmployees] = useState([]);
  const [currentManagerId, setCurrentManagerId] = useState(null);
  const [selectedTask, setSelectedTask] = useState({
    title: "",
    description: "",
    dueDate: "",
    assignedTo: "",
    assignToAll: false,
  });
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  // State for tasks assigned TO the manager
  const [assignedTasks, setAssignedTasks] = useState([]);
  const [assignedLoading, setAssignedLoading] = useState(false);

  // Fetch tasks assigned to the manager
  useEffect(() => {
    const fetchAssignedTasks = async () => {
      if (!token || !currentManagerId) return;
      setAssignedLoading(true);
      try {
        // Get all tasks assigned to this manager (as an employee)
        const allTasks = await taskAPI.getTasks(token);
        const filtered = (allTasks || []).filter(
          (t) =>
            t.assignedTo === currentManagerId ||
            t.assignedTo?._id === currentManagerId
        );
        setAssignedTasks(filtered);
      } catch {
        setAssignedTasks([]);
      }
      setAssignedLoading(false);
    };
    fetchAssignedTasks();
  }, [token, currentManagerId]);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const usersRes = await axios.get(USER_API, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const payload = JSON.parse(atob(token.split(".")[1]));
        const managerId = payload.id || payload._id || "";
        setCurrentManagerId(managerId);
        const managerObj = usersRes.data.find(
          (u) => u.role === "Manager" && u._id === managerId
        );
        const dept = managerObj?.department;
        const empList = usersRes.data.filter(
          (u) => u.role === "Employee" && u.department === dept
        );
        // Do not include the manager himself in the selectable employees list
        setEmployees(empList);
      } catch {
        setError("Failed to load employees.");
      }
    };
    fetchEmployees();
  }, [token]);



  // Filter tasks to only show those assigned by the current manager
  const managerTasks = tasks.filter(
    (task) =>
      task.assignedBy === currentManagerId ||
      task.assignedBy?._id === currentManagerId
  );

  // Status options - must match backend valid statuses
  const statusOptions = ["Pending", "In Progress", "Completed"];

  // Handler to change status of a task (for tasks assigned to the manager)
  const handleStatusChange = async (taskId, newStatus) => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await taskAPI.updateTaskStatus(taskId, newStatus, token);
      setSuccess(t.tasksPage?.statusUpdated || "Task status updated.");
      // Refresh assigned tasks
      const allTasks = await taskAPI.getTasks(token);
      const filtered = (allTasks || []).filter(
        (t) =>
          t.assignedTo === currentManagerId ||
          t.assignedTo?._id === currentManagerId
      );
      setAssignedTasks(filtered);
    } catch {
      setError(t.tasksPage?.statusUpdateFailed || "Failed to update status.");
    }
    setLoading(false);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSelectedTask((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "assignToAll" && checked ? { assignedTo: "" } : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess("");
    setError("");
    try {
      const taskData = { ...selectedTask };

      if (selectedTask._id) {
        // Editing an existing task
        await editTask(selectedTask._id, taskData);
        setSuccess(t.tasksPage?.updatedSuccess || "Task updated successfully.");
      } else {
        // Creating a new task
        if (taskData.assignToAll) {
          if (!employees || employees.length === 0) {
            throw new Error("No employees available to assign the task to.");
          }

          // Build per-employee payloads
          const payloads = employees.map((emp) => {
            const single = { ...taskData };
            delete single.assignToAll;
            single.assignedTo = emp._id || emp.id;
            return single;
          });

          // Run creates in parallel
          await Promise.all(payloads.map((p) => createTask(p)));
          setSuccess(t.tasksPage?.assignedAllSuccess || "Task assigned to all employees successfully.");
        } else {
          // Single create
          if (taskData.assignToAll) delete taskData.assignToAll;
          await createTask(taskData);
          setSuccess(t.tasksPage?.createdSuccess || "Task created successfully.");
        }
      }
      setSelectedTask({
        title: "",
        description: "",
        dueDate: "",
        assignedTo: "",
        assignToAll: false,
      });
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    }
    setLoading(false);
  };

  if (tasksLoading || assignedLoading) {
    return (
      <ManagerMainLayout>
        <div className={styles.loading}>
          <div>{t.tasksPage?.loading || 'Loading...'}</div>
        </div>
      </ManagerMainLayout>
    );
  }

  return (
    <ManagerMainLayout>
      <div
        className={styles.container}
        dir={settings.language === "ar" ? "rtl" : "ltr"}
      >
        <header className={styles.header}>
          <h1 className={styles.title}>
            {t.tasksPage?.title || "Tasks Management"}
          </h1>
          <p className={styles.subtitle}>
            {t.tasksPage?.subtitle || "Create and manage tasks for your team"}
          </p>
        </header> 

        {error && (
          <div className={`${styles.alert} ${styles.alertError}`}>
            {error}
          </div>
        )}
        {success && (
          <div className={`${styles.alert} ${styles.alertSuccess}`}>
            {success}
          </div>
        )}

        <div className={styles.grid}>
          <div>
            <h2 className={styles.sectionTitle}>
              {t.sentTasks || 'Tasks Assigned By Me'}
            </h2> 
            <TaskTable
              tasks={managerTasks}
              loading={tasksLoading}
              onEdit={(t) => setSelectedTask(t)}
              onDelete={removeTask}
              statusOptions={statusOptions}
            />
            <h2 className={styles.sectionTitleSecond}>
              {t.receivedTasks || 'Tasks Assigned To Me'}
            </h2>
            <TaskTable
              tasks={assignedTasks}
              loading={assignedLoading}
              onStatusChange={handleStatusChange}
              statusOptions={statusOptions}
              isAssignedToMe={true}
              // No edit/delete for assigned-to-me tasks
            />
          </div>

          <div>
            <TaskForm
              form={selectedTask}
              employees={employees}
              loading={loading}
              labels={taskFormLabels}
              onChange={handleChange}
              onSubmit={handleSubmit}
              success={success}
              error={error}
            />
          </div>
        </div>
      </div>
    </ManagerMainLayout>
  );
};

export default ManagerTaskAssign;
