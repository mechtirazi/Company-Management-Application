import { useContext } from "react";
import { ManagerContext } from "../context/context/manager/ManagerContext";

export const useManager = () => {
  const context = useContext(ManagerContext);
  if (context === undefined) {
    throw new Error("useManager must be used within a ManagerProvider");
  }
  return context;
};
