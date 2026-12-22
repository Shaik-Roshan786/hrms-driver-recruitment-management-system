const express = require("express");

const router = express.Router();

const {
    getJobs,
    createJob,
    updateJob,
    deleteJob
} = require("../controllers/jobController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// All authenticated users can view jobs
router.get("/", protect, getJobs);

// Admin and HR Manager can manage jobs
router.post(
    "/",
    protect,
    authorize("Admin", "HR Manager"),
    createJob
);

router.put(
    "/:id",
    protect,
    authorize("Admin", "HR Manager"),
    updateJob
);

router.delete(
    "/:id",
    protect,
    authorize("Admin", "HR Manager"),
    deleteJob
);

module.exports = router;
