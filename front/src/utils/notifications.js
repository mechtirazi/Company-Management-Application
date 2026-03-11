export const mapAudience = (aud) => {
  switch (aud) {
    case "All users":
      return "All";
    case "All employees":
      return "Employees";
    case "Department":
      return "Department";
    case "Specific User":
      return "Specific";
    default:
      return "";
  }
};

export const normalizeDepartments = (departments) =>
  departments.map((dep) => {
    if (typeof dep === "string") return { id: dep, name: dep };
    return { id: dep._id || dep.id, name: dep.name || dep.label };
  });

export const normalizeUsers = (users) =>
  users.map((u) => ({ id: u._id, name: u.name, role: u.role }));
