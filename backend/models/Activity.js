const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema({
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    task: { type: mongoose.Schema.Types.ObjectId, ref: "Task" },
    action: {
        type: String,
        required: true,
        enum: ['TASK_CREATED', 'TASK_UPDATED', 'TASK_DELETED', 'TASK_MOVED', 'COMMENT_ADDED', 'PROJECT_CREATED', 'MEMBER_ADDED']
    },
    details: { type: String },
}, { timestamps: true });

module.exports = mongoose.model("Activity", activitySchema);
