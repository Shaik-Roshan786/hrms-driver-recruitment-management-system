const Driver = require("../models/Driver");
const Job = require("../models/Job");
const Application = require("../models/Application");
const Document = require("../models/Document");

const getRecruitmentReport = async (req, res) => {
    try {
        const [
            totalDrivers,
            totalJobs,
            openJobs,
            totalApplications,
            totalDocuments,
            verifiedDocuments,
            pendingDocuments,
            rejectedDocuments,
            applicationStatuses,
            driverStatuses
        ] = await Promise.all([
            Driver.countDocuments(),
            Job.countDocuments(),
            Job.countDocuments({ status: "Open" }),
            Application.countDocuments(),
            Document.countDocuments(),
            Document.countDocuments({ verificationStatus: "Verified" }),
            Document.countDocuments({ verificationStatus: "Pending" }),
            Document.countDocuments({ verificationStatus: "Rejected" }),
            Application.aggregate([
                { $group: { _id: "$status", count: { $sum: 1 } } }
            ]),
            Driver.aggregate([
                { $group: { _id: "$status", count: { $sum: 1 } } }
            ])
        ]);

        res.status(200).json({
            success: true,
            generatedAt: new Date(),
            summary: {
                totalDrivers,
                totalJobs,
                openJobs,
                totalApplications,
                totalDocuments,
                verifiedDocuments,
                pendingDocuments,
                rejectedDocuments
            },
            applicationStatuses: applicationStatuses.map(item => ({
                status: item._id,
                count: item.count
            })),
            driverStatuses: driverStatuses.map(item => ({
                status: item._id,
                count: item.count
            }))
        });
    } catch (error) {
        console.error("Report Error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to generate recruitment report"
        });
    }
};

module.exports = { getRecruitmentReport };
