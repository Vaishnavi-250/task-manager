const express = require("express");
const router = express.Router();
const { createProject, getProjects, getProjectById, addMember, getDashboardStats, getProjectActivity } = require("../controllers/projectController");
const auth = require("../middleware/authMiddleware");

router.use(auth);

router.post("/", createProject);
router.get("/", getProjects);
router.get("/stats", getDashboardStats);
router.get("/:id", getProjectById);
router.get("/:id/activity", getProjectActivity);
router.post("/:id/members", addMember);

module.exports = router;