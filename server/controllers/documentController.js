const Document = require("../models/Document");
const Driver = require("../models/Driver");
const cloudinary = require("../config/cloudinary");

const getDocuments = async (req, res) => {
    try {
        const documents = await Document.find()
            .populate("driver", "firstName lastName email phone")
            .populate("verifiedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json(documents);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const uploadDocument = async (req, res) => {
    try {
        const { driver, documentType } = req.body;

        if (!driver || !documentType || !req.file) {
            return res.status(400).json({
                message: "Driver, document type and file are required."
            });
        }

        const driverExists = await Driver.findById(driver);

        if (!driverExists) {
            await cloudinary.uploader.destroy(req.file.filename, {
                resource_type: "raw"
            });

            return res.status(404).json({
                message: "Driver not found."
            });
        }

        const document = await Document.create({
            driver,
            documentType,
            fileUrl: req.file.path,
            publicId: req.file.filename,
            originalFileName: req.file.originalname,
            verificationStatus: "Pending"
        });

        const result = await Document.findById(document._id)
            .populate("driver", "firstName lastName email");

        res.status(201).json(result);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const updateDocumentStatus = async (req, res) => {
    try {
        const { verificationStatus, remarks } = req.body;

        const allowedStatuses = [
            "Pending",
            "Verified",
            "Rejected"
        ];

        if (
            !allowedStatuses.includes(verificationStatus)
        ) {
            return res.status(400).json({
                message: "Invalid verification status."
            });
        }

        const document = await Document.findById(req.params.id);

        if (!document) {
            return res.status(404).json({
                message: "Document not found."
            });
        }

        document.verificationStatus = verificationStatus;
        document.remarks = remarks || "";

        if (verificationStatus === "Verified") {
            document.verifiedBy = req.user.id;
            document.verifiedAt = new Date();
        } else {
            document.verifiedBy = undefined;
            document.verifiedAt = undefined;
        }

        await document.save();

        const result = await Document.findById(document._id)
            .populate("driver", "firstName lastName email")
            .populate("verifiedBy", "name email");

        res.status(200).json({
            message: "Document verification updated.",
            document: result
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const deleteDocument = async (req, res) => {
    try {
        const document = await Document.findById(req.params.id);

        if (!document) {
            return res.status(404).json({
                message: "Document not found."
            });
        }

        const resourceType = document.fileUrl?.toLowerCase().endsWith(".pdf")
            ? "raw"
            : "image";

        await cloudinary.uploader.destroy(document.publicId, {
            resource_type: resourceType
        });

        await document.deleteOne();

        res.status(200).json({
            message: "Document deleted successfully."
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getDocuments,
    uploadDocument,
    updateDocumentStatus,
    deleteDocument
};
