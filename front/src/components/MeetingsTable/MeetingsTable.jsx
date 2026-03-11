import React from "react";
import styles from "./MeetingsTable.module.css";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";

const MeetingsTable = ({
  meetings = [],
  role,
  managerTeamId,
  openEditForm,
  handleDeleteMeeting,
}) => {
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;
  const editLabel = t.meetings?.edit || "Edit";
  const deleteLabel = t.meetings?.delete || "Delete";
  const caption = t.meetings?.subtitle || "List of scheduled meetings";
  const headers = [
    t.meetingForm?.labels?.title || "Title",
    t.meetingForm?.labels?.dateTime || "Date",
    t.meetingForm?.labels?.description || "Description",
    t.meetingForm?.labels?.participants || "Participants",
    t.meetingCard?.scheduledByLabel?.replace(":", "") || "Scheduled By",
  ];

  const showActions = role === "Admin" || role === "Manager";

  return (
    <table
      className={styles.table}
      dir={settings?.language === "ar" ? "rtl" : "ltr"}
    >
      <caption className={styles.caption}>{caption}</caption>
      <thead>
        <tr>
          {headers.map((h) => (
            <th key={h}>{h}</th>
          ))}
          {showActions && <th>{t.meetings?.actions || "Actions"}</th>}
        </tr>
      </thead>

      <tbody>
        {meetings.length === 0 ? (
          <tr>
            <td className={styles.noData} colSpan={showActions ? 6 : 5}>
              {t.meetings?.noMeetings || "No meetings found."}
            </td>
          </tr>
        ) : (
          meetings.map((meeting) => {
            const isManagerOwnTeam =
              role === "Manager" &&
              managerTeamId &&
              (meeting.team?._id || meeting.team) === managerTeamId;

            const dateDisplay = meeting?.date
              ? new Date(meeting.date).toLocaleString()
              : "-";

            const participantsDisplay =
              (meeting.participants || [])
                .map((p) =>
                  p && typeof p === "object" ? p.name || p.email : p || ""
                )
                .filter(Boolean)
                .join(", ") || "-";

            const scheduledByDisplay =
              meeting.scheduledBy?.name ||
              meeting.scheduledBy?.email ||
              (typeof meeting.scheduledBy === "string"
                ? meeting.scheduledBy
                : null) ||
              "-";

            const descriptionDisplay = meeting.description || "-";

            return (
              <tr key={meeting._id || meeting.id}>
                <td>{meeting.title || "-"}</td>
                <td>{dateDisplay}</td>
                <td>{descriptionDisplay}</td>
                <td>{participantsDisplay}</td>
                <td>{scheduledByDisplay}</td>

                {(showActions || (role === "Manager" && isManagerOwnTeam)) && (
                  <td className={styles.actions}>
                    <button
                      type="button"
                      className={styles.editBtn}
                      aria-label={`${editLabel} ${meeting.title || "meeting"}`}
                      onClick={() => openEditForm(meeting)}
                    >
                      {editLabel}
                    </button>

                    <button
                      type="button"
                      className={styles.deleteBtn}
                      aria-label={`${deleteLabel} ${meeting.title || "meeting"}`}
                      onClick={() => handleDeleteMeeting(meeting._id || meeting.id)}
                    >
                      {deleteLabel}
                    </button>
                  </td>
                )}
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  );
};

export default MeetingsTable;
