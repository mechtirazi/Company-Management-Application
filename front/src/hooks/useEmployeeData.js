import { useState, useEffect } from "react";
import taskAPI from "../api/tasks";
import { getMeetings } from "../api/meetings";
import { fetchNotifications } from "../api/notifications";

export default function useEmployeeData() {
  const [data, setData] = useState({
    tasks: 0,
    meetings: 0,
    notifications: 0,
  });

  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    try {
      const [tasks, meetings, notifications] = await Promise.all([
        taskAPI.getTasks(),
        getMeetings(),
        fetchNotifications(),
      ]);

      setData({
        tasks: tasks?.length ?? 0,
        meetings: meetings?.length ?? 0,
        notifications: notifications?.length ?? 0,
      });
    } catch (err) {
      console.error("employee data error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  return { data, loading, refresh };
}
