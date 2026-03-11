import TaskRow from "./TaskRow";
import styles from "./TaskTable.module.css";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";

export default function TaskTable({
  tasks,
  onStatusChange,
  statusOptions,
  onDelete,
  isAssignedToMe,
  hideAssignmentColumns = false,
}) {
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;
  const headers = [
    t.taskForm?.labels?.title || "Title",
    t.taskForm?.labels?.description || "Description",
    t.taskForm?.labels?.dueDate || "Deadline",
    t.status || "Status",
  ];

  if (tasks.length === 0) {
    return <div className={styles.noData}>{t.tasksPage?.noTasks || "No tasks found"}</div>;
  }

  return (
    <table className={styles.table} dir={settings?.language === "ar" ? "rtl" : "ltr"}>
      <thead>
        <tr>
          <th>{headers[0]}</th>
          <th>{headers[1]}</th>
          <th>{headers[2]}</th>
          <th>{headers[3]}</th>
          {!hideAssignmentColumns && <th>{t.taskForm?.placeholders?.selectEmployee || "Assigned To"}</th>}
          <th>{t.userForm?.labels?.name || "Assigned By"}</th>
          {!hideAssignmentColumns && <th>{t.tasksPage?.actions || "Actions"}</th>}
        </tr>
      </thead>

      <tbody>
        {tasks.map((t) => (
          <TaskRow
            key={t._id}
            task={t}
            onStatusChange={onStatusChange}
            statusOptions={statusOptions}
            onDelete={onDelete}
            isAssignedToMe={isAssignedToMe}
            hideAssignmentColumns={hideAssignmentColumns}
          />
        ))}
      </tbody>
    </table>
  );
}
