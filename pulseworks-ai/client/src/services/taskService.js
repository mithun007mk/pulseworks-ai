import { apiRequest } from "./api";

export const fetchTasks = ({ status, priority, search } = {}) => {
  const params = new URLSearchParams();
  if (status && status !== "All") params.append("status", status);
  if (priority && priority !== "All") params.append("priority", priority);
  if (search && search.trim()) params.append("search", search.trim());
  const qs = params.toString();
  return apiRequest(`/api/v1/tasks${qs ? `?${qs}` : ""}`);
};

export const fetchTaskById = (id) => apiRequest(`/api/v1/tasks/${id}`);

export const createTaskRequest = (payload) =>
  apiRequest("/api/v1/tasks", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateTaskRequest = (id, payload) =>
  apiRequest(`/api/v1/tasks/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

export const deleteTaskRequest = (id) =>
  apiRequest(`/api/v1/tasks/${id}`, {
    method: "DELETE",
  });

export const uploadAttachmentRequest = (taskId, file) => {
  const formData = new FormData();
  formData.append("file", file);
  return apiRequest(`/api/v1/tasks/${taskId}/attachments`, {
    method: "POST",
    body: formData,
  });
};

export const deleteAttachmentRequest = (taskId, attachmentId) =>
  apiRequest(`/api/v1/tasks/${taskId}/attachments/${attachmentId}`, {
    method: "DELETE",
  });

export const summarizeTaskRequest = (taskId) =>
  apiRequest(`/api/v1/tasks/${taskId}/summarize`, {
    method: "POST",
  });

export const askDocumentsRequest = (taskId, question) =>
  apiRequest(`/api/v1/tasks/${taskId}/ask`, {
    method: "POST",
    body: JSON.stringify({ question }),
  });

export const fetchActivities = () => apiRequest("/api/v1/activities");
