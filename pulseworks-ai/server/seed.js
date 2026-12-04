const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const Task = require("./models/Task");
const Activity = require("./models/Activity");

const seed = async () => {
  await connectDB();

  let admin = await User.findOne({ email: "admin@pulseworks.ai" });
  if (!admin) {
    admin = await User.create({
      name: "Admin Lead",
      email: "admin@pulseworks.ai",
      password: "Admin@123",
      role: "admin",
    });
  }

  let member = await User.findOne({ email: "member@pulseworks.ai" });
  if (!member) {
    member = await User.create({
      name: "Aarav Member",
      email: "member@pulseworks.ai",
      password: "Member@123",
      role: "member",
    });
  }

  const existingTasks = await Task.countDocuments();
  if (existingTasks === 0) {
    const sampleTasks = await Task.insertMany([
      {
        title: "Prepare Q4 report",
        description:
          "Compile department OKR achievements, revenue metrics, and engineering velocity charts for the Q4 executive review.",
        status: "To do",
        priority: "Urgent",
        dueDate: new Date("2026-12-05"),
        createdBy: admin._id,
      },
      {
        title: "Finalize RBAC API middleware",
        description:
          "Verify role claims on /api/v1/admin/users and confirm HTTP 403 responses for member accounts.",
        status: "Doing",
        priority: "High",
        dueDate: new Date("2026-12-07"),
        createdBy: admin._id,
      },
      {
        title: "Design onboarding walkthrough",
        description:
          "Draft workspace onboarding screens and sample task templates for new engineering hires.",
        status: "Done",
        priority: "Medium",
        dueDate: new Date("2026-12-03"),
        createdBy: member._id,
      },
      {
        title: "Audit attachment upload validation",
        description:
          "Ensure PNG and JPG MIME filtering and 5 MB file caps work reliably across drag-and-drop and manual upload.",
        status: "To do",
        priority: "High",
        dueDate: new Date("2026-12-09"),
        createdBy: member._id,
      },
      {
        title: "Integrate AI task summarizer",
        description:
          "Connect the Task Detail right panel to generate concise executive summaries and answer document questions.",
        status: "Doing",
        priority: "Medium",
        dueDate: new Date("2026-12-11"),
        createdBy: admin._id,
      },
      {
        title: "Update security documentation",
        description:
          "Document bcrypt salt rounds, JWT cookie attributes, and CORS policy in the engineering handbook.",
        status: "Done",
        priority: "Low",
        dueDate: new Date("2026-12-02"),
        createdBy: member._id,
      },
    ]);

    await Activity.insertMany(
      sampleTasks.map((t) => ({
        action: "TASK_CREATED",
        message: `Task "${t.title}" created (${t.status})`,
        task: t._id,
        user: t.createdBy,
      }))
    );
  }

  console.log("Seed complete!");
  console.log("Admin login:  admin@pulseworks.ai / Admin@123");
  console.log("Member login: member@pulseworks.ai / Member@123");
  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
