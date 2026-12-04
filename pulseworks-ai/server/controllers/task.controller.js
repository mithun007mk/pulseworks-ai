const fs = require("fs");
const path = require("path");
const Task = require("../models/Task");
const Activity = require("../models/Activity");
const { uploadsDir } = require("../middleware/upload.middleware");
const { GEMINI_API_KEY } = require("../config/env");
const {
  TASK_STATUSES,
  TASK_PRIORITIES,
  TITLE_MIN_LENGTH,
  TITLE_MAX_LENGTH,
} = require("../config/constants");

const logActivity = async (userId, action, message, taskId = null) => {
  try {
    await Activity.create({
      user: userId,
      action,
      message,
      task: taskId,
    });
  } catch (err) {
    console.error("Activity log warning:", err.message);
  }
};

const removeFileIfExists = (filename) => {
  if (!filename) return;
  const filePath = path.join(uploadsDir, filename);
  if (fs.existsSync(filePath)) {
    fs.unlink(filePath, (err) => {
      if (err) console.error("Failed to remove file from disk:", err.message);
    });
  }
};

const getTasks = async (req, res, next) => {
  try {
    const { status, priority, search } = req.query;
    const filter = {};

    if (status && status !== "All" && TASK_STATUSES.includes(status)) {
      filter.status = status;
    }

    if (priority && priority !== "All" && TASK_PRIORITIES.includes(priority)) {
      filter.priority = priority;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ title: regex }, { description: regex }];
    }

    const tasks = await Task.find(filter)
      .populate("createdBy", "name email role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    next(error);
  }
};

const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    const trimmedTitle = typeof title === "string" ? title.trim() : "";

    if (
      trimmedTitle.length < TITLE_MIN_LENGTH ||
      trimmedTitle.length > TITLE_MAX_LENGTH
    ) {
      return res.status(400).json({
        success: false,
        message: "Title must be 3-120 characters",
      });
    }

    const task = await Task.create({
      title: trimmedTitle,
      description: description ? String(description).trim() : "",
      status: TASK_STATUSES.includes(status) ? status : "To do",
      priority: TASK_PRIORITIES.includes(priority) ? priority : "Medium",
      dueDate: dueDate ? new Date(dueDate) : null,
      createdBy: req.user.id,
    });

    await logActivity(
      req.user.id,
      "TASK_CREATED",
      `${req.user.name} created task "${task.title}"`,
      task._id
    );

    const populated = await Task.findById(task._id).populate(
      "createdBy",
      "name email role"
    );

    return res.status(201).json({
      success: true,
      message: "Task created successfully.",
      task: populated,
    });
  } catch (error) {
    next(error);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate(
      "createdBy",
      "name email role"
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    return res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    const { title, description, status, priority, dueDate } = req.body;
    const previousStatus = task.status;

    if (title !== undefined) {
      const trimmedTitle = String(title).trim();
      if (
        trimmedTitle.length < TITLE_MIN_LENGTH ||
        trimmedTitle.length > TITLE_MAX_LENGTH
      ) {
        return res.status(400).json({
          success: false,
          message: "Title must be 3-120 characters",
        });
      }
      task.title = trimmedTitle;
    }

    if (description !== undefined) {
      task.description = String(description).trim();
    }

    if (status !== undefined) {
      if (!TASK_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status value.",
        });
      }
      task.status = status;
    }

    if (priority !== undefined) {
      if (!TASK_PRIORITIES.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid priority value.",
        });
      }
      task.priority = priority;
    }

    if (dueDate !== undefined) {
      task.dueDate = dueDate ? new Date(dueDate) : null;
    }

    await task.save();

    if (status && status !== previousStatus) {
      await logActivity(
        req.user.id,
        "STATUS_UPDATED",
        `${req.user.name} moved "${task.title}" to ${task.status}`,
        task._id
      );
    } else {
      await logActivity(
        req.user.id,
        "TASK_UPDATED",
        `${req.user.name} updated "${task.title}"`,
        task._id
      );
    }

    const populated = await Task.findById(task._id).populate(
      "createdBy",
      "name email role"
    );

    return res.status(200).json({
      success: true,
      message: "Task updated successfully.",
      task: populated,
    });
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    for (const attachment of task.attachments) {
      removeFileIfExists(attachment.filename);
    }

    const taskTitle = task.title;
    await task.deleteOne();

    await logActivity(
      req.user.id,
      "TASK_DELETED",
      `${req.user.name} deleted task "${taskTitle}"`,
      null
    );

    return res.status(200).json({
      success: true,
      message: "Task and associated attachments deleted.",
    });
  } catch (error) {
    next(error);
  }
};

const uploadAttachment = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a PNG or JPG image to upload.",
      });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      removeFileIfExists(req.file.filename);
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    const newAttachment = {
      originalName: req.file.originalname,
      filename: req.file.filename,
      mimeType: req.file.mimetype,
      size: req.file.size,
      url: `/uploads/${req.file.filename}`,
      uploadedBy: req.user.id,
    };

    task.attachments.push(newAttachment);
    await task.save();

    const savedAttachment = task.attachments[task.attachments.length - 1];

    await logActivity(
      req.user.id,
      "ATTACHMENT_UPLOADED",
      `${req.user.name} attached "${req.file.originalname}" to "${task.title}"`,
      task._id
    );

    return res.status(201).json({
      success: true,
      message: "Attachment uploaded successfully.",
      attachment: savedAttachment,
      attachments: task.attachments,
    });
  } catch (error) {
    if (req.file) removeFileIfExists(req.file.filename);
    next(error);
  }
};

