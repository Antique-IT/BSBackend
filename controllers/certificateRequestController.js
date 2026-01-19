/** @format */

// bsapi/controllers/certificateRequestController.js
const certificateRequestService = require("../services/certificateRequestService");
const {
  validateCertificateRequestData,
} = require("../middlewares/formValidation"); // Validation utility
const path = require("path"); // For file path manipulation
const fs = require("fs/promises"); // For file system operations

// Assuming db, User, Applicant are needed if directly accessed for specific checks
// If these are only accessed via service, they might not need to be imported here.
// For now, keeping them imported to reflect potential internal logic from previous discussions.
const db = require("../database");
const User = db.User;
const Applicant = db.Applicant;
const { Op } = require("sequelize"); // For database operators if used directly (e.g., in findAll)

// Removed: generateTransactionIdBackend as it's primarily frontend responsibility
// and backend only validates uniqueness. If internal backend ID generation is ever needed,
// it would be a private helper method or part of a service.

class CertificateRequestController {
  /**
   * Handles the creation of a new certificate request by a resident.
   * This endpoint also processes resident data and the uploaded ID photo.
   *
   * @param {object} req - The request object, containing applicant details,
   * certificate request details (including certificateName and purpose),
   * and the uploaded valid ID file.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function for error handling.
   */
  async createCertificateRequest(req, res, next) {
    const { body } = req; // Get the entire body for validation
    const idPhotoFile = req.file; // From multer middleware ('validIdFilename' field)

    // Perform comprehensive form data validation using our utility
    const { isValid, errors } = validateCertificateRequestData(body);

    if (!isValid) {
      // If a file was uploaded but initial validation fails, clean it up
      if (idPhotoFile) {
        const filePath = path.join(
          __dirname,
          "../uploads",
          idPhotoFile.filename
        );
        try {
          await fs.unlink(filePath);
          console.log(
            `Controller: Cleaned up uploaded file due to form validation error: ${idPhotoFile.filename}`
          );
        } catch (cleanupError) {
          console.error(
            `Controller: Error cleaning up file ${idPhotoFile.filename}:`,
            cleanupError
          );
        }
      }
      return res
        .status(400)
        .json({ message: "Validation errors:", errors: errors });
    }

    // After validation, ensure the valid ID file was provided
    if (!idPhotoFile) {
      return res.status(400).json({ message: "Valid ID file is required." });
    }

    try {
      const transactionId = body.transactionId; // Frontend-generated

      // Prepare resident data
      const applicantData = {
        firstName: body.firstName,
        middleName: body.middleName,
        lastName: body.lastName,
        suffix: body.suffix,
        dateOfBirth: body.dateOfBirth,
        placeOfBirth: body.placeOfBirth,
        gender: body.gender,
        nationality: body.nationality,
        civilStatus: body.civilStatus,
        houseNumber: body.houseNumber,
        streetName: body.streetName,
        barangay: body.barangay,
        cityMunicipality: body.cityMunicipality,
        province: body.province,
        postalCode: body.postalCode,
        contactNumber: body.contactNumber,
        email: body.email,
      };

      // Prepare certificate request data (now using certificateName directly)
      const certificateRequestData = {
        certificateName: body.certificateName, // Changed from certificateTemplateId
        purpose: body.purpose,
      };

      // Call service to create the request. Service will handle transactionId uniqueness and DB ops.
      const newRequest =
        await certificateRequestService.createCertificateRequest(
          transactionId,
          applicantData,
          certificateRequestData,
          idPhotoFile // Pass the multer file object
        );

      res.status(201).json({
        message: "Certificate request submitted successfully.",
        request: {
          id: newRequest.id,
          transactionId: newRequest.transactionId,
          status: newRequest.status,
          requestDate: newRequest.createdAt, // Use createdAt from Sequelize model
          purpose: newRequest.purpose,
          applicantId: newRequest.applicantId, // Changed from residentId
          certificateName: newRequest.certificateName, // Changed from certificateTemplateId
        },
      });
    } catch (error) {
      console.error("Error in createCertificateRequest:", error);
      // If an error occurred after file upload but before DB commit (e.g., uniqueness error from service)
      // The service layer should ideally handle file cleanup if it's aware of the error.
      // However, a fallback here is good if the service doesn't manage all cleanup scenarios perfectly.
      if (idPhotoFile) {
        const filePath = path.join(
          __dirname,
          "../uploads",
          idPhotoFile.filename
        );
        try {
          await fs.unlink(filePath);
          console.log(
            `Backend: Cleaned up uploaded file due to creation error: ${idPhotoFile.filename}`
          );
        } catch (cleanupError) {
          console.error(
            `Backend: Error cleaning up file ${idPhotoFile.filename}:`,
            cleanupError
          );
        }
      }

      res
        .status(error.statusCode || 500) // Use status code from service error if available
        .json({
          message: error.message || "Failed to submit certificate request.",
        });
      next(error); // Pass error to next middleware for centralized handling
    }
  }

