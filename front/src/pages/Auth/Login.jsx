import React, { useState } from "react";
import styles from "./Login.module.css";
import { useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import useOnlineUsers from "../../hooks/useOnlineUsers";
import { loginUser } from "../../api/auth";
import ErrorMessage from "../../components/ErrorMessage";

const Login = () => {
  const { login, user } = useAuth();
  // ensure this client announces presence when the user object becomes available
  useOnlineUsers(user ? (user._id || user.id) : null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const data = await loginUser(email, password);
      await login(data.token, data.role);
      if (data.role === "Manager") navigate("/manager/dashboard");
      else if (data.role === "Employee") navigate("/employee/dashboard");
      else navigate("/");
    } catch (err) {
      setError(err.message || "Login failed.");
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Login</h1>

        <form className={styles.form} onSubmit={handleSubmit}>
          <input
            className={styles.input}
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            className={styles.input}
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button className={styles.button} type="submit">
            Login
          </button>

          {error && <ErrorMessage>{error}</ErrorMessage>}
        </form>
      </div>
    </div>
  );
};

export default Login;
