/** @format */

// bsapi/routes/index.js
const express = require("express");
const router = express.Router();

// Import your existing routes
const authRoutes = require("./authRoutes");
const userRoutes = require("./userRoutes");
const certificateRequestRoutes = require("./certificateRequestRoutes");
const certificateTemplateRoutes = require("./certificateTemplateRoutes");
const residentRoutes = require("./residentRoutes"); // Existing
const fileRoutes = require("./fileRoutes"); // NEW: Import the file routes

// Prefix all auth routes with /auth
router.use("/auth", authRoutes);
// Prefix all user routes with /users
router.use("/users", userRoutes);
// Prefix certificate request routes with /certificate-requests
router.use("/certificate-requests", certificateRequestRoutes);
// Prefix certificate template routes with /certificate-templates
router.use("/certificate-templates", certificateTemplateRoutes);
// Prefix resident routes with /residents
router.use("/residents", residentRoutes);
// NEW: Prefix file routes with /files
router.use("/files", fileRoutes); // NEW: Add the file routes

module.exports = router;
