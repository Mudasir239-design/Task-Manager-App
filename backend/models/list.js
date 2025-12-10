
const mongoose = require('mongoose');

const listSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    body: {
        type: String,
        required: true,
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: false // 🔥 Changed from true to false for temporary tasks
    },
    tempSessionId: {
        type: String,
        default: null
    },
    isTemporary: {
        type: Boolean,
        default: false
    }
},
    { timestamps: true }
);

module.exports = mongoose.models.List || mongoose.model("List", listSchema);