  /**
   * Retrieves all certificate requests based on optional filters and pagination.
   *
   * @param {object} req - The request object, containing filter and pagination queries.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function.
   */
  async getAllCertificateRequests(req, res, next) {
    try {
      const filters = {
        status: req.query.status,
        transactionId: req.query.transactionId,
        search: req.query.search,
        sortBy: req.query.sortBy,
        sortOrder: req.query.sortOrder,
      };
      const pagination = {
        limit: req.query.limit ? parseInt(req.query.limit) : undefined,
        offset: req.query.offset ? parseInt(req.query.offset) : undefined,
        page: req.query.page ? parseInt(req.query.page) : undefined,
      };
      const requests = await certificateRequestService.getAllRequests(
        filters,
        pagination
      );
      res.status(200).json(requests);
    } catch (error) {
      console.error("Error in getAllCertificateRequests:", error);
      res.status(error.statusCode || 500).json({
        message: error.message || "Failed to retrieve certificate requests.",
      });
      next(error);
    }
  }

  /**
   * Retrieves a single certificate request by its ID.
   *
   * @param {object} req - The request object, containing request ID in params.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function.
   */
  async getCertificateRequestById(req, res, next) {
    try {
      const request = await certificateRequestService.getRequestById(
        req.params.id
      );
      if (!request) {
        return res
          .status(404)
          .json({ message: "Certificate request not found." });
      }
      res.status(200).json(request);
    } catch (error) {
      console.error("Error in getCertificateRequestById:", error);
      res.status(error.statusCode || 500).json({
        message: error.message || "Failed to retrieve certificate request.",
      });
      next(error);
    }
  }

  /**
   * Searches for a certificate request by its transaction ID. (Public Access)
   *
   * @param {object} req - The request object, containing transaction ID in params.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function.
   */
  async searchCertificateRequestByTransactionId(req, res, next) {
    try {
      const requestData =
        await certificateRequestService.getPublicRequestByTransactionId(
          req.params.transactionId
        );
      if (!requestData) {
        return res.status(404).json({
          message: "Certificate request not found for this transaction ID.",
        });
      }
      res.status(200).json({
        message: "Request details retrieved successfully.",
        data: requestData,
      });
    } catch (error) {
      console.error("Error in searchCertificateRequestByTransactionId:", error);
      res.status(error.statusCode || 500).json({
        message: error.message || "Failed to search certificate request.",
      });
      next(error);
    }
  }

  /**
   * Updates the status of a certificate request.
   *
   * @param {object} req - The request object, containing request ID in params and status in body.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function.
   */
  async updateCertificateRequestStatus(req, res, next) {
    const { status } = req.body;
    if (!status) {
      return res
        .status(400)
        .json({ message: "Status is required for update." });
    }

    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({ message: "User not authenticated." });
      }
      const updatedRequest =
        await certificateRequestService.updateRequestStatus(
          req.params.id,
          status,
          req.user.id
        );
      res.status(200).json({
        message: "Certificate request status updated successfully.",
        request: {
          id: updatedRequest.id,
          transactionId: updatedRequest.transactionId,
          status: updatedRequest.status,
          processedAt: updatedRequest.processedAt,
          processedByUserId: updatedRequest.processedByUserId,
          certificateName: updatedRequest.certificateName,
        },
      });
    } catch (error) {
      console.error("Error in updateCertificateRequestStatus:", error);
      res.status(error.statusCode || 500).json({
        message:
          error.message || "Failed to update certificate request status.",
      });
      next(error);
    }
  }

  /**
   * Deletes a certificate request.
   *
   * @param {object} req - The request object, containing request ID in params.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function.
   */
  async deleteCertificateRequest(req, res, next) {
    try {
      const requestId = req.params.id;
      const userRole = req.user.role; // Get user role from authenticated user

      // Service will handle soft/hard delete based on role and file cleanup
      const result = await certificateRequestService.deleteRequest(
        requestId,
        userRole
      );

      if (!result) {
        return res
          .status(404)
          .json({ message: "Certificate request not found." });
      }
      res.status(200).json({
        message: result.message || "Certificate request deleted successfully.",
      });
    } catch (error) {
      console.error("Error in deleteCertificateRequest:", error);
      res.status(error.statusCode || 500).json({
        message: error.message || "Failed to delete certificate request.",
      });
      next(error);
    }
  }
}

module.exports = new CertificateRequestController();
