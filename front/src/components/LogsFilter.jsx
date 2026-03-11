import React from "react";

const LogsFilter = ({
  filterUser,
  setFilterUser,
  filterAction,
  setFilterAction,
}) => (
  <div style={{ marginBottom: 16 }}>
    <input
      type="text"
      placeholder="Filter by user"
      value={filterUser}
      onChange={(e) => {
        setFilterUser(e.target.value);
      }}
      style={{ marginRight: 8 }}
    />
    <input
      type="text"
      placeholder="Filter by action"
      value={filterAction}
      onChange={(e) => {
        setFilterAction(e.target.value);
      }}
    />
  </div>
);

export default LogsFilter;
