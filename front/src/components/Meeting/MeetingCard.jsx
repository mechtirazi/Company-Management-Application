import React from "react";
import styles from "./MeetingCard.module.css";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";

export default function MeetingCard({ meeting, scheduledBy, participants }) {
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;
  const date = meeting.date ? new Date(meeting.date).toLocaleString() : "—";

  return (
    <div className={styles.card} dir={settings?.language === "ar" ? "rtl" : "ltr"}>
      <div className={styles.title}>{meeting.title || t.meetingCard?.untitled || "Untitled"}</div>
      <div className={styles.date}>{date}</div>
      <div>{t.meetingCard?.descriptionLabel || "Description:"} {meeting.description || "—"}</div>
      <div>{t.meetingCard?.participantsLabel || "Participants:"} {participants}</div>
      <div>{t.meetingCard?.scheduledByLabel || "Scheduled By:"} {scheduledBy}</div>
    </div>
  );
}
