import RecentActivityItem from "../RecentActivityItem";

export default function RecentActivityList({ logs }) {
  if (logs.length === 0) return <p>No recent activity.</p>;

  return (
    <>
      {logs.map((log) => (
        <RecentActivityItem key={log._id || log.id} log={log} />
      ))}
    </>
  );
}
