import React from "react";

export function StatusBadge({ status }) {
  const cls =
    status === "Done"
      ? "badge-status-done"
      : status === "Doing"
      ? "badge-status-doing"
      : "badge-status-todo";

  return <span className={`pill-badge ${cls}`}>{status}</span>;
}

export function PriorityBadge({ priority }) {
  const key = (priority || "Medium").toLowerCase();
  return <span className={`pill-badge badge-priority-${key}`}>{priority}</span>;
}

export function formatDueDate(dateValue) {
  if (!dateValue) return "No due date";
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "No due date";
  const day = String(d.getDate()).padStart(2, "0");
  const month = d.toLocaleString("en-US", { month: "short" });
  return `Due ${day}-${month}`;
}

export function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
