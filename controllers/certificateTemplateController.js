/** @format */

// bsapi/controllers/certificateTemplateController.js
const certificateTemplateService = require("../services/certificateTemplateService");
const fs = require("fs/promises"); // For asynchronous file system operations (e.g., deleting template files)
const path = require("path"); // For path manipulation

class CertificateTemplateController {
  /**
   * Creates a new certificate template, including handling the uploaded PDF file.
   * This method expects Multer to have processed the file and attached it to req.file.
   *
   * @param {object} req - The request object, containing template data in body and file in req.file.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function.
   */
  async createCertificateTemplate(req, res, next) {
    try {
      const templateFile = req.file; // The uploaded PDF file from Multer

      // Basic validation for essential template fields
      if (!req.body.name || req.body.name.trim() === "") {
        // If file was uploaded but name is missing, clean up
        if (templateFile) {
          const filePath = path.join(
            __dirname,
            "../uploads/templates",
            templateFile.filename
          ); // Adjust path as per your template upload destination
          try {
            await fs.unlink(filePath);
            console.log(
              `Backend: Cleaned up template file due to missing name: ${templateFile.filename}`
            );
          } catch (cleanupError) {
            console.error(
              `Backend: Error cleaning up template file ${templateFile.filename}:`,
              cleanupError
            );
          }
        }
        return res.status(400).json({ message: "Template name is required." });
      }

      // Prepare template data, including filename from Multer if a file was uploaded
      const templateData = {
        name: req.body.name,
        description: req.body.description || null,
        type: req.body.type || null, // Assuming 'type' field exists in your model, adjust if not
        isActive: req.body.isActive !== undefined ? req.body.isActive : true, // Default to true if not provided
        templateFilename: templateFile ? templateFile.filename : null, // Store Multer's filename
        templateFilePath: templateFile
          ? path.join("uploads", "templates", templateFile.filename)
          : null, // Optional: store relative path for later access
      };

      const newTemplate = await certificateTemplateService.createTemplate(
        templateData // Pass templateData
      );

      res.status(201).json({
        message: "Certificate template created successfully.",
        template: newTemplate,
      });
    } catch (error) {
      console.error("Error in createCertificateTemplate:", error);

      // If an error occurs after Multer, but before DB commit, and file was saved, try to clean up.
      if (req.file) {
        const filePath = path.join(
          __dirname,
          "../uploads/templates",
          req.file.filename
        );
        try {
          await fs.unlink(filePath);
          console.log(
            `Backend: Cleaned up template file due to creation error: ${req.file.filename}`
          );
        } catch (cleanupError) {
          console.error(
            `Backend: Error cleaning up template file ${req.file.filename}:`,
            cleanupError
          );
        }
      }

      res.status(error.statusCode || 500).json({
        message: error.message || "Failed to create certificate template.",
      });
      next(error); // Pass error to next middleware for centralized handling
    }
  }

  /**
   * Retrieves all certificate templates.
   *
   * @param {object} req - The request object, containing filter and pagination queries.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function.
   */
  async getAllCertificateTemplates(req, res, next) {
    try {
      const filters = {
        name: req.query.name,
        type: req.query.type,
        isActive: req.query.isActive // Keep string, service will convert to boolean if needed
          ? req.query.isActive.toLowerCase() === "true"
          : undefined,
      };
      const pagination = {
        limit: req.query.limit ? parseInt(req.query.limit) : undefined,
        offset: req.query.offset ? parseInt(req.query.offset) : undefined,
      };
      const templates = await certificateTemplateService.getAllTemplates(
        filters,
        pagination
      );
      res.status(200).json(templates);
    } catch (error) {
      console.error("Error in getAllCertificateTemplates:", error);
      res.status(error.statusCode || 500).json({
        message: error.message || "Failed to retrieve certificate templates.",
      });
      next(error);
    }
  }

  /**
   * Retrieves a single certificate template by ID.
   *
   * @param {object} req - The request object, containing template ID in params.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function.
   */
  async getCertificateTemplateById(req, res, next) {
    try {
      const template = await certificateTemplateService.getTemplateById(
        req.params.id
      );
      if (!template) {
        return res
          .status(404)
          .json({ message: "Certificate template not found." });
      }
      res.status(200).json(template);
    } catch (error) {
      console.error("Error in getCertificateTemplateById:", error);
      res.status(error.statusCode || 500).json({
        message: error.message || "Failed to retrieve certificate template.",
      });
      next(error);
    }
  }

  /**
   * Updates an existing certificate template.
   * This method supports updating template details and potentially replacing the associated file.
   *
   * @param {object} req - The request object, containing template ID in params and update data in body/req.file.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function.
   */
  async updateCertificateTemplate(req, res, next) {
    try {
      const templateFile = req.file; // New PDF file, if provided by Multer

      // Prepare update data. Assume body contains fields to update.
      const updateData = {
        name: req.body.name,
        description: req.body.description,
        type: req.body.type,
        isActive: req.body.isActive,
      };

      // If a new file was uploaded, update its filename in the data
      if (templateFile) {
        updateData.templateFilename = templateFile.filename;
        updateData.templateFilePath = path.join(
          "uploads",
          "templates",
          templateFile.filename
        );
      }

      const updatedTemplate = await certificateTemplateService.updateTemplate(
        req.params.id,
        updateData,
        templateFile // Pass templateFile to service for potential old file cleanup
      );
      res.status(200).json({
        message: "Certificate template updated successfully.",
        template: updatedTemplate,
      });
    } catch (error) {
      console.error("Error in updateCertificateTemplate:", error);
      // If an error occurs after Multer, and a new file was saved, try to clean it up.
      if (req.file) {
        const filePath = path.join(
          __dirname,
          "../uploads/templates",
          req.file.filename
        );
        try {
          await fs.unlink(filePath);
          console.log(
            `Backend: Cleaned up new template file due to update error: ${req.file.filename}`
          );
        } catch (cleanupError) {
          console.error(
            `Backend: Error cleaning up new template file ${req.file.filename}:`,
            cleanupError
          );
        }
      }
      res.status(error.statusCode || 500).json({
        message: error.message || "Failed to update certificate template.",
      });
      next(error);
    }
  }

  /**
   * Deletes a certificate template.
   * This action is typically restricted to administrators and performs a hard delete.
   *
   * @param {object} req - The request object, containing the template ID to delete in params.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function.
   */
  async deleteCertificateTemplate(req, res, next) {
    try {
      const templateId = req.params.id;
      const userRole = req.user.role; // Role of the authenticated user from auth middleware

      // Authorization check: Only administrators can delete templates
      if (userRole !== "admin") {
        return res
          .status(403)
          .json({
            message:
              "Forbidden: Only administrators can delete certificate templates.",
          });
      }

      // Service will handle the hard delete logic and potential file cleanup
      const result = await certificateTemplateService.deleteTemplate(
        templateId,
        userRole
      );

      if (!result) {
        // Service returns false if not found
        return res
          .status(404)
          .json({ message: "Certificate template not found." });
      }
      res
        .status(200)
        .json({
          message:
            result.message ||
            "Certificate template deleted successfully (hard delete).",
        });
    } catch (error) {
      console.error("Error in deleteCertificateTemplate:", error);
      res.status(error.statusCode || 500).json({
        message: error.message || "Failed to delete certificate template.",
      });
      next(error);
    }
  }
}

module.exports = new CertificateTemplateController();
