import React from "react";

export default function EmployeeTable({
  employees = [],
  departmentNameMap = {},
}) {
  if (!employees || employees.length === 0) return <p>No employees.</p>;

  return (
    <table style={{ width: "100%", borderCollapse: "collapse" }}>
      <thead>
        <tr>
          <th style={{ textAlign: "left", padding: "8px" }}>Name</th>
          <th style={{ textAlign: "left", padding: "8px" }}>Email</th>
          <th style={{ textAlign: "left", padding: "8px" }}>Role</th>
          <th style={{ textAlign: "left", padding: "8px" }}>Department</th>
        </tr>
      </thead>
      <tbody>
        {employees.map((e) => (
          <tr key={e._id || e.id}>
            <td style={{ padding: "8px", borderTop: "1px solid #eee" }}>
              {e.name || e.fullName || e.username || "-"}
            </td>
            <td style={{ padding: "8px", borderTop: "1px solid #eee" }}>
              {e.email || "-"}
            </td>
            <td style={{ padding: "8px", borderTop: "1px solid #eee" }}>
              {e.role || "Employee"}
            </td>
            <td style={{ padding: "8px", borderTop: "1px solid #eee" }}>
              {departmentNameMap[e.department || e.dept || ""] || "-"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
