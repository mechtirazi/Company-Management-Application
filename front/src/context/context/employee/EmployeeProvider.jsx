import React from "react";
import { EmployeeContext } from "./EmployeeContext";
import useEmployeeData from "../../hooks/useEmployeeData";

export default function EmployeeProvider({ children }) {
  const { data, loading, refresh } = useEmployeeData();

  return (
    <EmployeeContext.Provider value={{ data, loading, refresh }}>
      {children}
    </EmployeeContext.Provider>
  );
}
