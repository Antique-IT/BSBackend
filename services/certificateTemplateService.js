/** @format */

// bsapi/services/certificateTemplateService.js
const db = require("../database");
const { Op } = require("sequelize");
const path = require("path");
const fs = require("fs/promises"); // Changed to fs.promises for async operations

// Define the base directory where template files are stored.
// This assumes templates are stored in a dedicated 'uploads/templates' subfolder.
const TEMPLATE_UPLOAD_DIR = path.join(__dirname, "../uploads/templates"); // Consistent with FileController structure

const CertificateTemplate = db.CertificateTemplate;
const CertificateRequest = db.CertificateRequest; // Needed for checking associations if template is in use

class CertificateTemplateService {
  /**
   * Creates a new certificate template record and associates it with an uploaded file.
   * Uses a transaction to ensure atomicity for template creation and file management.
   *
   * @param {Object} templateData - Data for the new template (name, description, type, isActive, templateFilename, templateFilePath).
   * @returns {Promise<Object>} The newly created CertificateTemplate object.
   * @throws {Error} If a template with the same name already exists or creation fails.
   */
  async createTemplate(templateData) {
    const t = await db.sequelize.transaction(); // Start a transaction

    try {
      const newTemplate = await CertificateTemplate.create(templateData, {
        transaction: t,
      });
      await t.commit(); // Commit transaction if successful
      return newTemplate;
    } catch (error) {
      await t.rollback(); // Rollback on error
      console.error("Service Error creating certificate template:", error);

      // Handle unique constraint error specifically
      if (error.name === "SequelizeUniqueConstraintError") {
        const uniqueError = new Error(
          `Template with name '${templateData.name}' already exists.`
        );
        uniqueError.statusCode = 409; // HTTP Conflict
        throw uniqueError;
      }
      // Re-throw if it's an error from previous layers with a statusCode
      if (error.statusCode) throw error;
      throw new Error("Failed to create certificate template.");
    }
  }

  /**
   * Retrieves all certificate templates, with optional filtering and pagination.
   * By default, only non-soft-deleted templates are returned due to `paranoid: true` on the model.
   *
   * @param {Object} filters - Optional filters (name, type, isActive).
   * @param {Object} pagination - Optional pagination (limit, offset).
   * @returns {Promise<Object>} An object containing 'data' (template array) and 'pagination' info.
   */
  async getAllTemplates(filters = {}, pagination = {}) {
    const { name, type, isActive } = filters;
    const { limit = 10, offset = 0 } = pagination;

    const whereClause = {};
    if (name) whereClause.name = { [Op.like]: `%${name}%` };
    if (type) whereClause.type = type;
    // Ensure isActive filter handles boolean values correctly
    if (isActive !== undefined) whereClause.isActive = isActive; // isActive should be boolean by now

    try {
      const { count, rows } = await CertificateTemplate.findAndCountAll({
        where: whereClause,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [["name", "ASC"]],
        // paranoid: true is enabled in the model, so soft-deleted records are automatically excluded
      });

      return {
        data: rows,
        pagination: {
          total: count,
          currentPage: offset / limit + 1,
          perPage: limit,
          totalPages: Math.ceil(count / limit),
        },
      };
    } catch (error) {
      console.error("Service Error fetching all certificate templates:", error);
      throw new Error("Failed to retrieve certificate templates.");
    }
  }

  /**
   * Retrieves a single certificate template by its ID.
   * By default, only non-soft-deleted templates are returned.
   *
   * @param {number} id - The ID of the certificate template.
   * @returns {Promise<Object|null>} The CertificateTemplate object, or null if not found.
   */
  async getTemplateById(id) {
    try {
      const template = await CertificateTemplate.findByPk(id); // paranoid: true is default here
      return template;
    } catch (error) {
      console.error(
        "Service Error fetching certificate template by ID:",
        error
      );
      throw new Error("Failed to retrieve certificate template.");
    }
  }

