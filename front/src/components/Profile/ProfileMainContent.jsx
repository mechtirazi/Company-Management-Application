import React from "react";
import ProfileCard from "../ProfileCard/ProfileCard";
import ChangePasswordForm from "../ChangePasswordForm/ChangePasswordForm";
import styles from "../../pages/Employee/EmployeeProfile.module.css";

export default function ProfileMainContent({ user, departments, onUpdate }) {
  const getDepartmentName = () => {
    if (!user || !user.department || !Array.isArray(departments)) {
      return "—";
    }
    
    const found = departments.find(
      (dep) => dep._id === user.department || dep.id === user.department
    );
    return found && found.name ? found.name : "—";
  };

  return (
    <div className={styles.mainContent}>
      <ProfileCard 
        user={user} 
        departmentName={getDepartmentName()} 
        onUpdate={onUpdate}
      />
      <ChangePasswordForm />
    </div>
  );
}