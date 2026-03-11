import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/auth/AuthContext";

export default function ProtectedRoute({ children, roles = [] }) {
  const auth = useContext(AuthContext);
  const user = auth?.user;
  const role = auth?.role;

  // Not logged in
  if (!user) return <Navigate to="/login" replace />;

  // If roles are specified, enforce role membership
  if (Array.isArray(roles) && roles.length > 0 && !roles.includes(role)) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