const deleteAttachment = async (req, res, next) => {
  try {
    const { id, attachmentId } = req.params;
    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    const attachment = task.attachments.id(attachmentId);
    if (!attachment) {
      return res.status(404).json({
        success: false,
        message: "Attachment not found.",
      });
    }

    const filename = attachment.filename;
    const originalName = attachment.originalName;

    attachment.deleteOne();
    await task.save();
    removeFileIfExists(filename);

    await logActivity(
      req.user.id,
      "ATTACHMENT_DELETED",
      `${req.user.name} removed "${originalName}" from "${task.title}"`,
      task._id
    );

    return res.status(200).json({
      success: true,
      message: "Attachment deleted successfully.",
      attachments: task.attachments,
    });
  } catch (error) {
    next(error);
  }
};

const callGeminiIfConfigured = async (prompt) => {
  if (!GEMINI_API_KEY) return null;
  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${GEMINI_API_KEY}`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });
    if (!response.ok) {
      const errText = await response.text();
      console.error("Gemini API error:", response.status, errText);
      return null;
    }
    const data = await response.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
  } catch (err) {
    console.error("Gemini request failed:", err.message);
    return null;
  }
};

const summarizeTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate("createdBy", "name");
    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    const attachmentNames = task.attachments.map((a) => a.originalName);
    const dueStr = task.dueDate
      ? new Date(task.dueDate).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "Unscheduled";

    const prompt = `Provide a concise, executive-level task brief with 3 short sections (Objective, Current Standing, Recommended Next Step).\nTitle: ${task.title}\nStatus: ${task.status}\nPriority: ${task.priority}\nDue Date: ${dueStr}\nDescription: ${task.description || "None provided"}\nAttachments: ${attachmentNames.join(", ") || "None"}`;

    const aiText = await callGeminiIfConfigured(prompt);

    const nextStep =
      task.status === "Done"
        ? "Archive deliverable and notify stakeholders of completion."
        : task.status === "Doing"
        ? "Complete active workstreams and prepare assets for final review."
        : "Assign owner, confirm scope requirements, and initiate execution.";

    const summary =
      aiText ||
      [
        `Executive Brief — ${task.title}`,
        `• Status & Priority: ${task.status} | ${task.priority} Priority (Target: ${dueStr})`,
        `• Scope: ${task.description || "Deliverable scope pending detailed specification."}`,
        `• Supporting Assets: ${
          attachmentNames.length > 0
            ? `${attachmentNames.length} file(s) attached (${attachmentNames.join(", ")})`
            : "No supporting files uploaded yet."
        }`,
        `• Next Action: ${nextStep}`,
      ].join("\n");

    return res.status(200).json({
      success: true,
      summary,
      mode: aiText ? "gemini" : "local-synthesis",
    });
  } catch (error) {
    next(error);
  }
};

const askTaskDocuments = async (req, res, next) => {
  try {
    const { question } = req.body;
    if (!question || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a question.",
      });
    }

    const task = await Task.findById(req.params.id).populate("createdBy", "name");
    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    const attachmentNames = task.attachments.map((a) => a.originalName);
    const sources =
      attachmentNames.length > 0 ? attachmentNames : [`${task.title} (Task Brief)`];
    const dueStr = task.dueDate
      ? new Date(task.dueDate).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "No target date assigned";

    const prompt = `You are PulseWorks AI, an enterprise workspace assistant. Answer concisely and professionally using only the task context.\nTask: ${task.title}\nStatus: ${task.status}\nPriority: ${task.priority}\nDue: ${dueStr}\nDescription: ${task.description || "None"}\nAttachments: ${sources.join(", ")}\nQuestion: ${question.trim()}`;

    const aiText = await callGeminiIfConfigured(prompt);

    const lowerQ = question.toLowerCase();
    let fallbackAnswer = "";

    if (lowerQ.includes("status") || lowerQ.includes("progress")) {
      fallbackAnswer = `"${task.title}" is currently tracked under "${task.status}" with ${task.priority} priority. Target completion date: ${dueStr}.`;
    } else if (lowerQ.includes("due") || lowerQ.includes("deadline") || lowerQ.includes("date")) {
      fallbackAnswer = `The target deadline for "${task.title}" is ${dueStr}. Current workflow stage: ${task.status}.`;
    } else if (lowerQ.includes("file") || lowerQ.includes("attach") || lowerQ.includes("doc") || lowerQ.includes("image")) {
      fallbackAnswer =
        attachmentNames.length > 0
          ? `This workspace item includes ${attachmentNames.length} verified attachment(s): ${attachmentNames.join(", ")}.`
          : `No documents or image assets are currently attached to "${task.title}".`;
    } else if (lowerQ.includes("priority") || lowerQ.includes("urgent")) {
      fallbackAnswer = `This task is classified as ${task.priority} priority and is currently in the "${task.status}" stage.`;
    } else {
      fallbackAnswer = `Per the task brief for "${task.title}" (${task.status}, ${task.priority} priority): ${
        task.description || "No detailed scope notes have been recorded yet."
      }`;
    }

    return res.status(200).json({
      success: true,
      answer: aiText || fallbackAnswer,
      sources,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
  uploadAttachment,
  deleteAttachment,
  summarizeTask,
  askTaskDocuments,
};