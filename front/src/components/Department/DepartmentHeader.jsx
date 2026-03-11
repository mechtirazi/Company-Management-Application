export default function DepartmentHeader({ name, manager }) {
  return (
    <>
      <h2>Department: {name}</h2>
      <p>
        <strong>Manager:</strong> {manager}
      </p>
    </>
  );
}
