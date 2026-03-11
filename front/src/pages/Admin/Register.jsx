import React, { useState, useContext, useEffect } from "react";
import { AuthContext } from "../../context/auth/AuthContext";
import { apiRequest } from "../../utils/api";
import styles from "./Register.module.css";

const ROLES = ["Admin", "Manager", "Employee"];

const Register = () => {
  const { token, user } = useContext(AuthContext); // user object from context
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "Employee",
  });
  const [status, setStatus] = useState({ error: "", success: "" });
  const [loading, setLoading] = useState(false);

  // Admin-only access check
  useEffect(() => {
    if (!user || user.role !== "Admin") {
      setStatus({ error: "Access denied. Admins only.", success: "" });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      setStatus({ error: "Invalid email format.", success: "" });
      return false;
    }
    if (form.password.length < 6) {
      setStatus({
        error: "Password must be at least 6 characters.",
        success: "",
      });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ error: "", success: "" });

    if (!validateForm()) return;

    setLoading(true);
    try {
      await apiRequest("/auth/register", "POST", form, token);
      setStatus({ success: "User registered successfully!", error: "" });
      setForm({ name: "", email: "", password: "", role: "Employee" });
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || "Registration failed";
      setStatus({ error: message, success: "" });
    } finally {
      setLoading(false);
    }
  };

  if (status.error === "Access denied. Admins only.") {
    return <p className="text-red-500 mt-6 text-center">{status.error}</p>;
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Register New User</h1>
        <p className={styles.subtitle}>
          Create a new user account with specified role and permissions
        </p>
      </header>

      <div className={styles.formCard}>
        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Name</label>
            <input
              name="name"
              type="text"
              placeholder="Enter full name"
              value={form.name}
              onChange={handleChange}
              required
              className={styles.input}
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Email</label>
            <input
              name="email"
              type="email"
              placeholder="Enter email address"
              value={form.email}
              onChange={handleChange}
              required
              className={styles.input}
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Password</label>
            <input
              name="password"
              type="password"
              placeholder="Minimum 6 characters"
              value={form.password}
              onChange={handleChange}
              required
              className={styles.input}
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Role</label>
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className={styles.select}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" disabled={loading} className={styles.button}>
            {loading ? "Registering..." : "Register User"}
          </button>
        </form>

        {status.error && <div className={styles.error}>{status.error}</div>}
        {status.success && (
          <div className={styles.success}>{status.success}</div>
        )}
      </div>
    </div>
  );
};

export default Register;
