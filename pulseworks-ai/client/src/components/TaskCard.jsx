import React from "react";
import { useNavigate } from "react-router-dom";
import { StatusBadge, PriorityBadge, formatDueDate } from "./Badges";

export default function TaskCard({ task }) {
  const navigate = useNavigate();

  return (
    <article
      className="task-card"
      onClick={() => navigate(`/tasks/${task._id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          navigate(`/tasks/${task._id}`);
        }
      }}
    >
      <h3 className="task-card-title" title={task.title}>
        {task.title}
      </h3>

      <div className="task-card-badges">
        <StatusBadge status={task.status} />
        <PriorityBadge priority={task.priority} />
      </div>

      <div className="task-card-footer">
        <span className="task-due-date">{formatDueDate(task.dueDate)}</span>
        {task.attachments?.length > 0 && (
          <span className="task-attachment-count">
            {task.attachments.length} file{task.attachments.length > 1 ? "s" : ""}
          </span>
        )}
      </div>
    </article>
  );
}
