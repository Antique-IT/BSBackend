/** @format */

// bsapi/routes/certificateRequestRoutes.js
const express = require("express");
const router = express.Router();
const certificateRequestController = require("../controllers/certificateRequestController");
const authController = require("../controllers/authController");

// UPDATED: Import rate-limit middleware from the new middlewares folder
const { certificateRequestLimiter } = require("../middlewares/rateLimiter"); // <--- CHANGED THIS LINE

// --- Multer Setup for ID Photo Upload ---
const multer = require("multer");
const path = require("path");
const fs = require("fs"); // Using sync for mkdirSync, fs.promises for async operations in service/controller

// Define storage for ID photos.
const idPhotosStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    // UPDATED PATH: Now saves to 'uploads/ids' for better organization
    const uploadDir = path.join(__dirname, "../uploads/ids");
    fs.mkdirSync(uploadDir, { recursive: true }); // Ensure the directory exists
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

// Configure Multer upload for ID photos
const uploadIdPhoto = multer({
  storage: idPhotosStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB file size limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(
        new Error(
          "Invalid file type. Only JPEG, JPG, PNG, GIF image files are allowed for ID photo."
        )
      );
    }
  },
});

// --- Public / Resident Facing Endpoints ---

// POST /api/certificate-requests/ - Submit a new certificate request
// Apply the rate limiter imported from the middleware module
router.post(
  "/",
  certificateRequestLimiter, // <--- NOW IMPORTED FROM MIDDLEWARE FOLDER
  uploadIdPhoto.single("idPhoto"),
  certificateRequestController.createCertificateRequest
);

// GET /api/certificate-requests/search/:transactionId - Search request status by transaction ID (public)
router.get(
  "/search/:transactionId",
  certificateRequestController.searchCertificateRequestByTransactionId
);

// --- Admin / Staff Facing Endpoints (Protected by Authentication and Authorization) ---

// GET /api/certificate-requests/ - Retrieve all certificate requests
router.get(
  "/",
  authController.protect,
  authController.authorizeRoles("admin", "user"),
  certificateRequestController.getAllCertificateRequests
);

// GET /api/certificate-requests/:id - Retrieve details of a specific request
router.get(
  "/:id",
  authController.protect,
  authController.authorizeRoles("admin", "user"),
  certificateRequestController.getCertificateRequestById
);

// PUT /api/certificate-requests/:id/status - Update the status of a request
router.put(
  "/:id/status",
  authController.protect,
  authController.authorizeRoles("admin", "user"),
  certificateRequestController.updateCertificateRequestStatus
);

// DELETE /api/certificate-requests/:id - Delete a certificate request (Admin for hard delete, User for soft delete)
router.delete(
  "/:id",
  authController.protect,
  authController.authorizeRoles("admin", "user"),
  certificateRequestController.deleteCertificateRequest
);

module.exports = router;
