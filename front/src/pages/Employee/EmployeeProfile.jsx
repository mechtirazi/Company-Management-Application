import React, { useEffect, useState } from "react";
import { getMe } from "../../api/users";
import { getDepartments } from "../../api/departments";
import useAuth from "../../hooks/useAuth";
import useOnlineUsers from "../../hooks/useOnlineUsers";
import ProfileHeader from "../../components/Profile/ProfileHeader";
import ProfileLoading from "../../components/Profile/ProfileLoading";
import ProfileError from "../../components/Profile/ProfileError";
import ProfileLayout from "../../components/Profile/ProfileLayout";
import ProfileMainContent from "../../components/Profile/ProfileMainContent";
import ProfileSidebar from "../../components/Profile/ProfileSidebar";
import styles from "./EmployeeProfile.module.css";
import { useSettings } from "../../context/SettingsContext";
import TRANSLATIONS from "../../utils/translations";

export default function EmployeeProfile({ role = "employee" }) {
  const [user, setUser] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { settings } = useSettings();
  const t = TRANSLATIONS[settings.language];
  const { user: authUser } = useAuth();
  useOnlineUsers(authUser ? (authUser._id || authUser.id) : null);

  const fetchUserAndDepartments = async () => {
    setLoading(true);
    setError("");
    try {
      const [userData, departmentsData] = await Promise.all([
        getMe(),
        getDepartments(),
      ]);
      setUser(userData || null);
      setDepartments(departmentsData || []);
    } catch (err) {
      setError(err?.message || t.failedLoadProfile);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserAndDepartments();
  }, []);

  if (loading) {
    return <ProfileLoading />;
  }

  return (
    <div className={styles.container}>
      <ProfileHeader role={role} />

      {error && <ProfileError error={error} />}

      {user && (
        <ProfileLayout>
          <ProfileMainContent
            user={user}
            departments={departments}
            onUpdate={fetchUserAndDepartments}
          />
          <ProfileSidebar
            role={role}
            user={user}
          />
        </ProfileLayout>
      )}
    </div>
  );
}