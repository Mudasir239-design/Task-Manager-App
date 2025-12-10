
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
        },
        username: {
            type: String,
            required: true,
        },
        password: {
            type: String,
            required: true,
        },
        lists: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'List',
            },
        ],
        tempSessionId: {
            type: String,
            default: null
        }
    },
    { timestamps: true }
);

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
