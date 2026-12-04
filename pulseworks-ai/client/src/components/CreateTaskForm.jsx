import React, { useState } from "react";

const STATUSES = ["To do", "Doing", "Done"];
const PRIORITIES = ["Low", "Medium", "High", "Urgent"];

export default function CreateTaskForm({ onSubmit, onCancel, submitting }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("To do");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");
  const [titleError, setTitleError] = useState("");
  const [formError, setFormError] = useState("");

  const validateTitle = (value) => {
    const trimmed = value.trim();
    if (trimmed.length < 3 || trimmed.length > 120) {
      return "Title must be 3-120 characters";
    }
    return "";
  };

  const handleTitleBlur = () => {
    setTitleError(validateTitle(title));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const err = validateTitle(title);
    if (err) {
      setTitleError(err);
      return;
    }

    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        dueDate: dueDate || null,
      });
    } catch (apiErr) {
      setFormError(apiErr.message || "Failed to save task.");
    }
  };

  return (
    <form className="create-task-form" onSubmit={handleSubmit} noValidate>
      <h2 className="modal-title">New Task</h2>

      {formError && <div className="error-banner">{formError}</div>}

      <div className="form-group">
        <label htmlFor="task-title">Title</label>
        <input
          id="task-title"
          type="text"
          className={`form-input ${titleError ? "input-error" : ""}`}
          placeholder="Enter task title (3-120 characters)"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (titleError) setTitleError(validateTitle(e.target.value));
          }}
          onBlur={handleTitleBlur}
          maxLength={140}
        />
        {titleError && <span className="field-error">{titleError}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="task-description">Description</label>
        <textarea
          id="task-description"
          className="form-textarea"
          rows={4}
          placeholder="Add task scope, acceptance criteria, or notes..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="metadata-grid">
        <div className="form-group">
          <label htmlFor="task-status">Status</label>
          <select
            id="task-status"
            className="form-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="task-priority">Priority</label>
          <select
            id="task-priority"
            className="form-select"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="task-due-date">Due date</label>
          <input
            id="task-due-date"
            type="date"
            className="form-input"
            placeholder="dd-mm-yyyy"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="btn-secondary"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? "Saving..." : "Save task"}
        </button>
      </div>
    </form>
  );
}
