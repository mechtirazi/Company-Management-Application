import { useEffect, useState } from "react";
import { fetchLogs } from "../api/logs";

export default function useLogs(token) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterUser, setFilterUser] = useState("");
  const [filterAction, setFilterAction] = useState("");
  const [page, setPage] = useState(1);
  const [expandedIdx, setExpandedIdx] = useState(null);

  const rowsPerPage = 10;

  useEffect(() => {
    setLoading(true);
    fetchLogs(token)
      .then((data) => {
        setLogs(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [token]);

  const filteredLogs = logs.filter((log) => {
    const userStr =
      typeof log.user === "object" && log.user
        ? log.user.name || ""
        : typeof log.user === "string"
          ? log.user
          : "";

    const actionStr = log.action || "";

    return (
      userStr.toLowerCase().includes(filterUser.toLowerCase()) &&
      actionStr.toLowerCase().includes(filterAction.toLowerCase())
    );
  });

  const totalPages = Math.ceil(filteredLogs.length / rowsPerPage);
  const paginatedLogs = filteredLogs.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  return {
    loading,
    error,
    filterUser,
    setFilterUser,
    filterAction,
    setFilterAction,
    page,
    setPage,
    totalPages,
    paginatedLogs,
    filteredLogs,
    expandedIdx,
    setExpandedIdx,
  };
}
