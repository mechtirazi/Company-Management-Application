export default function DepartmentList({ departments }) {
  if (departments.length === 0) return <p>No departments found.</p>;

  return (
    <>
      {departments.map((d) => (
        <div key={d._id}>
          <strong>{d.name}</strong>
          {d.manager && (
            <div>
              Manager:{" "}
              {typeof d.manager === "object" ? d.manager.name : d.manager}
            </div>
          )}
        </div>
      ))}
    </>
  );
}