  /**
   * Updates an existing certificate template.
   * This method uses a transaction and handles deletion of old associated files if a new one is provided.
   *
   * @param {number} id - The ID of the template to update.
   * @param {Object} updateData - Data to update (name, description, type, isActive).
   * @param {Object} [templateFile] - Optional Multer file object if a new PDF template is uploaded.
   * @returns {Promise<Object>} The updated CertificateTemplate object.
   * @throws {Error} If the template is not found, or if the new name conflicts.
   */
  async updateTemplate(id, updateData, templateFile = null) {
    const t = await db.sequelize.transaction(); // Start a transaction
    let oldTemplateFilePath = null; // To store path of old file if it needs to be deleted

    try {
      // Find the template, allowing access to soft-deleted ones if an admin is trying to update/restore
      const template = await CertificateTemplate.findByPk(id, {
        paranoid: false,
        transaction: t,
      });
      if (!template) {
        await t.rollback();
        const error = new Error("Certificate template not found.");
        error.statusCode = 404;
        throw error;
      }

      // Check for name conflict if name is being updated and is different from current name
      if (updateData.name && updateData.name !== template.name) {
        const existingTemplate = await CertificateTemplate.findOne({
          where: { name: updateData.name },
          paranoid: false, // Check all templates for uniqueness
          transaction: t,
        });
        if (existingTemplate && existingTemplate.id !== id) {
          await t.rollback();
          const error = new Error(
            `Template with name '${updateData.name}' already exists.`
          );
          error.statusCode = 409;
          throw error;
        }
      }

      // If a new file is uploaded, set the new filename and capture the old filename for deletion
      if (templateFile) {
        if (template.templateFilename) {
          oldTemplateFilePath = path.join(
            TEMPLATE_UPLOAD_DIR,
            template.templateFilename
          );
        }
        updateData.templateFilename = templateFile.filename;
        updateData.templateFilePath = path.join(
          "uploads",
          "templates",
          templateFile.filename
        ); // Update the path too
      }

      await template.update(updateData, { transaction: t }); // Perform the database update

      // If a new file was uploaded AND an old file existed, delete the old physical file
      if (templateFile && oldTemplateFilePath) {
        try {
          await fs.unlink(oldTemplateFilePath);
          console.log(
            `Service: Physically deleted old template file: ${path.basename(
              oldTemplateFilePath
            )}`
          );
        } catch (fileError) {
          console.warn(
            `Service: Could not delete old template file ${path.basename(
              oldTemplateFilePath
            )}:`,
            fileError.message
          );
          // Log warning, but do not fail the transaction for old file deletion errors
        }
      }

      await t.commit(); // Commit the transaction if all DB ops and optional file deletion succeeded
      return template; // Return the updated instance
    } catch (error) {
      await t.rollback(); // Rollback transaction on any error

      // If a new file was uploaded and the DB update failed, clean up the newly uploaded file
      if (templateFile) {
        const newUploadedFilePath = path.join(
          TEMPLATE_UPLOAD_DIR,
          templateFile.filename
        );
        try {
          // Check if file exists before unlinking
          await fs.access(newUploadedFilePath); // Check if file exists and is accessible
          await fs.unlink(newUploadedFilePath); // Unlink the newly uploaded file
          console.log(
            `Service: Cleaned up newly uploaded file ${templateFile.filename} due to update error.`
          );
        } catch (cleanupError) {
          if (cleanupError.code === "ENOENT") {
            console.warn(
              `Service: Newly uploaded file ${templateFile.filename} not found during cleanup, likely already removed.`
            );
          } else {
            console.error(
              `Service: Error cleaning up new template file ${templateFile.filename} after rollback:`,
              cleanupError
            );
          }
        }
      }

      console.error("Service Error updating certificate template:", error);
      if (error.statusCode) throw error; // Re-throw if it's a controlled error
      throw new Error("Failed to update certificate template.");
    }
  }

