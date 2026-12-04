const express = require("express");
const router = express.Router();
const { getUsers } = require("../controllers/admin.controller");
const { authenticate } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const { ROLES } = require("../config/constants");

router.get("/users", authenticate, requireRole(ROLES.ADMIN), getUsers);

module.exports = router;
