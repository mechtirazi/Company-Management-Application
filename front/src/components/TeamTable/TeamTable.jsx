import React from "react";
import { useSettings } from "../../context/SettingsContext";
import useAuth from "../../hooks/useAuth";
import useOnlineUsers from "../../hooks/useOnlineUsers";
import TRANSLATIONS from "../../utils/translations";

const TeamTable = ({ members = [], empTeamMap = {}, departments = [] }) => {
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings?.language] || TRANSLATIONS.en;
  const headers = t.teamTable?.headers || ["Name", "Role", "Department", "Team", "Email", "Status"];
  const { user } = useAuth();
  const { onlineUsers } = useOnlineUsers(user ? (user._id || user.id) : null);
  return (
    <table style={{ width: "100%", borderCollapse: "collapse" }} dir={settings?.language === "ar" ? "rtl" : "ltr"}>
      <thead>
        <tr style={{ backgroundColor: "#f8fafc" }}>
          {headers.map((h) => (
            <th key={h}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {members.map((m) => {
          const idKey = (m._id || m.id);
          const isOnline = idKey && onlineUsers && onlineUsers.has(String(idKey));

          return (
            <tr key={idKey || m.email}>
              <td>{m.name}</td>
              <td>{m.role}</td>
              <td>{departments.find((d) => d._id === m.department)?.name || t.teamTable?.noData || "-"}</td>
              <td>{empTeamMap[m._id] || empTeamMap[m.id] || t.teamTable?.noData || "-"}</td>
              <td>{m.email}</td>
              <td style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span
                  aria-hidden
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 9999,
                    backgroundColor: isOnline ? "#10b981" : "#9ca3af",
                    display: "inline-block",
                  }}
                />
                <span>{isOnline ? (t.online || "Online") : (t.offline || "Offline")}</span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

export default TeamTable;
