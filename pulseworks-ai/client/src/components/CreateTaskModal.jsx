import React from "react";
import CreateTaskForm from "./CreateTaskForm";

export default function CreateTaskModal({ isOpen, onClose, onSubmit, submitting }) {
  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card" role="dialog" aria-modal="true" aria-label="New Task">
        <CreateTaskForm
          onSubmit={onSubmit}
          onCancel={onClose}
          submitting={submitting}
        />
      </div>
    </div>
  );
}
