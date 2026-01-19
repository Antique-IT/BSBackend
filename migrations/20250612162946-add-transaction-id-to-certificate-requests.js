/** @format */

// bsapi/migrations/<timestamp>-add-transaction-id-to-certificate-requests.js
"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add the new column 'transaction_id' to the 'certificate_requests' table
    await queryInterface.addColumn("certificate_requests", "transaction_id", {
      type: Sequelize.STRING,
      allowNull: false, // Changed to false as it's required for every request
      unique: true, // Ensures each transaction ID is unique
    });
  },

  async down(queryInterface, Sequelize) {
    // Remove the 'transaction_id' column if rolling back
    await queryInterface.removeColumn("certificate_requests", "transaction_id");
  },
};
