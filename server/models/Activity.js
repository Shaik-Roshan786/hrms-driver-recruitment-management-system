const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },
        action: {
            type: String,
            required: true
        },
        description: String,
        module: String
    },
    { timestamps: true }
);

module.exports = mongoose.model("Activity", activitySchema);
