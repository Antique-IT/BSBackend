/** @format */

"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // --- Alter 'applicants' table ---
    // 1. Remove unique constraint from 'email' (if it exists)
    // You might need to adjust the constraint name based on your DB.
    // A common name for Sequelize-generated unique constraint is 'tableName_columnName_key'.
    try {
      await queryInterface.removeConstraint(
        "applicants",
        "applicants_email_key",
        { type: "unique" }
      );
      console.log(
        'Removed unique constraint "applicants_email_key" from applicants.email'
      );
    } catch (error) {
      if (
        error.name === "SequelizeUniqueConstraintError" ||
        error.message.includes(
          'constraint "applicants_email_key" does not exist'
        )
      ) {
        console.warn(
          'Unique constraint "applicants_email_key" on applicants.email not found or already removed, continuing.'
        );
      } else {
        console.error(
          "Error removing unique constraint from applicants.email (manual check might be needed):",
          error
        );
        // It's crucial to ensure this constraint is gone before proceeding with making it nullable.
        // If this consistently fails, you might need to drop it manually in your DB client.
        // Or, adapt the constraint name based on your specific database's auto-generated name.
      }
    }

    // 2. Make 'email' nullable in 'applicants' table
    await queryInterface.changeColumn("applicants", "email", {
      type: Sequelize.STRING,
      allowNull: true,
    });
    console.log("Made applicants.email nullable.");

    // --- Alter 'certificate_requests' table ---
    // 1. Change ENUM for 'status' column
    // This is a more complex operation for ENUMs. You might need to:
    // a) Create a new temporary ENUM type.
    // b) Cast the column to the new type.
    // c) Drop the old type.
    // d) Rename the new type to the old type's name (if using PostgreSQL).
    // For MySQL, ALTER COLUMN TYPE is often sufficient if values are superset.
    // For simplicity and common compatibility, we'll try direct `changeColumn`.
    // If this fails (e.g., in PostgreSQL with existing values), more complex steps might be needed.
    await queryInterface.changeColumn("certificate_requests", "status", {
      type: Sequelize.ENUM(
        "Pending",
        "Processing",
        "Approved",
        "Rejected",
        "Cancelled",
        "For Pickup",
        "Completed"
      ),
      defaultValue: "Pending",
      allowNull: false,
    });
    console.log("Updated ENUM values for certificate_requests.status.");
  },

  async down(queryInterface, Sequelize) {
    // --- Revert 'applicants' table ---
    // 1. Make 'email' not nullable again (if applicable)
    await queryInterface.changeColumn("applicants", "email", {
      type: Sequelize.STRING,
      allowNull: false,
    });
    console.log("Made applicants.email not nullable.");

    // 2. Re-add unique constraint to 'email' (if it was originally there)
    await queryInterface.addConstraint("applicants", {
      fields: ["email"],
      type: "unique",
      name: "applicants_email_key", // Use the same name as in 'up'
    });
    console.log(
      'Re-added unique constraint "applicants_email_key" to applicants.email'
    );

    // --- Revert 'certificate_requests' table ---
    // 1. Revert ENUM for 'status' column
    await queryInterface.changeColumn("certificate_requests", "status", {
      type: Sequelize.ENUM(
        "Pending",
        "Processing",
        "Approved",
        "Rejected",
        "Cancelled"
      ), // Revert to old ENUM
      defaultValue: "Pending",
      allowNull: false,
    });
    console.log("Reverted ENUM values for certificate_requests.status.");
  },
};
