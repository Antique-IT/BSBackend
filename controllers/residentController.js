/** @format */

// bsapi/controllers/residentController.js
const residentService = require("../services/residentService");
const { validateResidentData } = require("../middlewares/formValidation"); // Import validation utility
const { Op } = require("sequelize"); // Keep Op if your service uses it for queries, or remove if not directly in controller

class ResidentController {
  /**
   * Create a new resident.
   * POST /api/residents
   *
   * @param {object} req - The request object, containing resident data in body.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function.
   */
  async createResident(req, res, next) {
    // Perform comprehensive form data validation
    const { isValid, errors } = validateResidentData(req.body);

    if (!isValid) {
      return res
        .status(400)
        .json({ message: "Validation errors:", errors: errors });
    }

    try {
      const resident = await residentService.createResident(req.body);
      res.status(201).json({
        message: "Resident created successfully",
        resident: resident,
      });
    } catch (error) {
      console.error("Error creating resident:", error);
      // Removed specific ForeignKeyConstraintError check as no relationships
      res
        .status(error.statusCode || 500) // Use statusCode from service error if available
        .json({ message: error.message || "Failed to create resident." });
      next(error); // Pass error to Express error handling middleware
    }
  }

  /**
   * Get all residents.
   * GET /api/residents
   *
   * @param {object} req - The request object, containing pagination and search queries.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function.
   */
  async getAllResidents(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const search = req.query.search || "";
      const sortBy = req.query.sortBy || "lastName"; // Default sort
      const sortOrder = req.query.sortOrder || "ASC"; // Default order

      const {
        residents,
        totalResidents,
        currentPage,
        limit: actualLimit,
      } = await residentService.getAllResidents({
        search,
        page,
        limit,
        sortBy,
        sortOrder,
      });

      res.status(200).json({
        message: "Residents retrieved successfully",
        data: residents,
        pagination: {
          totalItems: totalResidents,
          currentPage: currentPage,
          itemsPerPage: actualLimit,
          totalPages: Math.ceil(totalResidents / actualLimit),
        },
      });
    } catch (error) {
      console.error("Error getting all residents:", error);
      res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to retrieve residents." });
      next(error);
    }
  }

  /**
   * Get resident by ID.
   * GET /api/residents/:id
   *
   * @param {object} req - The request object, containing resident ID in params.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function.
   */
  async getResidentById(req, res, next) {
    try {
      const residentId = req.params.id;
      const resident = await residentService.getResidentById(residentId);

      if (!resident) {
        return res.status(404).json({ message: "Resident not found." });
      }

      res.status(200).json({
        message: "Resident retrieved successfully",
        resident: resident,
      });
    } catch (error) {
      console.error("Error getting resident by ID:", error);
      res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to retrieve resident." });
      next(error);
    }
  }

  /**
   * Update a resident by ID.
   * PUT /api/residents/:id
   *
   * @param {object} req - The request object, containing resident ID in params and update data in body.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function.
   */
  async updateResident(req, res, next) {
    // Perform comprehensive form data validation for update
    const { isValid, errors } = validateResidentData(req.body, true); // Pass true for isUpdate

    if (!isValid) {
      return res
        .status(400)
        .json({ message: "Validation errors:", errors: errors });
    }

    try {
      const residentId = req.params.id;
      const updatedResident = await residentService.updateResident(
        residentId,
        req.body
      );

      if (!updatedResident) {
        return res.status(404).json({ message: "Resident not found." });
      }

      res.status(200).json({
        message: "Resident updated successfully",
        resident: updatedResident,
      });
    } catch (error) {
      console.error("Error updating resident:", error);
      // Removed specific ForeignKeyConstraintError check as no relationships
      res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to update resident." });
      next(error);
    }
  }

  /**
   * Deletes a resident by ID.
   * DELETE /api/residents/:id
   * This action is restricted to administrators and performs a hard delete.
   *
   * @param {object} req - The request object, containing resident ID in params.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function.
   */
  async deleteResident(req, res, next) {
    try {
      const residentId = req.params.id;
      const userRole = req.user.role; // Get user role from authenticated user

      // Authorization check: Only administrators can delete resident records
      if (userRole !== "admin") {
        return res.status(403).json({
          message:
            "Forbidden: Only administrators can delete resident records.",
        });
      }

      // The service will now perform a hard delete directly.
      // We pass userRole for service-side logging/auditing if needed, but the decision is controller-made.
      const result = await residentService.deleteResident(residentId, userRole);

      if (!result) {
        // Service returns false if resident not found
        return res.status(404).json({ message: "Resident not found." });
      }

      // The service should return a specific message about hard delete.
      res.status(200).json({
        message:
          result.message || "Resident deleted successfully (hard delete).",
      });
    } catch (error) {
      console.error("Error deleting resident:", error);
      if (error.statusCode === 403) {
        // Catch forbidden errors from service if they bubble up
        return res.status(403).json({ message: error.message });
      }
      // Removed: Specific SequelizeForeignKeyConstraintError check, as per clarification.
      res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to delete resident." });
      next(error);
    }
  }
}

module.exports = new ResidentController();
