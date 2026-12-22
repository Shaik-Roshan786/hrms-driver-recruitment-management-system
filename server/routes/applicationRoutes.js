const express = require("express");
const router = express.Router();

const {
    getApplications,
    createApplication,
    updateApplication,
    deleteApplication
} = require("../controllers/applicationController");

const { protect, authorize } = require("../middleware/authMiddleware");

router.use(protect);

router.get("/", getApplications);

router.post(
    "/",
    authorize("Admin", "HR Manager", "Recruiter"),
    createApplication
);

router.put(
    "/:id",
    authorize("Admin", "HR Manager", "Recruiter"),
    updateApplication
);

router.delete(
    "/:id",
    authorize("Admin", "HR Manager"),
    deleteApplication
);

module.exports = router;