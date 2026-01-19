/** @format */

// bsapi/controllers/fileController.js
const path = require("path");
const fs = require("fs/promises"); // For asynchronous file system operations like fs.access
const db = require("../database"); // Import your database instance to access models
const CertificateRequest = db.CertificateRequest; // Access the CertificateRequest model
const Applicant = db.Applicant; // Access the Applicant model for email lookup

// Define the base directory for VALID ID uploads.
// UPDATED: Now points to 'uploads/ids'
const UPLOADS_IDS_DIR = path.join(__dirname, "../uploads/ids"); // <--- CHANGED THIS LINE

class FileController {
  /**
   * Securely serves a valid ID file from the uploads/ids directory.
   * This method performs strict authentication and authorization checks:
   * - Requires an authenticated user.
   * - Admins can download any valid ID.
   * - Standard users can only download valid IDs associated with their own applicant email.
   *
   * @param {object} req - The request object, containing the filename in params.
   * Expected: req.user (from auth middleware) with id, role, email.
   * @param {object} res - The response object.
   * @param {function} next - The next middleware function for error handling.
   */
  async downloadValidId(req, res, next) {
    const { filename } = req.params;
    const userRole = req.user.role; // Role of the authenticated user
    const userEmail = req.user.email; // Email of the authenticated user

    // Construct the full path to the file on the server using the new UPLOADS_IDS_DIR
    const filePath = path.join(UPLOADS_IDS_DIR, filename); // <--- CHANGED THIS LINE

    try {
      // 1. Find the certificate request associated with this filename.
      const certificateRequest = await CertificateRequest.findOne({
        where: { validIdFilename: filename },
        include: [{ model: Applicant, as: "applicant" }],
        paranoid: false, // Allows finding requests that are soft-deleted
      });

      // 2. Check if a request referencing this file exists
      if (!certificateRequest) {
        return res.status(404).json({
          message:
            "File not found or not associated with a valid certificate request.",
        });
      }

      // 3. Perform Role-Based Access Control (RBAC)
      if (userRole === "admin") {
        console.log(
          `Admin user ${req.user.username} (ID: ${req.user.id}) attempting to download file: ${filename}`
        );
      } else if (userRole === "user") {
        const applicantEmail = certificateRequest.applicant?.email; // Safely get applicant's email

        if (applicantEmail && userEmail && applicantEmail === userEmail) {
          console.log(
            `User ${req.user.username} (ID: ${req.user.id}) downloading own file: ${filename}`
          );
        } else {
          console.warn(
            `Forbidden access attempt to file ${filename} by user ${req.user.username} (ID: ${req.user.id}, Role: ${userRole}).`
          );
          return res.status(403).json({
            message:
              "Forbidden: You do not have permission to access this file.",
          });
        }
      } else {
        console.warn(
          `Unauthorized role attempting to access file ${filename} by user ${req.user.username} (ID: ${req.user.id}, Role: ${userRole}).`
        );
        return res
          .status(403)
          .json({ message: "Forbidden: Insufficient permissions." });
      }

      // 4. Verify physical file existence on disk
      await fs.access(filePath); // This will throw an error if the file doesn't exist

      // 5. Serve the file to the client
      res.download(filePath, filename, (err) => {
        if (err) {
          console.error(`Error serving file ${filename}:`, err);
          if (!res.headersSent) {
            res.status(500).json({ message: "Could not download the file." });
          }
        }
      });
    } catch (error) {
      if (error.code === "ENOENT") {
        return res
          .status(404)
          .json({ message: "File not found on server disk." });
      }
      console.error("Error in downloadValidId controller:", error);
      res.status(error.statusCode || 500).json({
        message:
          error.message ||
          "An internal server error occurred while retrieving the file.",
      });
      next(error);
    }
  }
}

module.exports = new FileController();
