import React, { useState, useEffect, useCallback } from "react";
import { AuthContext } from "./AuthContext";
import { getMe } from "../../api/users";

export default function AuthProvider({ children }) {
  const [isLoading, setIsLoading] = useState(true);
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem("token") || null;
    } catch {
      return null;
    }
  });
  const [role, setRole] = useState(() => {
    try {
      return localStorage.getItem("role") || null;
    } catch {
      return null;
    }
  });
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem("user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const loadCurrentUser = useCallback(
    async (tok) => {
      if (!tok) return setUser(null);
      try {
        const me = await getMe(tok);
        // sanitize user: remove sensitive fields before storing
        const { password: _password, ...safeUser } = me || {};
        setUser(safeUser);
        try {
          localStorage.setItem("user", JSON.stringify(safeUser));
        } catch {
          // ignore localStorage write errors
        }
        // if backend returned role, keep it in sync
        if (safeUser.role) setRole(safeUser.role);
      } catch {
        // failed to fetch user (invalid/expired token) — clear auth
        setUser(null);
        setToken(null);
        setRole(null);
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("user");
      }
    },
    [setUser]
  );

  useEffect(() => {
    async function initAuth() {
      if (token) {
        await loadCurrentUser(token);
      } else {
        setUser(null);
        try {
          localStorage.removeItem("user");
        } catch {
          // ignore
        }
      }
      setIsLoading(false);
    }
    initAuth();
  }, [token, loadCurrentUser]);

  // (debug removed)

  const login = (tok, roleValue) => {
    // store token/role and then fetch full user data
    // Accept either a token string or a login response object that contains the token.
    const tokenValue =
      typeof tok === "string"
        ? tok
        : tok && (tok.token || tok.accessToken || (tok.data && tok.data.token))
          ? tok.token || tok.accessToken || tok.data.token
          : null;

    return new Promise((resolve) => {
      const doLogin = async () => {
        if (!tokenValue) {
          // If we couldn't extract a token, still set role if provided and return early
          if (roleValue) {
            localStorage.setItem("role", roleValue);
            setRole(roleValue);
          }
          resolve();
          return;
        }

        // Basic sanity check: warn if token doesn't look like a JWT
        // JWTs have three dot-separated parts (header.payload.signature)
        const looksLikeJwt =
          typeof tokenValue === "string" && tokenValue.split(".").length === 3;
        if (!looksLikeJwt) {
          // This likely means the backend returned a legacy/session id token.
          // Keep storing it for backward compatibility but warn so maintainers
          // can detect mixing auth schemes.
        }

        localStorage.setItem("token", tokenValue);
        if (roleValue) localStorage.setItem("role", roleValue);
        setToken(tokenValue);
        if (roleValue) setRole(roleValue);
        await loadCurrentUser(tokenValue);
        resolve();
      };
      doLogin();
    });
  };

  const logout = useCallback(() => {
    try {
      // notify server that this user went offline (if socket is available)
      // initSocket is lazy and will return the existing socket instance
      const { initSocket } = require("../../hooks/useOnlineUsers");
      const s = initSocket();
      const id = (user && (user._id || user.id));
      if (s && id) s.emit("userOffline", id);
    } catch (e) {
      // ignore if socket not available
    }

    // Clear all auth data from localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");

    // Reset all state
    setToken(null);
    setRole(null);
    setUser(null);
  }, [user]);

  // Don't render children until initial auth check is complete
  if (isLoading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <div style={{ fontSize: 24, color: "#3b82f6" }}>
          Loading authentication...
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role,
        login,
        logout,
        isAuthenticated: !!token && !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
