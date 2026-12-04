import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  deleteAttachmentRequest,
  deleteTaskRequest,
  fetchTaskById,
  updateTaskRequest,
  uploadAttachmentRequest,
} from "../services/taskService";
import { StatusBadge, PriorityBadge, formatDueDate } from "../components/Badges";
import AttachmentsSection from "../components/AttachmentsSection";
import AiContextPanel from "../components/AiContextPanel";

const STATUSES = ["To do", "Doing", "Done"];
const PRIORITIES = ["Low", "Medium", "High", "Urgent"];

export default function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editError, setEditError] = useState("");

  const loadTask = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchTaskById(id);
      setTask(data.task);
      setEditTitle(data.task.title);
      setEditDesc(data.task.description || "");
    } catch (err) {
      setError(err.message || "Failed to load task.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  const handleFieldUpdate = async (patch) => {
    try {
      const data = await updateTaskRequest(id, patch);
      setTask(data.task);
    } catch (err) {
      setError(err.message || "Update failed.");
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setEditError("");
    const trimmed = editTitle.trim();
    if (trimmed.length < 3 || trimmed.length > 120) {
      setEditError("Title must be 3-120 characters");
      return;
    }
    await handleFieldUpdate({ title: trimmed, description: editDesc.trim() });
    setEditing(false);
  };

  const handleDeleteTask = async () => {
    if (!window.confirm("Delete this task and all its attachments?")) return;
    try {
      await deleteTaskRequest(id);
      navigate("/tasks");
    } catch (err) {
      setError(err.message || "Failed to delete task.");
    }
  };

  const handleUploadAttachment = async (file) => {
    setUploading(true);
    try {
      const data = await uploadAttachmentRequest(id, file);
      setTask((prev) => ({ ...prev, attachments: data.attachments }));
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    try {
      const data = await deleteAttachmentRequest(id, attachmentId);
      setTask((prev) => ({ ...prev, attachments: data.attachments }));
    } catch (err) {
      setError(err.message || "Failed to delete attachment.");
    }
  };

  if (loading) return <p className="muted-text">Loading task details...</p>;
  if (error && !task) return <div className="error-banner">{error}</div>;
  if (!task) return null;

  return (
    <div className="task-detail-wrapper">
      <div className="breadcrumb-row">
        <Link to="/tasks" className="back-link">
          ← Back to Tasks
        </Link>
        <div className="detail-actions">
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => setEditing((v) => !v)}
          >
            {editing ? "Close edit" : "Edit"}
          </button>
          <button
            type="button"
            className="btn-danger btn-sm"
            onClick={handleDeleteTask}
          >
            Delete task
          </button>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="task-detail-split">
        <div className="detail-primary-col">
          <div className="detail-card">
            {editing ? (
              <form onSubmit={handleSaveEdit} className="inline-edit-form">
                <div className="form-group">
                  <label htmlFor="edit-title">Title</label>
                  <input
                    id="edit-title"
                    type="text"
                    className={`form-input ${editError ? "input-error" : ""}`}
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                  />
                  {editError && <span className="field-error">{editError}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="edit-desc">Description</label>
                  <textarea
                    id="edit-desc"
                    rows={4}
                    className="form-textarea"
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn-primary btn-sm">
                  Save changes
                </button>
              </form>
            ) : (
              <>
                <h1 className="detail-title">{task.title}</h1>
                <div className="detail-badges-row">
                  <StatusBadge status={task.status} />
                  <PriorityBadge priority={task.priority} />
                  <span className="task-due-date">
                    {formatDueDate(task.dueDate)}
                  </span>
                </div>

                <div className="quick-controls">
                  <label>
                    Status:
                    <select
                      className="form-select inline-select"
                      value={task.status}
                      onChange={(e) =>
                        handleFieldUpdate({ status: e.target.value })
                      }
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Priority:
                    <select
                      className="form-select inline-select"
                      value={task.priority}
                      onChange={(e) =>
                        handleFieldUpdate({ priority: e.target.value })
                      }
                    >
                      {PRIORITIES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="detail-description">
                  {task.description || "No description provided for this task."}
                </div>
              </>
            )}
          </div>

          <div className="detail-card">
            <AttachmentsSection
              attachments={task.attachments || []}
              onUpload={handleUploadAttachment}
              onDelete={handleDeleteAttachment}
              uploading={uploading}
            />
          </div>
        </div>

        <AiContextPanel task={task} />
      </div>
    </div>
  );
}
