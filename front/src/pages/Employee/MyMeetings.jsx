import React, { useEffect, useState } from "react";
import { getMeetings } from "../../api/meetings";
import { getUsers } from "../../api/users";
import useAuth from "../../hooks/useAuth";
import useOnlineUsers from "../../hooks/useOnlineUsers";
import MeetingCard from "../../components/Meeting/MeetingCard";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";
import styles from "./MyMeetings.module.css";

export default function MyMeetings() {
  const [meetings, setMeetings] = useState([]);
  const [filteredMeetings, setFilteredMeetings] = useState([]);
  const [users, setUsers] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all"); // all, upcoming, ongoing, completed

  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;
  const { user } = useAuth();
  useOnlineUsers(user ? (user._id || user.id) : null);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      setError("");

      try {
        const meetingsData = await getMeetings();
        const usersData = await getUsers();

        const usersMap = (usersData || []).reduce((acc, u) => {
          if (!u) return acc;
          acc[u._id || u.id] = u.name || "Unknown";
          return acc;
        }, {});

        setUsers(usersMap);
        setMeetings(meetingsData || []);
      } catch (err) {
        setError(err?.message || t.employeeMeetings?.fetchError || "Failed to load meetings");
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, []);

  // Filter meetings based on selected filter
  useEffect(() => {
    if (!meetings.length) {
      setFilteredMeetings([]);
      return;
    }

    const now = new Date();
    let filtered = meetings;

    switch (filter) {
      case "upcoming":
        filtered = meetings.filter(meeting => new Date(meeting.date) > now);
        break;
      case "ongoing":
        filtered = meetings.filter(meeting => {
          const start = new Date(meeting.date);
          const end = new Date(meeting.date);
          return start <= now && end >= now;
        });
        break;
      case "completed":
        filtered = meetings.filter(meeting => new Date(meeting.date) < now);
        break;
      default:
        filtered = meetings;
    }

    setFilteredMeetings(filtered);
  }, [meetings, filter]);

  // Calculate meeting statistics
  const meetingStats = {
    total: meetings.length,
    upcoming: meetings.filter(m => new Date(m.date) > new Date()).length,
    ongoing: meetings.filter(m => {
      const now = new Date();
      const start = new Date(m.date);
      const end = new Date(m.date);
      return start <= now && end >= now;
    }).length,
    completed: meetings.filter(m => new Date(m.date) < new Date()).length,
  };

  // Labels and empty-state messages
  const filterLabel = t.employeeMeetings?.filters?.[filter] || filter;
  const emptyFilterTitle = (t.employeeMeetings?.empty?.noFilterTitle || "No {filter} meetings").replace("{filter}", filterLabel);
  const emptyFilterDesc = (t.employeeMeetings?.empty?.noFilterDesc || "You don't have any {filter} meetings at the moment.").replace("{filter}", filterLabel);
  const noMeetingsTitle = t.employeeMeetings?.empty?.noMeetingsTitle || "No meetings scheduled";
  const noMeetingsDesc = t.employeeMeetings?.empty?.noMeetingsDesc || "You don't have any meetings scheduled at the moment. Meetings you're invited to will appear here.";

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>{t.employeeMeetings?.title || "My Meetings"}</h1>
          <p className={styles.subtitle}>{t.employeeMeetings?.subtitle || "Manage and track your scheduled meetings"}</p>
        </div>
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p className={styles.loadingText}>{t.employeeMeetings?.loading || "Loading your meetings..."}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>{t.employeeMeetings?.title || "My Meetings"}</h1>
        <p className={styles.subtitle}>{t.employeeMeetings?.subtitle || "Manage and track your scheduled meetings"}</p>
      </div>

      {error && (
        <div className={styles.error} role="alert">
          {error}
        </div>
      )}

      {/* Meeting Statistics */}
      {meetings.length > 0 && (
        <div className={styles.stats}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{meetingStats.total}</div>
            <div className={styles.statLabel}>{t.employeeMeetings?.stats?.total || 'Total Meetings'}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{meetingStats.upcoming}</div>
            <div className={styles.statLabel}>{t.employeeMeetings?.stats?.upcoming || 'Upcoming'}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{meetingStats.ongoing}</div>
            <div className={styles.statLabel}>{t.employeeMeetings?.stats?.ongoing || 'Ongoing'}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{meetingStats.completed}</div>
            <div className={styles.statLabel}>{t.employeeMeetings?.stats?.completed || 'Completed'}</div>
          </div>
        </div>
      )}

      {/* Filter Controls */}
      {meetings.length > 0 && (
        <div className={styles.filterControls}>
          <button
            className={`${styles.filterButton} ${filter === 'all' ? styles.active : ''}`}
            onClick={() => setFilter('all')}
          >
            {t.employeeMeetings?.filters?.all || 'All Meetings'}
          </button>
          <button
            className={`${styles.filterButton} ${filter === 'upcoming' ? styles.active : ''}`}
            onClick={() => setFilter('upcoming')}
          >
            {t.employeeMeetings?.filters?.upcoming || 'Upcoming'}
          </button>
          <button
            className={`${styles.filterButton} ${filter === 'ongoing' ? styles.active : ''}`}
            onClick={() => setFilter('ongoing')}
          >
            {t.employeeMeetings?.filters?.ongoing || 'Ongoing'}
          </button>
          <button
            className={`${styles.filterButton} ${filter === 'completed' ? styles.active : ''}`}
            onClick={() => setFilter('completed')}
          >
            {t.employeeMeetings?.filters?.completed || 'Completed'}
          </button>
        </div>
      )}

      <div className={styles.wrapper}>
        <div className={styles.list}>
          {filteredMeetings.map((m, i) => {
            const id = m._id || m.id || i;

            const participants = Array.isArray(m.participants)
              ? m.participants.map((p) => users[p] || "Unknown").join(", ")
              : "—";

            const scheduledById =
              m.scheduledBy?._id || m.scheduledBy?.id || m.scheduledBy;

            const scheduledBy = users[scheduledById] || "Unknown";

            return (
              <MeetingCard
                key={id}
                meeting={m}
                participants={participants}
                scheduledBy={scheduledBy}
              />
            );
          })}

          {!loading && filteredMeetings.length === 0 && meetings.length > 0 && (
            <div className={styles.empty}>
              <div className={styles.emptyIcon}>📅</div>
              <h3 className={styles.emptyTitle}>{emptyFilterTitle}</h3>
              <p className={styles.emptyDescription}>{emptyFilterDesc}</p>
            </div>
          )}

          {!loading && meetings.length === 0 && (
            <div className={styles.empty}>
              <div className={styles.emptyIcon}>📅</div>
              <h3 className={styles.emptyTitle}>{noMeetingsTitle}</h3>
              <p className={styles.emptyDescription}>{noMeetingsDesc}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}