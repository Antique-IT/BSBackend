/** @format */

// bsapi/controllers/userController.js
const userService = require("../services/userService");
const {
  validateUserCreation,
  validateUserUpdate,
} = require("../middlewares/formValidation"); // Import validation utility

class UserController {
  /**
   * Create a new user (Admin only).
   * POST /api/users
   * @param {object} req - The request object.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function.
   */
  async create(req, res, next) {
    // Validate user input using the formValidation utility
    const { isValid, errors } = validateUserCreation(req.body);
    if (!isValid) {
      return res
        .status(400)
        .json({ message: "Validation errors:", errors: errors });
    }

    try {
      const user = await userService.createUser(req.body);
      res.status(201).json({
        message: "User created successfully",
        user: user,
      });
    } catch (error) {
      console.error("Error creating user:", error);
      res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to create user." });
      next(error);
    }
  }

  /**
   * Get all users (Admin only).
   * GET /api/users
   * @param {object} req - The request object.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function.
   */
  async findAll(req, res, next) {
    try {
      // Pagination and search parameters
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const search = req.query.search || "";

      const { users, totalUsers, currentPage, actualLimit } =
        await userService.getAllUsers({
          page,
          limit,
          search,
        });

      res.status(200).json({
        message: "Users retrieved successfully",
        data: users,
        pagination: {
          totalItems: totalUsers,
          currentPage: currentPage,
          itemsPerPage: actualLimit,
          totalPages: Math.ceil(totalUsers / actualLimit),
        },
      });
    } catch (error) {
      console.error("Error getting all users:", error);
      res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to retrieve users." });
      next(error);
    }
  }

  /**
   * Get a single user by ID.
   * GET /api/users/:id
   * Allows admin to get any user, and a regular user to get their own profile.
   * @param {object} req - The request object.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function.
   */
  async findOne(req, res, next) {
    try {
      const userId = parseInt(req.params.id);
      const loggedInUserId = req.user.id;
      const loggedInUserRole = req.user.role;

      // Authorization check: User can only view their own profile unless they are an admin
      if (loggedInUserRole !== "admin" && userId !== loggedInUserId) {
        return res.status(403).json({
          message:
            "Forbidden: You are not authorized to view this user's data.",
        });
      }

      const user = await userService.getUserById(userId);

      if (!user) {
        return res.status(404).json({ message: "User not found." });
      }

      res.status(200).json({
        message: "User data fetched successfully!",
        user: user,
      });
    } catch (error) {
      console.error("Error fetching user by ID:", error);
      res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to retrieve user data." });
      next(error);
    }
  }

  /**
   * Update a user by ID.
   * PUT /api/users/:id
   * Allows admin to update any user, and a regular user to update their own profile.
   * @param {object} req - The request object.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function.
   */
  async update(req, res, next) {
    const userIdToUpdate = parseInt(req.params.id);
    const loggedInUserId = req.user.id;
    const loggedInUserRole = req.user.role;
    const updateData = req.body;

    // Authorization check: User can only update their own profile unless they are an admin
    if (loggedInUserRole !== "admin" && userIdToUpdate !== loggedInUserId) {
      return res.status(403).json({
        message:
          "Forbidden: You are not authorized to update this user's data.",
      });
    }

    // Validate user input for update
    const { isValid, errors } = validateUserUpdate(
      updateData,
      loggedInUserRole
    ); // Pass role for specific validation rules
    if (!isValid) {
      return res
        .status(400)
        .json({ message: "Validation errors:", errors: errors });
    }

    try {
      const updatedUser = await userService.updateUser(
        userIdToUpdate,
        updateData,
        loggedInUserRole,
        loggedInUserId
      );

      if (!updatedUser) {
        return res.status(404).json({ message: "User not found." });
      }

      res.status(200).json({
        message: "User updated successfully",
        user: updatedUser,
      });
    } catch (error) {
      console.error("Error updating user:", error);
      res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to update user." });
      next(error);
    }
  }

  /**
   * Deletes a user by ID.
   * DELETE /api/users/:id
   * Admin can hard delete any user (except self). Standard users can soft delete themselves.
   * @param {object} req - The request object.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function.
   */
  async delete(req, res, next) {
    try {
      const userIdToDelete = parseInt(req.params.id);
      const loggedInUserId = req.user.id;
      const loggedInUserRole = req.user.role;

      // Call service with role and logged-in user ID for logic differentiation
      const result = await userService.deleteUser(
        userIdToDelete,
        loggedInUserRole,
        loggedInUserId
      );

      if (!result) {
        return res.status(404).json({ message: "User not found." });
      }

      res.status(200).json({ message: result.message });
    } catch (error) {
      console.error("Error deleting user:", error);
      res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to delete user." });
      next(error);
    }
  }
}

module.exports = new UserController();
