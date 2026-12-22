const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
    {
        driver: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Driver",
            required: true
        },
        documentType: {
            type: String,
            enum: [
                "Driving License",
                "Identity Proof",
                "Address Proof",
                "Experience Certificate",
                "Medical Certificate"
            ],
            required: true
        },
        fileUrl: {
            type: String,
            required: true
        },
        publicId: {
            type: String,
            required: true
        },
        originalFileName: {
            type: String,
            default: ""
        },
        verificationStatus: {
            type: String,
            enum: ["Pending", "Verified", "Rejected"],
            default: "Pending"
        },
        remarks: {
            type: String,
            default: ""
        },
        verifiedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },
        verifiedAt: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Document", documentSchema);
