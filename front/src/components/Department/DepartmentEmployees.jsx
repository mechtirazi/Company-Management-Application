import EmployeeTable from "../../components/EmployeeTable";

export default function DepartmentEmployees({ employees, departmentName, id }) {
  if (employees.length === 0) {
    return <p>No employees assigned to this department.</p>;
  }

  return (
    <EmployeeTable
      employees={employees}
      departmentNameMap={{ [id]: departmentName }}
    />
  );
}
