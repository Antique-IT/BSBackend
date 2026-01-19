/** @format */

// bsapi/routes/userRoutes.js
const express = require("express");
const router = express.Router();
// CORRECTED: Directly import the instance, not the class to be new'd up
const authController = require("../controllers/authController");
// CORRECTED: Directly import the instance, not the class to be new'd up
const userController = require("../controllers/userController");

// All routes below this middleware will require authentication
router.use(authController.protect);

// Get authenticated user's own profile (via AuthController as it's common across many apps)
router.get("/me", authController.getMe);

// Example protected route for all authenticated users (kept as is)
router.get("/dashboard-data", (req, res) => {
  res.json({
    message: `Welcome to the protected dashboard, ${req.user.username}!`,
    data: { totalResidents: 1500, activeCases: 5, barangayOfficial: true },
  });
});

// Example protected route only for users with 'admin' role (kept as is)
router.get(
  "/admin-panel",
  authController.authorizeRoles("admin"),
  (req, res) => {
    res.json({
      message: `Welcome to the Admin Panel, ${req.user.username}! You have full control.`,
      settings: {
        databaseAccess: true,
        userManagement: true,
        fullReports: true,
      },
    });
  }
);

// --- User Management Routes (Delegated to UserController) ---

// Create a new user (Admin only)
router.post("/", authController.authorizeRoles("admin"), userController.create);

// Get all users (Admin only)
router.get("/", authController.authorizeRoles("admin"), userController.findAll);

// Get a single user by ID (Admin or self-view allowed by controller logic)
router.get("/:id", userController.findOne);

// Update a user by ID (Admin for any user; self-update for regular users)
router.put("/:id", userController.update);

// Delete a user by ID (Admin for hard delete, User for soft delete)
router.delete(
  "/:id",
  authController.authorizeRoles("admin", "user"),
  userController.delete
); // Allow user to soft delete self

module.exports = router;
