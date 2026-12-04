const mongoose = require("mongoose");
const {
  TASK_STATUSES,
  TASK_PRIORITIES,
  TITLE_MIN_LENGTH,
  TITLE_MAX_LENGTH,
} = require("../config/constants");

const attachmentSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true },
    filename: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    url: { type: String, required: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title must be 3-120 characters"],
      trim: true,
      minlength: [TITLE_MIN_LENGTH, "Title must be 3-120 characters"],
      maxlength: [TITLE_MAX_LENGTH, "Title must be 3-120 characters"],
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: TASK_STATUSES,
      default: "To do",
    },
    priority: {
      type: String,
      enum: TASK_PRIORITIES,
      default: "Medium",
    },
    dueDate: {
      type: Date,
      default: null,
    },
    attachments: {
      type: [attachmentSchema],
      default: [],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Task", taskSchema);
