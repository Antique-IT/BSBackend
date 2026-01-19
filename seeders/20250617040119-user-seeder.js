/** @format */

"use strict";

// bsapi/seeders/YYYYMMDDHHMMSS-user-seeder.js
const bcrypt = require("bcryptjs"); // For hashing passwords

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Hash passwords for the sample users
    const hashedPasswordAdmin = await bcrypt.hash("adminpassword123", 10);
    const hashedPasswordUser = await bcrypt.hash("userpassword123", 10);

    // Get current timestamps for createdAt and updatedAt
    const now = new Date();

    // Insert sample user data
    await queryInterface.bulkInsert(
      "users",
      [
        {
          username: "adminuser",
          password: hashedPasswordAdmin,
          role: "admin",
          email: "admin@example.com",
          is_active: true, // Admin account should be active
          created_at: now,
          updated_at: now,
          deleted_at: null, // Ensure it's not soft-deleted initially
        },
        {
          username: "standarduser",
          password: hashedPasswordUser,
          role: "user",
          email: "user@example.com",
          is_active: true, // Standard user account should be active
          created_at: now,
          updated_at: now,
          deleted_at: null, // Ensure it's not soft-deleted initially
        },
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    // Delete the sample user data by their email addresses
    await queryInterface.bulkDelete(
      "users",
      {
        email: ["admin@example.com", "user@example.com"],
      },
      {}
    );
  },
};
