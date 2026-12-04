const express = require("express");
const router = express.Router();
const { getActivities } = require("../controllers/activity.controller");
const { authenticate } = require("../middleware/auth.middleware");

router.get("/", authenticate, getActivities);

module.exports = router;
