/** @format */

"use strict";

// bsapi/seeders/YYYYMMDDHHMMSS-applicant-certificate-request-seeder.js

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();

    // --- Fetch necessary foreign key IDs/Names ---
    // Fetch the admin user's ID
    const adminUser = await queryInterface.sequelize.query(
      `SELECT id FROM users WHERE username = 'adminuser' LIMIT 1;`,
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const adminUserId = adminUser.length > 0 ? adminUser[0].id : null;

    // No need to fetch template IDs, as CertificateRequest now stores 'certificate_name' directly.
    // However, we should still ensure the names we use here are valid existing template names.
    // Let's get the list of template names to use in seeding, for consistency.
    const templates = await queryInterface.sequelize.query(
      `SELECT name FROM certificate_templates;`,
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const availableTemplateNames = templates.map((t) => t.name);

    if (!adminUserId) {
      console.warn(
        "Admin user not found for seeding certificate requests. Some requests might not have a processor."
      );
    }
    if (availableTemplateNames.length === 0) {
      console.error(
        "No certificate templates found. Cannot seed certificate requests."
      );
      return; // Exit if no templates exist
    }

    // Helper to get a template name, defaulting if specific one not available
    const getTemplateName = (preferredName) => {
      if (availableTemplateNames.includes(preferredName)) {
        return preferredName;
      }
      return availableTemplateNames[0]; // Fallback to the first available template name
    };

    // --- Prepare Data for Insertion ---
    const applicantsAndRequests = [
      {
        // Applicant 1
        applicant: {
          first_name: "Anna",
          middle_name: "M",
          last_name: "Cruz",
          suffix: null,
          date_of_birth: "1992-03-10",
          place_of_birth: "Sibalom, Antique",
          gender: "Female",
          nationality: "Filipino",
          civil_status: "Single",
          house_number: "101",
          street_name: "Maple St",
          barangay: "Sido",
          city_municipality: "Sibalom",
          province: "Antique",
          postal_code: "5713",
          contact_number: "09171112222",
          email: "anna.cruz@example.com",
          created_at: now,
          updated_at: now,
        },
        // Request 1 for Applicant 1
        request: {
          transaction_id: "TXN-20250001",
          // CORRECTED: Use certificate_name (string) directly
          certificate_name: getTemplateName("Certificate of Residency"),
          purpose: "School requirement",
          valid_id_filename: "anna_cruz_id.jpg",
          status: "Approved",
          processed_by_user_id: adminUserId,
          processed_at: now,
          created_at: now,
          updated_at: now,
          deleted_at: null,
        },
      },
      {
        // Applicant 2
        applicant: {
          first_name: "Ben",
          middle_name: null,
          last_name: "Lim",
          suffix: "Jr.",
          date_of_birth: "1988-08-20",
          place_of_birth: "Iloilo City",
          gender: "Male",
          nationality: "Filipino",
          civil_status: "Married",
          house_number: "202",
          street_name: "Oak Ave",
          barangay: "Poblacion",
          city_municipality: "Sibalom",
          province: "Antique",
          postal_code: "5713",
          contact_number: "09223334444",
          email: "ben.lim@example.com",
          created_at: now,
          updated_at: now,
        },
        // Request 2 for Applicant 2
        request: {
          transaction_id: "TXN-20250002",
          // CORRECTED: Use certificate_name (string) directly
          certificate_name: getTemplateName("Barangay Clearance"),
          purpose: "Job application",
          valid_id_filename: "ben_lim_id.png",
          status: "Pending",
          processed_by_user_id: null,
          processed_at: null,
          created_at: now,
          updated_at: now,
          deleted_at: null,
        },
      },
      {
        // Applicant 3
        applicant: {
          first_name: "Clara",
          middle_name: "G",
          last_name: "Diaz",
          suffix: null,
          date_of_birth: "1995-12-05",
          place_of_birth: "Antique",
          gender: "Female",
          nationality: "Filipino",
          civil_status: "Single",
          house_number: "303",
          street_name: "Pine Ln",
          barangay: "Nogaling",
          city_municipality: "Sibalom",
          province: "Antique",
          postal_code: "5713",
          contact_number: "09105556666",
          email: "clara.diaz@example.com",
          created_at: now,
          updated_at: now,
        },
        // Request 3 for Applicant 3
        request: {
          transaction_id: "TXN-20250003",
          // CORRECTED: Use certificate_name (string) directly
          certificate_name: getTemplateName("Certificate of Indigency"),
          purpose: "Medical assistance",
          valid_id_filename: "clara_diaz_id.jpg",
          status: "For Pickup", // New status
          processed_by_user_id: adminUserId,
          processed_at: now,
          created_at: now,
          updated_at: now,
          deleted_at: null,
        },
      },
      {
        // Applicant 4 (another request from Anna Cruz, with different applicant "ticket" details)
        applicant: {
          first_name: "Anna",
          middle_name: "M",
          last_name: "Cruz",
          suffix: null,
          date_of_birth: "1992-03-10",
          place_of_birth: "Sibalom, Antique",
          gender: "Female",
          nationality: "Filipino",
          civil_status: "Single",
          house_number: "101",
          street_name: "Maple St",
          barangay: "Sido",
          city_municipality: "Sibalom",
          province: "Antique",
          postal_code: "5713",
          contact_number: "09171112222",
          email: "anna.cruz_2@example.com", // Different email for this ticket
          created_at: now,
          updated_at: now,
        },
        // Request 4 for Applicant 4 (soft-deleted by a user, but admin can hard delete)
        request: {
          transaction_id: "TXN-20250004",
          // CORRECTED: Use certificate_name (string) directly
          certificate_name: getTemplateName("Barangay Clearance"),
          purpose: "Travel document",
          valid_id_filename: "anna_cruz_id_2.jpg",
          status: "Cancelled",
          processed_by_user_id: adminUserId,
          processed_at: now,
          created_at: now,
          updated_at: now,
          deleted_at: now, // Example of a soft-deleted request
        },
      },
    ];

    for (const data of applicantsAndRequests) {
      // 1. Insert Applicant
      const insertedApplicantResult = await queryInterface.bulkInsert(
        "applicants",
        [data.applicant],
        { returning: true }
      );
      let applicantId;
      if (Array.isArray(insertedApplicantResult)) {
        applicantId =
          insertedApplicantResult[0]?.id || insertedApplicantResult[0];
      } else {
        applicantId = insertedApplicantResult;
      }

      if (!applicantId) {
        console.error(
          "Could not retrieve applicant ID after insertion:",
          insertedApplicantResult
        );
        throw new Error("Failed to get applicant ID during seeding.");
      }

      // 2. Insert Certificate Request linked to the new Applicant
      await queryInterface.bulkInsert(
        "certificate_requests",
        [
          {
            ...data.request,
            applicant_id: applicantId, // Link to the created applicant
          },
        ],
        {}
      );
    }
  },

  async down(queryInterface, Sequelize) {
    // Delete CertificateRequests first due to foreign key dependency on applicants
    await queryInterface.bulkDelete(
      "certificate_requests",
      {
        transaction_id: [
          "TXN-20250001",
          "TXN-20250002",
          "TXN-20250003",
          "TXN-20250004",
        ],
      },
      {}
    );

    // Then delete Applicants by email
    await queryInterface.bulkDelete(
      "applicants",
      {
        email: [
          "anna.cruz@example.com",
          "ben.lim@example.com",
          "clara.diaz@example.com",
          "anna.cruz_2@example.com",
        ],
      },
      {}
    );
  },
};
