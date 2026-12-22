const Driver = require("../models/Driver");
const Job = require("../models/Job");
const Application = require("../models/Application");
const Document = require("../models/Document");

const getDashboardStats = async (req, res) => {
    try {
        const [
            totalDrivers,
            totalJobs,
            openJobs,
            totalApplications,
            shortlistedCandidates,
            selectedCandidates,
            pendingDocuments,
            applicationStatus,
            driverStatus
        ] = await Promise.all([
            Driver.countDocuments(),
            Job.countDocuments(),
            Job.countDocuments({ status: "Open" }),
            Application.countDocuments(),
            Application.countDocuments({ status: "Shortlisted" }),
            Application.countDocuments({ status: "Selected" }),
            Document.countDocuments({ verificationStatus: "Pending" }),
            Application.aggregate([
                {
                    $group: {
                        _id: "$status",
                        count: { $sum: 1 }
                    }
                }
            ]),
            Driver.aggregate([
                {
                    $group: {
                        _id: "$status",
                        count: { $sum: 1 }
                    }
                }
            ])
        ]);

        res.status(200).json({
            success: true,
            stats: {
                totalDrivers,
                totalJobs,
                openJobs,
                totalApplications,
                shortlistedCandidates,
                selectedCandidates,
                pendingDocuments
            },
            applicationStatus: applicationStatus.map(item => ({
                name: item._id,
                count: item.count
            })),
            driverStatus: driverStatus.map(item => ({
                name: item._id,
                count: item.count
            }))
        });

    } catch (error) {
        console.error("Dashboard Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load dashboard statistics"
        });
    }
};

module.exports = { getDashboardStats };
