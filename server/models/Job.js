const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        location: String,
        description: String,
        requirements: [String],
        salary: Number,
        vacancies: {
            type: Number,
            default: 1
        },
        status: {
            type: String,
            enum: ["Open", "Closed"],
            default: "Open"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Job", jobSchema);
