const Project = require("../models/Project");
const Activity = require("../models/Activity");

exports.createProject = async (req, res) => {
    try {
        const { name, description, members } = req.body;
        const project = new Project({
            name,
            description,
            owner: req.user.userId,
            members: members || []
        });
        await project.save();

        // Log Activity
        await new Activity({
            project: project._id,
            user: req.user.userId,
            action: 'PROJECT_CREATED',
            details: `Project "${name}" created.`
        }).save();

        res.status(201).json(project);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

exports.getProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            $or: [{ owner: req.user.userId }, { members: req.user.userId }]
        }).populate("owner", "name email").populate("members", "name email");
        res.json(projects);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

exports.getProjectById = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate("owner", "name email")
            .populate("members", "name email");

        if (!project) return res.status(404).json({ message: "Project not found" });

        // Check access
        const isOwner = project.owner._id.toString() === req.user.userId;
        const isMember = project.members.some(m => m._id.toString() === req.user.userId);

        if (!isOwner && !isMember) {
            return res.status(403).json({ message: "Access denied" });
        }

        res.json(project);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

exports.getProjectActivity = async (req, res) => {
    try {
        const activities = await Activity.find({ project: req.params.id })
            .populate("user", "name email")
            .populate("task", "title")
            .sort({ createdAt: -1 })
            .limit(50);
        res.json(activities);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

exports.getDashboardStats = async (req, res) => {
    try {
        const userId = req.user.userId;

        // 1. Total Projects (Owner or Member)
        const totalProjects = await Project.countDocuments({
            $or: [{ owner: userId }, { members: userId }]
        });

        // 2. Pending Tasks (Assigned to user, not Done)
        const pendingTasks = await require("../models/Task").countDocuments({
            assignee: userId,
            status: { $ne: 'Done' }
        });

        // 3. Completed Tasks (Assigned to user, Done)
        const completedTasks = await require("../models/Task").countDocuments({
            assignee: userId,
            status: 'Done'
        });

        res.json({
            totalProjects,
            pendingTasks,
            completedTasks
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

exports.addMember = async (req, res) => {
    try {
        const { userId } = req.body;
        const project = await Project.findById(req.params.id);

        if (!project) return res.status(404).json({ message: "Project not found" });
        if (project.owner.toString() !== req.user.userId) {
            return res.status(403).json({ message: "Only owner can add members" });
        }

        if (!project.members.includes(userId)) {
            project.members.push(userId);
            await project.save();

            // Log Activity
            await new Activity({
                project: project._id,
                user: req.user.userId,
                action: 'MEMBER_ADDED',
                details: `Added a new member to the project.`
            }).save();
        }

        res.json(project);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};