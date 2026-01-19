/** @format */

"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Step 1: Remove the existing 'certificate_template_id' column
    // We first check if the column exists to prevent errors on re-runs.
    const columns = await queryInterface.describeTable("certificate_requests");
    if (columns.certificate_template_id) {
      // Attempt to remove foreign key constraints that might be linked to this column.
      // The name might vary based on your database and how the FK was created.
      try {
        await queryInterface.removeConstraint(
          "certificate_requests",
          "certificate_requests_certificate_template_id_fkey"
        ); // Common PostgreSQL FK name
        console.log(
          'Removed FK constraint "certificate_requests_certificate_template_id_fkey".'
        );
      } catch (e) {
        console.warn(
          'Could not remove specific FK constraint (e.g., "certificate_requests_certificate_template_id_fkey"). It might not exist or the name is different. If this causes issues during migration, you may need to manually identify and drop the foreign key constraint on `certificate_requests.certificate_template_id` in your database.'
        );
        // For MySQL, you might need to find the actual FK name via your DB client
        // (e.g., `SHOW CREATE TABLE certificate_requests;`) and use that specific name.
        // Then potentially uncomment and use:
        // await queryInterface.removeConstraint('certificate_requests', 'your_actual_mysql_fk_name');
      }

      await queryInterface.removeColumn(
        "certificate_requests",
        "certificate_template_id"
      );
      console.log(
        "Removed certificate_template_id column from certificate_requests table."
      );
    } else {
      console.log(
        "certificate_template_id column not found in certificate_requests table, skipping removal."
      );
    }

    // Step 2: Add the new 'certificate_name' column
    // We check if the column does NOT exist before adding it.
    if (!columns.certificate_name) {
      await queryInterface.addColumn(
        "certificate_requests",
        "certificate_name",
        {
          type: Sequelize.STRING,
          allowNull: false, // As per your CertificateRequest model definition
          after: "applicant_id", // Optional: places the new column after 'applicant_id' for logical order
        }
      );
      console.log(
        "Added certificate_name column to certificate_requests table."
      );
    } else {
      console.log(
        "certificate_name column already exists in certificate_requests table, skipping addition."
      );
    }
  },

  async down(queryInterface, Sequelize) {
    // This 'down' method is for reverting the migration.
    // It's good practice, but you might not use it often.
    const columns = await queryInterface.describeTable("certificate_requests");

    if (columns.certificate_name) {
      await queryInterface.removeColumn(
        "certificate_requests",
        "certificate_name"
      );
      console.log(
        "Removed certificate_name column from certificate_requests table during rollback."
      );
    } else {
      console.log(
        "certificate_name column not found during rollback, skipping removal."
      );
    }

    if (!columns.certificate_template_id) {
      await queryInterface.addColumn(
        "certificate_requests",
        "certificate_template_id",
        {
          type: Sequelize.INTEGER,
          allowNull: false,
          // If you need to fully revert and recreate the FK, uncomment and configure:
          // references: {
          //   model: 'certificate_templates',
          //   key: 'id',
          // },
          // onUpdate: 'CASCADE',
          // onDelete: 'SET NULL',
          after: "applicant_id",
        }
      );
      console.log(
        "Added certificate_template_id column back to certificate_requests table during rollback."
      );
    } else {
      console.log(
        "certificate_template_id column already exists during rollback, skipping addition."
      );
    }
  },
};
