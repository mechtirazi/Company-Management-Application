import React from "react";
import { useParams } from "react-router-dom";
import MainLayout from "../../layouts/MainLayout/MainLayout";
import DepartmentHeader from "../../components/Department/DepartmentHeader";
import DepartmentEmployees from "../../components/Department/DepartmentEmployees";
import useDepartments from "../../hooks/useDepartment";

export default function DepartmentDetails() {
  const { id } = useParams();
  const token = localStorage.getItem("token"); // Get token directly

  const { departments, employees, loading, error } = useDepartments(token);

  // Find the specific department
  const department = departments.find((d) => d._id === id);
  const departmentName = department?.name || "";
  const managerName = department?.manager?.name || "";

  // Filter employees in this department
  // Employees may reference department as an object (e.g. { department: { _id: '...' } })
  // or as an id field (department or departmentId). Support all shapes.
  const departmentEmployees = employees.filter((e) => {
    if (!e) return false;
    // If employee has a nested department object
    if (e.department && (e.department._id === id || e.department === id))
      return true;
    // Legacy or alternative field
    if (e.departmentId && e.departmentId === id) return true;
    return false;
  });

  return (
    <MainLayout>
      <div
        className="department-details-page"
        style={{ padding: "20px", minWidth: "160vh" }}
      >
        {loading && <p>Loading...</p>}
        {error && <p className="error">{error}</p>}

        {!loading && !error && department && (
          <>
            <DepartmentHeader name={departmentName} manager={managerName} />
            <h3>Employees ({departmentEmployees.length})</h3>
            <DepartmentEmployees
              employees={departmentEmployees}
              departmentName={departmentName}
              id={id}
            />
          </>
        )}

        {!loading && !error && !department && (
          <p className="error">Department not found.</p>
        )}
      </div>
    </MainLayout>
  );
}
