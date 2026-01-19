/** @format */

// bsapi/routes/authRoutes.js
const express = require("express");
const router = express.Router();
// CORRECTED: Directly import the instance, not the class to be new'd up
const authController = require("../controllers/authController");

router.post("/login", authController.login);
router.post("/refresh-token", authController.refreshToken);
router.post("/logout", authController.logout);

module.exports = router;
