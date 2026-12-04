import React, { useEffect, useState } from "react";
import { fetchTasks } from "../services/taskService";

export default function AnalyticsPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks()
      .then((data) => setTasks(data.tasks || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const total = tasks.length;
  const todo = tasks.filter((t) => t.status === "To do").length;
  const doing = tasks.filter((t) => t.status === "Doing").length;
  const done = tasks.filter((t) => t.status === "Done").length;
  const urgent = tasks.filter((t) => t.priority === "Urgent").length;
  const completionRate = total ? Math.round((done / total) * 100) : 0;

  return (
    <div className="simple-page">
      <h1 className="page-title">Analytics</h1>
      {loading ? (
        <p className="muted-text">Calculating workspace metrics...</p>
      ) : (
        <div className="metrics-grid">
          <div className="metric-card">
            <span className="metric-label">Total Tasks</span>
            <strong className="metric-value">{total}</strong>
          </div>
          <div className="metric-card">
            <span className="metric-label">To do</span>
            <strong className="metric-value">{todo}</strong>
          </div>
          <div className="metric-card">
            <span className="metric-label">Doing</span>
            <strong className="metric-value">{doing}</strong>
          </div>
          <div className="metric-card">
            <span className="metric-label">Done</span>
            <strong className="metric-value">{done}</strong>
          </div>
          <div className="metric-card">
            <span className="metric-label">Urgent Priority</span>
            <strong className="metric-value">{urgent}</strong>
          </div>
          <div className="metric-card">
            <span className="metric-label">Completion Rate</span>
            <strong className="metric-value">{completionRate}%</strong>
          </div>
        </div>
      )}
    </div>
  );
}
