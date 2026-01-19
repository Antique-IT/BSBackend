/** @format */

// bsapi/routes/certificateTemplateRoutes.js
const express = require("express");
const router = express.Router();
// CORRECTED: Directly import the instance, not the class to be new'd up
const certificateTemplateController = require("../controllers/certificateTemplateController");
// CORRECTED: Directly import the instance, not the class to be new'd up
const authController = require("../controllers/authController");

// --- Multer Setup for PDF Template Upload ---
const multer = require("multer");
const path = require("path");
const fs = require("fs"); // Using sync for mkdirSync, fs.promises for async operations in service/controller

// Define storage for template PDF files
const templatesStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "../uploads/templates");
    fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

// Configure Multer upload for template PDF files
const uploadTemplateFile = multer({
  storage: templatesStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB file size limit for PDF templates
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed for certificate templates."));
    }
  },
});

// --- Certificate Template Management Endpoints (Admin Only for CUD, Admin/User for Read) ---

// POST /api/certificate-templates - Create a new certificate template
router.post(
  "/",
  authController.protect,
  authController.authorizeRoles("admin"),
  uploadTemplateFile.single("templateFile"),
  certificateTemplateController.createCertificateTemplate
);

// GET /api/certificate-templates - Get all certificate templates
router.get(
  "/",
  authController.protect,
  authController.authorizeRoles("admin", "user"),
  certificateTemplateController.getAllCertificateTemplates
);

// GET /api/certificate-templates/:id - Get a single certificate template by ID
router.get(
  "/:id",
  authController.protect,
  authController.authorizeRoles("admin", "user"),
  certificateTemplateController.getCertificateTemplateById
);

// PUT /api/certificate-templates/:id - Update a certificate template (can include new file)
router.put(
  "/:id",
  authController.protect,
  authController.authorizeRoles("admin"),
  uploadTemplateFile.single("templateFile"),
  certificateTemplateController.updateCertificateTemplate
);

// DELETE /api/certificate-templates/:id - Delete a certificate template (Admin for hard delete, User for soft delete)
router.delete(
  "/:id",
  authController.protect,
  authController.authorizeRoles("admin", "user"), // Changed this based on earlier discussion
  certificateTemplateController.deleteCertificateTemplate
);

module.exports = router;
