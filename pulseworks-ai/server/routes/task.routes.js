const express = require("express");
const router = express.Router();
const {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
  uploadAttachment,
  deleteAttachment,
  summarizeTask,
  askTaskDocuments,
} = require("../controllers/task.controller");
const { authenticate } = require("../middleware/auth.middleware");
const { uploadSingleAttachment } = require("../middleware/upload.middleware");

router.use(authenticate);

router.get("/", getTasks);
router.post("/", createTask);
router.get("/:id", getTaskById);
router.patch("/:id", updateTask);
router.delete("/:id", deleteTask);

router.post("/:id/attachments", uploadSingleAttachment, uploadAttachment);
router.delete("/:id/attachments/:attachmentId", deleteAttachment);

router.post("/:id/summarize", summarizeTask);
router.post("/:id/ask", askTaskDocuments);

module.exports = router;
