import React from "react";
import styles from "./NotificationTable.module.css";

const NotificationTable = ({ notifications, loading, labels, onDelete }) => {
  if (loading) return <p>{labels.loading}</p>;
  if (!notifications.length) return <p>{labels.noNotifications}</p>;

  return (
    <div className={styles.tableContainer}>
      <h3>📨 {labels.notifications}</h3>
      <table>
        <thead>
          <tr>
            <th>{labels.titleLabel}</th>
            <th>{labels.body}</th>
            <th>{labels.actions}</th>
          </tr>
        </thead>
        <tbody>
          {notifications.map((n) => (
            <tr key={n._id}>
              <td>{n.title}</td>
              <td>{n.message}</td>
              <td>
                <button
                  className={styles.deleteBtn}
                  onClick={() => onDelete(n._id)}
                >
                  {labels.delete}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default NotificationTable;
