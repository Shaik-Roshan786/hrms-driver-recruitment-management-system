const mongoose = require("mongoose");

const driverSchema = new mongoose.Schema(
    {
        firstName: {
            type: String,
            required: true,
            trim: true
        },
        lastName: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },
        phone: {
            type: String,
            required: true
        },
        dateOfBirth: {
            type: Date
        },
        address: {
            type: String
        },
        licenseNumber: {
            type: String,
            required: true,
            trim: true
        },
        licenseClass: {
            type: String,
            enum: ["Class A", "Class B", "Class C"]
        },
        experience: {
            type: Number,
            default: 0
        },
        status: {
            type: String,
            enum: ["Active", "Pending", "Rejected"],
            default: "Pending"
        },
        onboardingStatus: {
            type: String,
            enum: ["Not Started", "In Progress", "Completed"],
            default: "Not Started"
        },
        onboardingNotes: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Driver", driverSchema);
