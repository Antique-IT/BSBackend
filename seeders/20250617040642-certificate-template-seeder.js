/** @format */

"use strict";

// bsapi/seeders/YYYYMMDDHHMMSS-certificate-template-seeder.js

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();

    await queryInterface.bulkInsert(
      "certificate_templates",
      [
        {
          name: "Certificate of Residency",
          description:
            "Official document confirming an individual's residence in the barangay.",
          template_filename: "residency_template.pdf", // Placeholder filename for the template PDF
          template_file_path: "uploads/templates/residency_template.pdf", // Example path
          created_at: now,
          updated_at: now,
          deleted_at: null, // Ensure not soft-deleted initially
        },
        {
          name: "Barangay Clearance",
          description:
            "Document issued by the barangay certifying that a person has no derogatory record and is a resident of good moral character.",
          template_filename: "clearance_template.pdf", // Placeholder filename
          template_file_path: "uploads/templates/clearance_template.pdf",
          created_at: now,
          updated_at: now,
          deleted_at: null,
        },
        {
          name: "Certificate of Indigency",
          description:
            "Certifies that an individual or family is living below the poverty line, usually for legal aid, medical assistance, or educational benefits.",
          template_filename: "indigency_template.pdf", // Placeholder filename
          template_file_path: "uploads/templates/indigency_template.pdf",
          created_at: now,
          updated_at: now,
          deleted_at: null,
        },
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    // Delete the sample certificate template data by their names
    await queryInterface.bulkDelete(
      "certificate_templates",
      {
        name: [
          "Certificate of Residency",
          "Barangay Clearance",
          "Certificate of Indigency",
        ],
      },
      {}
    );
  },
};
