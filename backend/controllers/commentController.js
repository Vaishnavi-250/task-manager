const Comment = require("../models/Comment");
const Activity = require("../models/Activity");

exports.addComment = async (req, res) => {
    try {
        const { content, taskId } = req.body;

        const comment = new Comment({
            content,
            task: taskId,
            user: req.user.userId
        });

        await comment.save();

        const task = await require("../models/Task").findById(taskId);
        if (task) {
            await new Activity({
                project: task.project,
                user: req.user.userId,
                task: taskId,
                action: 'COMMENT_ADDED',
                details: `Added a comment to "${task.title}"`
            }).save();
        }

        const populatedComment = await Comment.findById(comment._id).populate("user", "name email");

        if (req.io) {
            // We need to know which project this task belongs to, or we can just emit to the task channel?
            // Ideally we emit to the project room so everyone in the project sees it, 
            // OR we have clients join a room for the specific task or project.
            // For simplicity, let's look up the task to get the project ID.
            const task = await require("../models/Task").findById(taskId);
            if (task) {
                req.io.to(task.project.toString()).emit('comment:added', populatedComment);
            }
        }

        res.status(201).json(populatedComment);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

exports.getComments = async (req, res) => {
    try {
        const { taskId } = req.query;
        if (!taskId) return res.status(400).json({ message: "Task ID required" });

        const comments = await Comment.find({ task: taskId })
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        res.json(comments);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};