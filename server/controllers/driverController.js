const Driver = require("../models/Driver");

// Get all candidates
exports.getDrivers = async (req, res) => {
    try {
        const drivers = await Driver.find().sort({ createdAt: -1 });

        res.status(200).json(drivers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get single candidate
exports.getDriverById = async (req, res) => {
    try {
        const driver = await Driver.findById(req.params.id);

        if (!driver) {
            return res.status(404).json({
                message: "Candidate not found"
            });
        }

        res.json(driver);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create candidate
exports.createDriver = async (req, res) => {
    try {
        const {
            firstName,
            lastName,
            email,
            phone,
            licenseNumber
        } = req.body;

        if (!firstName || !lastName || !email || !phone || !licenseNumber) {
            return res.status(400).json({
                message: "Please provide all required fields"
            });
        }

        const existingDriver = await Driver.findOne({
            $or: [
                { email: email.toLowerCase() },
                { licenseNumber }
            ]
        });

        if (existingDriver) {
            return res.status(400).json({
                message: "Email or license number already exists"
            });
        }

        const driver = await Driver.create({
            ...req.body,
            email: email.toLowerCase()
        });

        res.status(201).json({
            message: "Candidate registered successfully",
            driver
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Update candidate
exports.updateDriver = async (req, res) => {
    try {
        const driver = await Driver.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!driver) {
            return res.status(404).json({
                message: "Candidate not found"
            });
        }

        res.json({
            message: "Candidate updated successfully",
            driver
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Delete candidate
exports.deleteDriver = async (req, res) => {
    try {
        const driver = await Driver.findByIdAndDelete(req.params.id);

        if (!driver) {
            return res.status(404).json({
                message: "Candidate not found"
            });
        }

        res.json({
            message: "Candidate deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
