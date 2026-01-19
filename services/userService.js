/** @format */

// bsapi/services/userService.js
const db = require("../database"); // Your Sequelize database instance
const { Op } = require("sequelize"); // For search operations

const User = db.User; // Get the User model

class UserService {
  /**
   * Creates a new user record.
   * @param {Object} userData - Data for the new user (e.g., username, password, role, email).
   * @returns {Promise<Object>} The created user object (excluding password).
   * @throws {Error} If user creation fails (e.g., due to duplicate username/email or other DB errors).
   */
  async createUser(userData) {
    try {
      // Ensure password hashing is handled by model hooks if not explicitly done here.
      const newUser = await User.create(userData);
      const { password, ...userWithoutPassword } = newUser.toJSON();
      return userWithoutPassword;
    } catch (error) {
      console.error("Service Error creating user:", error);
      if (error.name === "SequelizeUniqueConstraintError") {
        const uniqueError = new Error(
          "A user with this username or email already exists."
        );
        uniqueError.statusCode = 409; // Conflict
        throw uniqueError;
      }
      throw new Error(`Failed to create user: ${error.message}`);
    }
  }

  /**
   * Retrieves all user records, with optional search, pagination, and sorting.
   * By default, this method only retrieves active (non-soft-deleted) users
   * due to `paranoid: true` being enabled on the `User` model.
   * Admins can optionally retrieve soft-deleted users by providing { includeDeleted: true }.
   *
   * @param {Object} options - Options for query (search, page, limit, sortBy, sortOrder, includeDeleted).
   * @returns {Promise<Object>} An object containing 'users' (data rows), 'totalUsers' (count), 'currentPage', and 'actualLimit'.
   */
  async getAllUsers(options) {
    const {
      search = "",
      page = 1,
      limit = 10,
      sortBy = "username",
      sortOrder = "ASC",
      includeDeleted = false, // New option: set to true to include soft-deleted users
    } = options;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (search) {
      where[Op.or] = [
        { username: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { role: { [Op.like]: `%${search}%` } },
      ];
    }

    const order = [[sortBy, sortOrder.toUpperCase()]];

    try {
      const { count, rows } = await User.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order,
        attributes: { exclude: ["password"] }, // Always exclude password
        paranoid: !includeDeleted, // Control paranoid mode based on includeDeleted option
      });
      return {
        users: rows,
        totalUsers: count,
        currentPage: parseInt(page),
        actualLimit: parseInt(limit),
      };
    } catch (error) {
      console.error("Service Error fetching all users:", error);
      throw new Error(`Failed to retrieve users: ${error.message}`);
    }
  }

  /**
   * Retrieves a single user record by ID.
   * By default, this method only retrieves active (non-soft-deleted) users.
   * Admins can optionally retrieve soft-deleted users by providing { includeDeleted: true }.
   *
   * @param {number} id - The ID of the user to retrieve.
   * @param {boolean} [includeDeleted=false] - Whether to include soft-deleted users.
   * @returns {Promise<Object|null>} The user object (excluding password) or null if not found.
   */
  async getUserById(id, includeDeleted = false) {
    try {
      const user = await User.findByPk(id, {
        attributes: { exclude: ["password"] }, // Always exclude password
        paranoid: !includeDeleted, // Control paranoid mode
      });
      return user;
    } catch (error) {
      console.error(`Service Error fetching user with ID ${id}:`, error);
      throw new Error(`Failed to retrieve user: ${error.message}`);
    }
  }

  /**
   * Updates an existing user record.
   * Allows specific fields to be updated. Admins can update 'is_active' and 'role'.
   * Admins can also restore soft-deleted users.
   *
   * @param {number} userIdToUpdate - The ID of the user to update.
   * @param {Object} updateData - New data for the user.
   * @param {string} loggedInUserRole - The role of the user performing the update.
   * @param {number} loggedInUserId - The ID of the user performing the update.
   * @returns {Promise<Object|null>} The updated user object (excluding password) or null if not found.
   * @throws {Error} If user not found, email/username conflict, or unauthorized update.
   */
  async updateUser(
    userIdToUpdate,
    updateData,
    loggedInUserRole,
    loggedInUserId
  ) {
    try {
      // Find the user, including soft-deleted ones if an admin is updating
      const user = await User.findByPk(userIdToUpdate, { paranoid: false });
      if (!user) {
        return null; // User not found
      }

      // Prevent non-admins from changing other users' data or sensitive fields
      if (loggedInUserRole !== "admin" && userIdToUpdate !== loggedInUserId) {
        const error = new Error(
          "Forbidden: You can only update your own profile."
        );
        error.statusCode = 403;
        throw error;
      }

      // Filter updateData based on role for security
      const allowedUpdates = {};
      // Common fields editable by self (username, email, password)
      if (updateData.username !== undefined)
        allowedUpdates.username = updateData.username;
      if (updateData.email !== undefined)
        allowedUpdates.email = updateData.email;
      if (updateData.password !== undefined)
        allowedUpdates.password = updateData.password;

      // Admin-specific fields
      if (loggedInUserRole === "admin") {
        if (updateData.role !== undefined)
          allowedUpdates.role = updateData.role;
        if (updateData.is_active !== undefined)
          allowedUpdates.is_active = updateData.is_active;

        // Admin can "restore" a soft-deleted user by setting deletedAt to null
        if (updateData.restore === true && user.deletedAt) {
          allowedUpdates.deletedAt = null;
        } else if (updateData.restore === false && !user.deletedAt) {
          // If restore is explicitly false for an active user, implicitly soft-delete them (like deactivation)
          allowedUpdates.deletedAt = new Date();
        }
      } else {
        // Prevent standard users from trying to update admin-only fields
        if (updateData.role !== undefined) {
          const error = new Error("Forbidden: You cannot change your role.");
          error.statusCode = 403;
          throw error;
        }
        if (updateData.is_active !== undefined) {
          const error = new Error(
            "Forbidden: You cannot change your active status."
          );
          error.statusCode = 403;
          throw error;
        }
        if (updateData.deletedAt !== undefined) {
          // Disallow direct manipulation of deletedAt by non-admin
          const error = new Error(
            "Forbidden: You cannot directly manipulate deletion status."
          );
          error.statusCode = 403;
          throw error;
        }
      }

      // Perform the update
      await user.update(allowedUpdates);

      const { password, ...updatedUserWithoutPassword } = user.toJSON();
      return updatedUserWithoutPassword;
    } catch (error) {
      console.error(
        `Service Error updating user with ID ${userIdToUpdate}:`,
        error
      );
      if (error.name === "SequelizeUniqueConstraintError") {
        const uniqueError = new Error(
          "A user with this username or email already exists."
        );
        uniqueError.statusCode = 409; // Conflict
        throw uniqueError;
      }
      if (error.statusCode) throw error; // Re-throw controlled errors
      throw new Error(`Failed to update user: ${error.message}`);
    }
  }

  /**
   * Deletes a user record by ID, differentiating between soft and hard delete.
   * - Standard users can soft delete their own account.
   * - Administrators can hard delete any other user.
   * - Administrators cannot hard delete their own account.
   * Uses a transaction to ensure atomicity.
   *
   * @param {number} userIdToDelete - The ID of the user to delete.
   * @param {string} loggedInUserRole - The role of the authenticated user initiating the deletion.
   * @param {number} loggedInUserId - The ID of the authenticated user initiating the deletion.
   * @returns {Promise<object>} An object with a message indicating the type of deletion.
   * @throws {Error} If the user is not found, or the deletion is unauthorized/forbidden.
   */
  async deleteUser(userIdToDelete, loggedInUserRole, loggedInUserId) {
    const t = await db.sequelize.transaction(); // Start a Sequelize transaction

    try {
      // Find the user, including soft-deleted ones, to handle all cases
      const userToDelete = await User.findByPk(userIdToDelete, {
        paranoid: false, // Important: allows fetching soft-deleted users
        transaction: t,
      });

      if (!userToDelete) {
        await t.rollback();
        const error = new Error("User not found.");
        error.statusCode = 404;
        throw error;
      }

      // --- Core Deletion Logic ---
      if (loggedInUserRole === "admin") {
        if (userIdToDelete === loggedInUserId) {
          // Admin attempting to delete their own account (prevent self hard-delete)
          await t.rollback();
          const error = new Error(
            "Forbidden: An administrator cannot delete their own account directly (to prevent locking themselves out)."
          );
          error.statusCode = 403;
          throw error;
        } else {
          // Admin deleting another user (hard delete)
          await userToDelete.destroy({ force: true, transaction: t });
          await t.commit();
          return { message: "User deleted successfully (hard delete)." };
        }
      } else if (loggedInUserRole === "user") {
        if (userIdToDelete === loggedInUserId) {
          // Standard user deleting their own account (soft delete)
          await userToDelete.destroy({ transaction: t }); // Soft delete
          await t.commit();
          return {
            message: "Your account has been soft-deleted successfully.",
          };
        } else {
          // Standard user attempting to delete another user (forbidden)
          await t.rollback();
          const error = new Error(
            "Forbidden: You do not have permission to delete other user accounts."
          );
          error.statusCode = 403;
          throw error;
        }
      } else {
        // Any other unrecognized role
        await t.rollback();
        const error = new Error(
          "Forbidden: Insufficient permissions to perform this action."
        );
        error.statusCode = 403;
        throw error;
      }
    } catch (error) {
      await t.rollback(); // Ensure transaction is rolled back on any error
      console.error(
        `Service Error deleting user with ID ${userIdToDelete}:`,
        error
      );
      if (error.statusCode) {
        throw error;
      }
      throw new Error(`Failed to delete user: ${error.message}`);
    }
  }
}

module.exports = new UserService();
