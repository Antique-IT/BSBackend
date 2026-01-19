/** @format */

// bsapi/services/residentService.js
const db = require("../database"); // Your Sequelize database instance
const { Op } = require("sequelize"); // For search operations

const Resident = db.Resident; // Get the Resident model

class ResidentService {
  /**
   * Creates a new resident record.
   * @param {Object} residentData - Data for the new resident.
   * @returns {Promise<Object>} The created resident object.
   * @throws {Error} If resident creation fails (e.g., due to duplicate email or other DB errors).
   */
  async createResident(residentData) {
    try {
      const resident = await Resident.create(residentData);
      return resident;
    } catch (error) {
      console.error("Service Error creating resident:", error);
      if (error.name === "SequelizeUniqueConstraintError") {
        const uniqueError = new Error(
          "A resident with this email already exists."
        );
        uniqueError.statusCode = 409; // Conflict
        throw uniqueError;
      }
      throw new Error(`Failed to create resident: ${error.message}`);
    }
  }

  /**
   * Retrieves all resident records, with optional search, pagination, and sorting.
   * By default, this method only retrieves active (non-soft-deleted) residents
   * due to `paranoid: true` being enabled on the `Resident` model.
   *
   * @param {Object} options - Options for query (search, page, limit, sortBy, sortOrder).
   * @returns {Promise<Object>} An object containing 'residents' (data rows), 'totalResidents' (count), 'currentPage', and 'limit'.
   */
  async getAllResidents(options) {
    const {
      search = "",
      page = 1,
      limit = 10,
      sortBy = "lastName",
      sortOrder = "ASC",
    } = options;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (search) {
      // Case-insensitive search across multiple fields
      where[Op.or] = [
        { firstName: { [Op.like]: `%${search}%` } },
        { lastName: { [Op.like]: `%${search}%` } },
        { middleName: { [Op.like]: `%${search}%` } },
        { barangay: { [Op.like]: `%${search}%` } },
        { cityMunicipality: { [Op.like]: `%${search}%` } },
        { contactNumber: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }

    const order = [[sortBy, sortOrder.toUpperCase()]]; // Sequelize handles camelCase to snake_case for order

    try {
      const { count, rows } = await Resident.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order,
        // paranoid: true is enabled in the model, so soft-deleted records are automatically excluded
      });
      return {
        residents: rows,
        totalResidents: count,
        currentPage: parseInt(page),
        limit: parseInt(limit),
      };
    } catch (error) {
      console.error("Service Error fetching all residents:", error);
      throw new Error(`Failed to retrieve residents: ${error.message}`);
    }
  }

  /**
   * Retrieves a single resident record by ID.
   * By default, this method only retrieves active (non-soft-deleted) residents.
   *
   * @param {number} id - The ID of the resident to retrieve.
   * @returns {Promise<Object|null>} The resident object or null if not found.
   */
  async getResidentById(id) {
    try {
      const resident = await Resident.findByPk(id); // paranoid: true is default here
      return resident;
    } catch (error) {
      console.error(`Service Error fetching resident with ID ${id}:`, error);
      throw new Error(`Failed to retrieve resident: ${error.message}`);
    }
  }

  /**
   * Updates an existing resident record.
   * @param {number} id - The ID of the resident to update.
   * @param {Object} residentData - New data for the resident.
   * @returns {Promise<Object|null>} The updated resident object or null if not found.
   * @throws {Error} If resident not found or email conflict.
   */
  async updateResident(id, residentData) {
    try {
      const resident = await Resident.findByPk(id); // paranoid: true is default here
      if (!resident) {
        return null; // Resident not found
      }
      await resident.update(residentData);
      return resident;
    } catch (error) {
      console.error(`Service Error updating resident with ID ${id}:`, error);
      if (error.name === "SequelizeUniqueConstraintError") {
        const uniqueError = new Error(
          "A resident with this email already exists."
        );
        uniqueError.statusCode = 409; // Conflict
        throw uniqueError;
      }
      throw new Error(`Failed to update resident: ${error.message}`);
    }
  }

  /**
   * Deletes a resident record by ID based on the user's role.
   * - Standard users perform a soft delete (sets `deletedAt` timestamp).
   * - Administrators perform a hard delete (permanent removal).
   * Uses a transaction to ensure atomicity.
   *
   * @param {number} id - The ID of the resident to delete.
   * @param {string} userRole - The role of the authenticated user ('admin' or 'user').
   * @returns {Promise<object>} An object with a message indicating the type of deletion.
   * @throws {Error} If the resident is not found or the user is unauthorized.
   */
  async deleteResident(id, userRole) {
    const t = await db.sequelize.transaction(); // Start a Sequelize transaction

    try {
      // Find the resident, including soft-deleted ones (for admin hard delete purposes)
      const residentToDelete = await Resident.findByPk(id, {
        paranoid: false,
        transaction: t,
      });
      if (!residentToDelete) {
        await t.rollback(); // Rollback if not found
        const error = new Error("Resident not found.");
        error.statusCode = 404;
        throw error;
      }

      // Determine soft vs hard delete based on role
      if (userRole === "admin") {
        // Admin performs a hard delete
        await residentToDelete.destroy({ force: true, transaction: t }); // Perform permanent delete
        await t.commit(); // Commit the transaction
        return { message: "Resident deleted successfully (hard delete)." };
      } else if (userRole === "user") {
        // Standard user performs a soft delete
        await residentToDelete.destroy({ transaction: t }); // Perform soft delete (sets deletedAt)
        await t.commit(); // Commit the transaction
        return { message: "Resident deleted successfully (soft delete)." };
      } else {
        // Any other role attempting deletion is forbidden
        await t.rollback(); // Rollback if unauthorized
        const error = new Error(
          "Forbidden: You do not have permission to delete resident records."
        );
        error.statusCode = 403;
        throw error;
      }
    } catch (error) {
      await t.rollback(); // Ensure transaction is rolled back on any error
      console.error(`Service Error deleting resident with ID ${id}:`, error);
      if (error.statusCode) {
        // Re-throw errors with specific status codes
        throw error;
      }
      throw new Error(`Failed to delete resident: ${error.message}`);
    }
  }
}

module.exports = new ResidentService();
