const express = require("express");
const router = express.Router();
const { createTask, getTasks, updateTask, deleteTask, getUserTasks, addAttachment, removeAttachment, addSubtask, toggleSubtask, removeSubtask } = require("../controllers/taskController");
const auth = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.use(auth);

router.post("/", createTask);
router.get("/", getTasks);
router.get("/my-tasks", getUserTasks);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);
router.post("/:id/attachments", upload.single("file"), addAttachment);
router.delete("/:id/attachments/:attachmentId", removeAttachment);
router.post("/:id/subtasks", addSubtask);
router.patch("/:id/subtasks/:subtaskId", toggleSubtask);
router.delete("/:id/subtasks/:subtaskId", removeSubtask);

module.exports = router;