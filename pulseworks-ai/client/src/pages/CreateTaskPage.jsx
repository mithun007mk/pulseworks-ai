import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import CreateTaskForm from "../components/CreateTaskForm";
import { createTaskRequest } from "../services/taskService";

export default function CreateTaskPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      const data = await createTaskRequest(payload);
      navigate(`/tasks/${data.task._id}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="standalone-form-wrap">
      <div className="modal-card">
        <CreateTaskForm
          onSubmit={handleSubmit}
          onCancel={() => navigate("/tasks")}
          submitting={submitting}
        />
      </div>
    </div>
  );
}