  /**
   * Deletes a certificate template based on the user's role.
   * - Standard users perform a soft delete (sets `deletedAt` timestamp).
   * - Administrators perform a hard delete (permanent removal) and physically delete the associated PDF file.
   * Uses a transaction to ensure atomicity.
   *
   * @param {number} templateId - The ID of the template to delete.
   * @param {string} userRole - The role of the authenticated user ('admin' or 'user').
   * @returns {Promise<object>} An object with a message indicating the type of deletion.
   * @throws {Error} If the template is not found, unauthorized, or if it's currently in use by active requests.
   */
  async deleteTemplate(templateId, userRole) {
    const t = await db.sequelize.transaction(); // Start a transaction
    let associatedFilePath = null; // To store the path of the file to be deleted physically

    try {
      // Find the template, including soft-deleted ones, as an admin might want to hard-delete it
      const templateToDelete = await CertificateTemplate.findByPk(templateId, {
        paranoid: false,
        transaction: t,
      });
      if (!templateToDelete) {
        await t.rollback();
        const error = new Error("Certificate template not found.");
        error.statusCode = 404;
        throw error;
      }

      // Authorization check (additional layer, middleware should ideally handle this)
      if (userRole !== "admin" && userRole !== "user") {
        // Allow both admin and user to soft delete, only admin to hard delete
        await t.rollback();
        const error = new Error(
          "Forbidden: You do not have permission to delete certificate templates."
        );
        error.statusCode = 403;
        throw error;
      }

      // Check if the template is currently in use by any *active* certificate requests
      // Note: This check uses paranoid: true by default, so it only counts non-soft-deleted requests.
      const associatedActiveRequestsCount = await CertificateRequest.count({
        where: { certificateName: templateToDelete.name }, // Check by name, as per our revised CertificateRequest model
        transaction: t,
      });

      if (associatedActiveRequestsCount > 0) {
        await t.rollback();
        const error = new Error(
          `Cannot delete template. It is currently associated with ${associatedActiveRequestsCount} active certificate requests.`
        );
        error.statusCode = 400; // Bad Request
        throw error;
      }

      // Determine soft vs hard delete based on role
      if (userRole === "admin") {
        // Physically delete the associated PDF file first, if it exists
        if (templateToDelete.templateFilename) {
          associatedFilePath = path.join(
            TEMPLATE_UPLOAD_DIR,
            templateToDelete.templateFilename
          );
          try {
            await fs.access(associatedFilePath); // Checks if file exists and is accessible
            await fs.unlink(associatedFilePath); // Perform physical deletion
            console.log(
              `Service: Physically deleted template file: ${templateToDelete.templateFilename}`
            );
          } catch (fileError) {
            if (fileError.code === "ENOENT") {
              console.warn(
                `Service: Template file ${templateToDelete.templateFilename} not found on disk, but proceeding with DB deletion.`
              );
            } else {
              console.warn(
                `Service: Could not physically delete template file ${templateToDelete.templateFilename}:`,
                fileError.message
              );
            }
          }
        }
        await templateToDelete.destroy({ force: true, transaction: t }); // Hard delete
        await t.commit();
        return {
          message: "Certificate template deleted successfully (hard delete).",
        };
      } else if (userRole === "user") {
        // User performs a soft delete
        await templateToDelete.destroy({ transaction: t }); // Soft delete
        await t.commit();
        return {
          message: "Certificate template deleted successfully (soft delete).",
        };
      } else {
        // This case should ideally be caught by the initial role check, but as a safeguard.
        await t.rollback();
        const error = new Error(
          "Forbidden: You do not have permission to delete certificate templates."
        );
        error.statusCode = 403;
        throw error;
      }
    } catch (error) {
      await t.rollback(); // Ensure transaction is rolled back on any error
      console.error("Service Error deleting certificate template:", error);
      if (error.statusCode) throw error; // Re-throw specific errors
      throw new Error("Failed to delete certificate template.");
    }
  }
}

module.exports = new CertificateTemplateService();
