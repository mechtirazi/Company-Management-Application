import React from "react";

const LogsPagination = ({ page, totalPages, setPage }) => (
  <div style={{ marginTop: 16, textAlign: "center" }}>
    <button onClick={() => setPage(page - 1)} disabled={page === 1}>
      Previous
    </button>
    <span style={{ margin: "0 12px" }}>
      Page {page} of {totalPages}
    </span>
    <button onClick={() => setPage(page + 1)} disabled={page === totalPages}>
      Next
    </button>
  </div>
);

export default LogsPagination;
