import React from "react";
import styles from "./DepartmentFilter.module.css";

const DepartmentFilter = ({ filterName, setFilterName, setPage }) => (
  <div className={styles.filterWrap}>
    <input
      type="text"
      placeholder="Filter by department name..."
      value={filterName}
      onChange={(e) => {
        setFilterName(e.target.value);
        setPage(1);
      }}
      className={styles.input}
      aria-label="Filter departments by name"
    />
  </div>
);

export default DepartmentFilter;
