/** @format */

// bsapi/routes/fileRoutes.js
const express = require("express");
const router = express.Router();
// CORRECTED: Directly import the instance, not the class to be new'd up
const fileController = require("../controllers/fileController");
// CORRECTED: Directly import the instance, not the class to be new'd up
const authController = require("../controllers/authController");

// GET /api/files/valid-ids/:filename - Securely download a valid ID file
router.get(
  "/valid-ids/:filename",
  authController.protect, // Ensures only authenticated users can access this route
  fileController.downloadValidId
);

module.exports = router;
