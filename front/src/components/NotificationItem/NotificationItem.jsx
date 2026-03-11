import React from "react";
import styles from "./NotificationItem.module.css";

export default function NotificationItem({ note, onMarkRead }) {
  return (
    <div className={`${styles.card} ${note.read ? styles.read : ""}`}>
      <div>
        <div className={styles.title}>{note.title || "Notification"}</div>
        <div className={styles.message}>{note.message}</div>

        {note.read && (
          <div className={styles.status}>This notification has been read.</div>
        )}
      </div>

      {!note.read ? (
        <button className={styles.button} onClick={() => onMarkRead(note._id)}>
          Mark read
        </button>
      ) : (
        <button className={styles.disabled} disabled>
          Read
        </button>
      )}
    </div>
  );
}
