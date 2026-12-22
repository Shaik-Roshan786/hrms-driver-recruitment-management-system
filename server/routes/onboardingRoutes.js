const express = require("express");
const router = express.Router();

const {
    getOnboardingDrivers,
    updateOnboarding
} = require("../controllers/onboardingController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

router.use(protect);

router.get("/", getOnboardingDrivers);

router.put(
    "/:id",
    authorize("Admin", "HR Manager", "Recruiter"),
    updateOnboarding
);

module.exports = router;
