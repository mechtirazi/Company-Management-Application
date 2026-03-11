import React from "react";
import styles from "./TeamList.module.css";

export const TeamList = ({ team = [], maxItems = 5 }) => {
  return (
    <div className={styles.teamList}>
      {team.slice(0, maxItems).map((member) => (
        <div key={member._id} className={styles.teamMember}>
          <div className={styles.memberName}>{member.name}</div>
          <div className={styles.memberInfo}>
            {member.role} • {member.department}
          </div>
        </div>
      ))}
    </div>
  );
};
