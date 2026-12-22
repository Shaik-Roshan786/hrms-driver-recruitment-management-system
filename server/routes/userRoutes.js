const express = require("express");
const router = express.Router();

const {
    getUsers,
    createUser,
    updateUser,
    deleteUser
} = require("../controllers/userController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// Only Admin can manage user accounts
router.use(protect, authorize("Admin"));

router.get("/", getUsers);
router.post("/", createUser);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

module.exports = router;
