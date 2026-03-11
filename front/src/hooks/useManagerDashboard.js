import { useContext } from "react";
import { ManagerContext } from "../context/context/manager/ManagerContext";

// Thin wrapper around ManagerContext so existing components/hooks can keep using
// `useManagerDashboard()` but the provider (`ManagerProvider`) owns the logic.
export const useManagerDashboard = () => {
  const context = useContext(ManagerContext);
  if (context === undefined) {
    throw new Error(
      "useManagerDashboard must be used within a ManagerProvider"
    );
  }
  return context;
};
