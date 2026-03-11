import React from "react";
import useAuth from "../../hooks/useAuth";
import styles from "./LogoutButton.module.css";

export default function LogoutButton() {
  const { logout } = useAuth();

  return (
    <button onClick={logout} className={styles.button}>
      Logout
    </button>
  );
}
