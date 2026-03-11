import React, { useState } from "react";
import styles from "./ChangePasswordForm.module.css";
import { changePassword } from "../../api/users";

export default function ChangePasswordForm() {
  const [passwords, setPasswords] = useState({
    current: "",
    newPassword: "",
    confirm: "",
  });

  const submit = async (e) => {
    e.preventDefault();

    const { current, newPassword, confirm } = passwords;

    if (!current.trim()) return alert("Enter your current password.");
    if (!newPassword || newPassword.length < 6)
      return alert("New password must be at least 6 characters.");
    if (newPassword !== confirm) return alert("Passwords do not match.");

    const payload = {
      current,
      oldPassword: current,
      currentPassword: current,
      newPassword,
      password: newPassword,
    };

    try {
      await changePassword(payload);
      alert("Password updated.");
      setPasswords({ current: "", newPassword: "", confirm: "" });
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to change password";

      alert(msg);
    }
  };

  return (
    <div className={styles.card}>
      <h4>Change password</h4>

      <form onSubmit={submit} className={styles.form}>
        <input
          type="password"
          placeholder="Current password"
          value={passwords.current}
          onChange={(e) =>
            setPasswords({ ...passwords, current: e.target.value })
          }
        />

        <input
          type="password"
          placeholder="New password"
          value={passwords.newPassword}
          onChange={(e) =>
            setPasswords({ ...passwords, newPassword: e.target.value })
          }
        />

        <input
          type="password"
          placeholder="Confirm new password"
          value={passwords.confirm}
          onChange={(e) =>
            setPasswords({ ...passwords, confirm: e.target.value })
          }
        />

        <button type="submit">Update password</button>
      </form>
    </div>
  );
}
