const express = require("express");
const router = express.Router();

const {
    getDocuments,
    uploadDocument,
    updateDocumentStatus,
    deleteDocument
} = require("../controllers/documentController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

router.use(protect);

// Get all documents
router.get("/", getDocuments);

// Upload document
router.post(
    "/",
    authorize("Admin", "HR Manager", "Recruiter"),
    upload.single("file"),
    uploadDocument
);

// Verify or reject document
router.put(
    "/:id",
    authorize("Admin", "HR Manager"),
    updateDocumentStatus
);

// Delete document
router.delete(
    "/:id",
    authorize("Admin", "HR Manager"),
    deleteDocument
);

module.exports = router;
