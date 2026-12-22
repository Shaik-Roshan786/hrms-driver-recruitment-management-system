const express = require("express");
const router = express.Router();

const { getRecruitmentReport } = require("../controllers/reportController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.get(
    "/",
    protect,
    authorize("Admin", "HR Manager"),
    getRecruitmentReport
);

module.exports = router;
