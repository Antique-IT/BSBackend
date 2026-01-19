/** @format */

// bsapi/routes/residentRoutes.js
const express = require("express");
const router = express.Router();
const residentController = require("../controllers/residentController");
const authController = require("../controllers/authController");
const {
  validateResidentCreation,
  validateResidentUpdate,
} = require("../middlewares/residentValidation");

// All resident routes require authentication and authorization for both 'admin' and 'user' roles (staff)

// Create a new resident
router.post(
  "/",
  authController.protect,
  authController.authorizeRoles("admin", "user"),
  validateResidentCreation,
  residentController.createResident
);

// Get all residents (with search, pagination, sorting)
router.get(
  "/",
  authController.protect,
  authController.authorizeRoles("admin", "user"),
  residentController.getAllResidents
);

// Get a single resident by ID
router.get(
  "/:id",
  authController.protect,
  authController.authorizeRoles("admin", "user"),
  residentController.getResidentById
);

// Update a resident by ID
router.put(
  "/:id",
  authController.protect,
  authController.authorizeRoles("admin", "user"),
  validateResidentUpdate,
  residentController.updateResident
);

// Delete a resident by ID
router.delete(
  "/:id",
  authController.protect,
  authController.authorizeRoles("admin", "user"),
  residentController.deleteResident
);

module.exports = router;
