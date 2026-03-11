import React from "react";
import styles from "./LogsTable.module.css";
import { useSettings } from "../context/SettingsContext";

// ✅ Add translation import
import TRANSLATIONS from "../utils/translations";

const LogsTable = ({
  paginatedLogs,
  expandedIdx,
  setExpandedIdx,
  loading,
  error,
}) => {
  const { settings } = useSettings();

  // ✅ Translation alias
  const t = TRANSLATIONS[settings.language] || TRANSLATIONS.en;

  return (
    <>
      {loading ? (
        <p className={styles.message}>{t.loadingLogs}</p>
      ) : error ? (
        <p className={styles.error}>{error}</p>
      ) : paginatedLogs.length > 0 ? (
        <table className={styles.table}>
          <thead className={styles.thead}>
            <tr>
              <th className={styles.th}>{t.timestamp}</th>
              <th className={styles.th}>{t.user}</th>
              <th className={styles.th}>{t.action}</th>
              <th className={styles.th}>{t.details}</th>
            </tr>
          </thead>
          <tbody>
            {paginatedLogs.map((log, idx) => (
              <React.Fragment key={idx}>
                <tr
                  onClick={() =>
                    setExpandedIdx(expandedIdx === idx ? null : idx)
                  }
                  className={styles.trClickable}
                >
                  <td className={styles.td}>{log.timestamp}</td>
                  <td className={styles.td}>
                    {log.user && typeof log.user === "object"
                      ? `${log.user.name || "-"} (${log.user.email || "-"})`
                      : log.user || "-"}
                  </td>
                  <td className={styles.td}>{log.action}</td>
                  <td className={styles.td}>
                    {log.details
                      ? typeof log.details === "object" &&
                        log.details !== null
                        ? log.details.info
                          ? String(log.details.info).length > 40
                            ? String(log.details.info).slice(0, 40) + "..."
                            : String(log.details.info)
                          : JSON.stringify(log.details)
                        : log.details.length > 40
                        ? log.details.slice(0, 40) + "..."
                        : log.details
                      : "-"}
                  </td>
                </tr>

                {expandedIdx === idx && log.details && (
                  <tr>
                    <td colSpan={4} className={styles.expandedCell}>
                      <strong>{t.fullDetails}: </strong>
                      {typeof log.details === "object" &&
                      log.details !== null
                        ? log.details.info
                          ? String(log.details.info)
                          : JSON.stringify(log.details)
                        : log.details}
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      ) : (
        <p className={styles.message}>{t.noLogs}</p>
      )}
    </>
  );
};

export default LogsTable;
