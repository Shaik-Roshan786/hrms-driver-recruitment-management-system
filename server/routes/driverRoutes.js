const express = require("express");
const router = express.Router();

const {
    getDrivers,
    getDriverById,
    createDriver,
    updateDriver,
    deleteDriver
} = require("../controllers/driverController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

router.use(protect);

router.get("/", getDrivers);
router.get("/:id", getDriverById);

router.post(
    "/",
    authorize("Admin", "HR Manager", "Recruiter"),
    createDriver
);

router.put(
    "/:id",
    authorize("Admin", "HR Manager", "Recruiter"),
    updateDriver
);

router.delete(
    "/:id",
    authorize("Admin", "HR Manager"),
    deleteDriver
);

module.exports = router;
