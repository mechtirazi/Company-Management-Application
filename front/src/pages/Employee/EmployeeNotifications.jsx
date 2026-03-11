import React, { useEffect, useState, useCallback } from "react";
import {
  getMyNotifications,
  markNotificationRead,
} from "../../api/notifications";
import NotificationItem from "../../components/NotificationItem/NotificationItem";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";
import styles from "./EmployeeNotifications.module.css";
import useAuth from "../../hooks/useAuth";
import useOnlineUsers from "../../hooks/useOnlineUsers";

export default function EmployeeNotifications() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user, token } = useAuth();
  useOnlineUsers(user ? (user._id || user.id) : null);
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getMyNotifications(token);

      // Only show notifications that belong to the current user.
      // The backend may return either a user id string in `note.user` or
      // an object with `_id`. Handle both.
      const filtered = (data || []).filter((note) => {
        const noteUserId = note?.user?._id || note?.user;
        // user may be null if auth hasn't loaded yet — in that case, exclude everything
        if (!user || !user._id) return false;
        return String(noteUserId) === String(user._id);
      });

      setNotes(filtered);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [token, user]);

  useEffect(() => {
    // only fetch when we have an authenticated user
    if (user && user._id) fetchNotes();
  }, [fetchNotes, user]);

  const handleMarkRead = async (id) => {
    await markNotificationRead(token, id);
    fetchNotes();
  };

  return (
    <div>
      <h2>{t.employeeNotifications?.title || 'Notifications'}</h2>

      {loading && <div>{t.employeeNotifications?.loading || 'Loading…'}</div>}

      <div className={styles.list}>
        {notes.map((note) => (
          <NotificationItem
            key={note._id}
            note={note}
            onMarkRead={handleMarkRead}
          />
        ))}

        {!loading && notes.length === 0 && (
          <div className={styles.empty}>{t.employeeNotifications?.empty || 'No notifications'}</div>
        )}
      </div>
    </div>
  );
}
