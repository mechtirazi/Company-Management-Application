import React, { useState } from "react";
import ManagerMainLayout from "../../layouts/ManagerMainLayout/ManagerMainLayout";
import { useTeam } from "../../hooks/useTeam";
import StatCard from "../../components/StatCard/StatCard";
import TeamTable from "../../components/TeamTable/TeamTable";
import { useSettings } from "../../context/SettingsContext";
import useAuth from "../../hooks/useAuth";
import useOnlineUsers from "../../hooks/useOnlineUsers";
import TRANSLATIONS from "../../utils/translations";
import styles from "./ManagerTeam.module.css";

const ManagerTeam = () => {
  const { team, empTeamMap, departments, loading, error } = useTeam();
  const [search, setSearch] = useState("");
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings.language];
  const { user } = useAuth();
  const { onlineUsers } = useOnlineUsers(user ? (user._id || user.id) : null);

  const filtered = team.filter((m) => {
    const q = (search || "").trim().toLowerCase();
    if (!q) return true;

    // employee name possibilities
    const name = (
      m.name ||
      m.fullName ||
      `${m.firstName || ""} ${m.lastName || ""}`
    )
      .trim()
      .toLowerCase();

    const email = (m.email || "").toLowerCase();

    const idKey = (m._id || m.id) && (m._id || m.id).toString();
    const tn = (empTeamMap[idKey] || "").toLowerCase();

    return (
      (name && name.includes(q)) ||
      (email && email.includes(q)) ||
      (tn && tn.includes(q))
    );
  });

  // number of currently online members from the filtered set
  const onlineCount = filtered.filter((e) => {
    const idKey = (e._id || e.id);
    return idKey && onlineUsers && onlineUsers.has(idKey.toString());
  }).length;

  return (
    <ManagerMainLayout>
      <div className={styles.container} dir={settings.language === "ar" ? "rtl" : "ltr"}>
        <h1 className={styles.title}>
          {t.team}
        </h1>
        <p className={styles.subtitle}>
          {t.manageYourTeamMembers}
        </p>

        <div className={styles.searchWrapper}>
          <input
            type="text"
            placeholder={t.searchPlaceholderShort || "Search..."}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={styles.searchInput}
          />
        </div>

        <div className={styles.statsGrid}>
          <StatCard
            value={filtered.length}
            label={t.managerTeam.employees}
            color="#3b82f6"
            icon="👥"
          />
          <StatCard
            value={onlineCount}
            label={t.active}
            color="#10b981"
            icon="✅"
          />
        </div>

        <div className={styles.tableWrapper}>
          {loading ? (
            <p className={styles.loading}>Loading...</p>
          ) : error ? (
            <p className={styles.error}>{error}</p>
          ) : filtered.length === 0 ? (
            <p className={styles.noData}>No employees found in your department.</p>
          ) : (
            <TeamTable
              members={filtered}
              empTeamMap={empTeamMap}
              departments={departments}
            />
          )}
        </div>
      </div>
    </ManagerMainLayout>
  );
};

export default ManagerTeam;
