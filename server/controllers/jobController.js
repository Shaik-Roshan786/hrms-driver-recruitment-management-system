const Job = require("../models/Job");

// Get all jobs
exports.getJobs = async (req, res) => {
    try {
        const jobs = await Job.find().sort({ createdAt: -1 });

        res.status(200).json(jobs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create job
exports.createJob = async (req, res) => {
    try {
        const job = await Job.create(req.body);

        res.status(201).json({
            message: "Job created successfully",
            job
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Update job
exports.updateJob = async (req, res) => {
    try {
        const job = await Job.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        res.json({
            message: "Job updated successfully",
            job
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Delete job
exports.deleteJob = async (req, res) => {
    try {
        const job = await Job.findByIdAndDelete(req.params.id);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        res.json({
            message: "Job deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

