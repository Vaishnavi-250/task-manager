const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    description: { type: String },
    status: {
        type: String,
        enum: ["To Do", "In Progress", "In Review", "Done"],
        default: "To Do"
    },
    priority: {
        type: String,
        enum: ["Low", "Medium", "High"],
        default: "Medium"
    },
    dueDate: { type: Date },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    attachments: [{
        name: { type: String, required: true },
        url: { type: String, required: true },
        type: { type: String }
    }],
    subtasks: [{
        title: { type: String, required: true },
        completed: { type: Boolean, default: false }
    }]
}, { timestamps: true });

module.exports = mongoose.model("Task", taskSchema);