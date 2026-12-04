import React, { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  createTaskRequest,
  fetchActivities,
  fetchTasks,
} from "../services/taskService";
import TaskCard from "../components/TaskCard";
import ActivityFeed from "../components/ActivityFeed";
import CreateTaskModal from "../components/CreateTaskModal";

const FILTER_TABS = ["All", "To do", "Doing", "Done"];

export default function TasksDashboardPage() {
  const { searchQuery } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [activeTab, setActiveTab] = useState("All");
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [loadingActivities, setLoadingActivities] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const loadTasks = useCallback(async () => {
    setLoadingTasks(true);
    setError("");
    try {
      const data = await fetchTasks({
        status: activeTab,
        search: searchQuery,
      });
      setTasks(data.tasks || []);
    } catch (err) {
      setError(err.message || "Failed to load tasks.");
    } finally {
      setLoadingTasks(false);
    }
  }, [activeTab, searchQuery]);

  const loadActivities = useCallback(async () => {
    setLoadingActivities(true);
    try {
      const data = await fetchActivities();
      setActivities(data.activities || []);
    } catch {
      // non-blocking
    } finally {
      setLoadingActivities(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  const handleCreateTask = async (payload) => {
    setCreating(true);
    try {
      await createTaskRequest(payload);
      setModalOpen(false);
      await Promise.all([loadTasks(), loadActivities()]);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="dashboard-grid">
      <section className="tasks-main">
        <div className="dashboard-header">
          <h1 className="page-title">Tasks</h1>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setModalOpen(true)}
          >
            + New Task
          </button>
        </div>

        <div className="filter-tabs" role="tablist" aria-label="Task status filter">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              className={`filter-tab ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {error && <div className="error-banner">{error}</div>}

        {loadingTasks ? (
          <p className="muted-text">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <p>No tasks found for this filter.</p>
            <button
              type="button"
              className="btn-primary btn-sm"
              onClick={() => setModalOpen(true)}
            >
              + New Task
            </button>
          </div>
        ) : (
          <div className="task-cards-grid">
            {tasks.map((task) => (
              <TaskCard key={task._id} task={task} />
            ))}
          </div>
        )}
      </section>

      <ActivityFeed activities={activities} loading={loadingActivities} />

      <CreateTaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreateTask}
        submitting={creating}
      />
    </div>
  );
}
