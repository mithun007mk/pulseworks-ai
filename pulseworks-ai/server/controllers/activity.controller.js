const Activity = require("../models/Activity");

const getActivities = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 15, 50);
    const activities = await Activity.find()
      .populate("user", "name email role")
      .populate("task", "title status")
      .sort({ createdAt: -1 })
      .limit(limit);

    return res.status(200).json({
      success: true,
      activities,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getActivities };
