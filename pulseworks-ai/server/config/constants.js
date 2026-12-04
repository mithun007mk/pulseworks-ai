const ROLES = {
  MEMBER: "member",
  ADMIN: "admin",
};

const TASK_STATUSES = ["To do", "Doing", "Done"];
const TASK_PRIORITIES = ["Low", "Medium", "High", "Urgent"];

const ALLOWED_MIME_TYPES = ["image/png", "image/jpeg"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const TITLE_MIN_LENGTH = 3;
const TITLE_MAX_LENGTH = 120;

module.exports = {
  ROLES,
  TASK_STATUSES,
  TASK_PRIORITIES,
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE,
  TITLE_MIN_LENGTH,
  TITLE_MAX_LENGTH,
};
