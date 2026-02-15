const Task = require("../models/Task");
const Project = require("../models/Project");
const Activity = require("../models/Activity");
const User = require("../models/User");
const { sendTaskAssignedEmail } = require("../utils/emailService");

exports.createTask = async (req, res) => {
    try {
        const { title, description, status, priority, dueDate, projectId, assigneeId } = req.body;

        const project = await Project.findById(projectId);
        if (!project) return res.status(404).json({ message: "Project not found" });

        // Verify user is member or owner
        const isMember = project.members.includes(req.user.userId) || project.owner.toString() === req.user.userId;
        if (!isMember) return res.status(403).json({ message: "Access denied" });

        const task = new Task({
            title,
            description,
            status,
            priority,
            dueDate,
            project: projectId,
            assignee: assigneeId,
            reporter: req.user.userId
        });

        await task.save();

        // Log Activity
        await new Activity({
            project: projectId,
            user: req.user.userId,
            task: task._id,
            action: 'TASK_CREATED',
            details: `Task "${title}" created.`
        }).save();

        // Real-time update
        if (req.io) {
            req.io.to(projectId).emit('task:created', task);
        }

        // Send Email Notification if assignee exists
        if (assigneeId) {
            const assignee = await User.findById(assigneeId);
            if (assignee) {
                await sendTaskAssignedEmail(assignee.email, assignee.name, title, project.name);
            }
        }

        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

exports.getTasks = async (req, res) => {
    try {
        const { projectId } = req.query;
        if (!projectId) return res.status(400).json({ message: "Project ID required" });

        const tasks = await Task.find({ project: projectId })
            .populate("assignee", "name email")
            .populate("reporter", "name email");

        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Subtask management
exports.addSubtask = async (req, res) => {
    try {
        const { title } = req.body;
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ message: "Task not found" });

        task.subtasks.push({ title });
        await task.save();

        const populatedTask = await Task.findById(task._id)
            .populate('assignee', 'name email')
            .populate('reporter', 'name email');

        // Activity log
        await new Activity({
            project: task.project,
            user: req.user.userId,
            task: task._id,
            action: 'TASK_UPDATED',
            details: `Added subtask "${title}"`
        }).save();

        res.json(populatedTask);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.toggleSubtask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ message: "Task not found" });

        const subtask = task.subtasks.id(req.params.subtaskId);
        if (!subtask) return res.status(404).json({ message: "Subtask not found" });

        subtask.completed = !subtask.completed;
        await task.save();

        const populatedTask = await Task.findById(task._id)
            .populate('assignee', 'name email')
            .populate('reporter', 'name email');

        // Activity log
        await new Activity({
            project: task.project,
            user: req.user.userId,
            task: task._id,
            action: 'TASK_UPDATED',
            details: `${subtask.completed ? 'Completed' : 'Uncompleted'} subtask "${subtask.title}"`
        }).save();

        res.json(populatedTask);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.removeSubtask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ message: "Task not found" });

        task.subtasks.pull(req.params.subtaskId);
        await task.save();

        const populatedTask = await Task.findById(task._id)
            .populate('assignee', 'name email')
            .populate('reporter', 'name email');

        res.json(populatedTask);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.addAttachment = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: "No file uploaded" });

        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ message: "Task not found" });

        const attachment = {
            name: req.file.originalname,
            url: `/uploads/${req.file.filename}`,
            type: req.file.mimetype
        };

        task.attachments.push(attachment);
        await task.save();

        // Log Activity
        await new Activity({
            project: task.project,
            user: req.user.userId,
            task: task._id,
            action: 'TASK_UPDATED',
            details: `Attached file "${attachment.name}"`
        }).save();

        res.json(task);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

exports.removeAttachment = async (req, res) => {
    try {
        const { attachmentId } = req.params;
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ message: "Task not found" });

        const attachment = task.attachments.id(attachmentId);
        if (!attachment) return res.status(404).json({ message: "Attachment not found" });

        // Optionally delete the file from the filesystem here
        // const fs = require("fs");
        // const path = require("path");
        // const filePath = path.join(__dirname, "..", attachment.url);
        // if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

        attachment.remove();
        await task.save();

        res.json(task);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

exports.updateTask = async (req, res) => {
    try {
        const oldTask = await Task.findById(req.params.id);
        const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true })
            .populate("assignee", "name email")
            .populate("reporter", "name email");

        if (!task) return res.status(404).json({ message: "Task not found" });

        // Log Activity if status changed
        if (req.body.status && oldTask && oldTask.status !== req.body.status) {
            await new Activity({
                project: task.project,
                user: req.user.userId,
                task: task._id,
                action: 'TASK_MOVED',
                details: `Moved from "${oldTask.status}" to "${task.status}"`
            }).save();
        } else {
            await new Activity({
                project: task.project,
                user: req.user.userId,
                task: task._id,
                action: 'TASK_UPDATED',
                details: `Updated task details.`
            }).save();
        }

        if (req.io) {
            req.io.to(task.project.toString()).emit('task:updated', task);
        }

        res.json(task);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

exports.deleteTask = async (req, res) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);
        if (!task) return res.status(404).json({ message: "Task not found" });

        // Log Activity
        await new Activity({
            project: task.project,
            user: req.user.userId,
            action: 'TASK_DELETED',
            details: `Task "${task.title}" deleted.`
        }).save();

        if (req.io) {
            req.io.to(task.project.toString()).emit('task:deleted', task._id);
        }

        res.json({ message: "Task deleted" });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

exports.getUserTasks = async (req, res) => {
    try {
        const tasks = await Task.find({ assignee: req.user.userId })
            .populate("project", "name")
            .populate("reporter", "name email")
            .populate("assignee", "name email")
            .sort({ dueDate: 1 });

        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};