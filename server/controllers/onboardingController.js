const Driver = require("../models/Driver");

const getOnboardingDrivers = async (req, res) => {
    try {
        const drivers = await Driver.find()
            .select(
                "firstName lastName email phone licenseNumber licenseClass status onboardingStatus onboardingNotes createdAt"
            )
            .sort({ updatedAt: -1 });

        res.status(200).json(drivers);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const updateOnboarding = async (req, res) => {
    try {
        const { onboardingStatus, onboardingNotes } = req.body;

        const allowedStatuses = [
            "Not Started",
            "In Progress",
            "Completed"
        ];

        if (
            onboardingStatus !== undefined &&
            !allowedStatuses.includes(onboardingStatus)
        ) {
            return res.status(400).json({
                message: "Invalid onboarding status."
            });
        }

        const driver = await Driver.findById(req.params.id);

        if (!driver) {
            return res.status(404).json({
                message: "Driver not found."
            });
        }

        if (onboardingStatus !== undefined) {
            driver.onboardingStatus = onboardingStatus;
        }

        if (onboardingNotes !== undefined) {
            driver.onboardingNotes = onboardingNotes;
        }

        await driver.save();

        res.status(200).json({
            message: "Onboarding updated successfully.",
            driver
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getOnboardingDrivers,
    updateOnboarding
};
