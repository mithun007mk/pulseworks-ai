import React from "react";

function formatRelativeTime(isoString) {
  const diffSec = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
  if (diffSec < 60) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return new Date(isoString).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });
}

export default function ActivityFeed({ activities, loading }) {
  return (
    <aside className="activity-panel">
      <h2 className="panel-heading">Activity feed</h2>
      {loading ? (
        <p className="muted-text">Loading activity...</p>
      ) : activities.length === 0 ? (
        <p className="muted-text">No recent workspace activity yet.</p>
      ) : (
        <ul className="activity-list">
          {activities.map((item) => (
            <li key={item._id} className="activity-item">
              <span className="activity-dot" />
              <div className="activity-body">
                <p className="activity-message">{item.message}</p>
                <span className="activity-time">
                  {formatRelativeTime(item.createdAt)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
