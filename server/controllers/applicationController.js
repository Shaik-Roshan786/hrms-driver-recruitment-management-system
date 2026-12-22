const Application = require("../models/Application");
const Driver = require("../models/Driver");
const Job = require("../models/Job");

const getApplications = async (req, res) => {
    try {
        const applications = await Application.find()
            .populate("driver", "firstName lastName email phone licenseNumber")
            .populate("job", "title location")
            .populate("recruiter", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createApplication = async (req, res) => {
    try {
        const { driver, job, notes } = req.body;

        if (!driver || !job) {
            return res.status(400).json({
                message: "Please select a candidate and a job."
            });
        }

        const driverExists = await Driver.findById(driver);
        if (!driverExists) {
            return res.status(404).json({
                message: "Candidate not found."
            });
        }

        const jobExists = await Job.findById(job);
        if (!jobExists) {
            return res.status(404).json({
                message: "Job not found."
            });
        }

        if (jobExists.status !== "Open") {
            return res.status(400).json({
                message: "Applications are allowed only for open jobs."
            });
        }

        const existingApplication = await Application.findOne({
            driver,
            job
        });

        if (existingApplication) {
            return res.status(409).json({
                message: "This candidate has already applied for this job."
            });
        }

        const application = await Application.create({
            driver,
            job,
            recruiter: req.user.id,
            notes,
            status: "Applied"
        });

        const result = await Application.findById(application._id)
            .populate("driver", "firstName lastName email phone licenseNumber")
            .populate("job", "title location")
            .populate("recruiter", "name email");

        res.status(201).json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateApplication = async (req, res) => {
    try {
        const { status, notes } = req.body;

        const allowedStatuses = [
            "Applied",
            "Screening",
            "Shortlisted",
            "Interview",
            "Selected",
            "Rejected"
        ];

        if (status && !allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid application status."
            });
        }

        const application = await Application.findById(req.params.id);

        if (!application) {
            return res.status(404).json({
                message: "Application not found."
            });
        }

        if (status !== undefined) application.status = status;
        if (notes !== undefined) application.notes = notes;

        await application.save();

        const result = await Application.findById(application._id)
            .populate("driver", "firstName lastName email phone licenseNumber")
            .populate("job", "title location")
            .populate("recruiter", "name email");

        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteApplication = async (req, res) => {
    try {
        const application = await Application.findByIdAndDelete(req.params.id);

        if (!application) {
            return res.status(404).json({
                message: "Application not found."
            });
        }

        res.status(200).json({
            message: "Application deleted successfully."
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getApplications,
    createApplication,
    updateApplication,
    deleteApplication
};