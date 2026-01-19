/** @format */

"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Remove the unique constraint from the 'email' column in the 'applicants' table
    // The name of the constraint is 'email' as identified by 'SHOW CREATE TABLE applicants;'
    try {
      await queryInterface.removeConstraint("applicants", "email");
      console.log("Removed unique constraint on email from applicants table.");
    } catch (error) {
      console.warn(
        'Could not remove unique constraint "email" from applicants table. It might not exist or already be removed.',
        error.message
      );
      // This catch is here to prevent crashes if the constraint somehow doesn't exist (e.g., if migration ran partially before).
    }
  },

  async down(queryInterface, Sequelize) {
    // In case of rollback, re-add the unique constraint to the 'email' column
    // (This might be desired for rollback if 'email' was intended to be unique for residents)
    // Note: If you truly never want 'email' to be unique for 'applicants' (as a ticket),
    // you might consider leaving this 'down' method empty or just logging.
    try {
      await queryInterface.addConstraint("applicants", {
        fields: ["email"],
        type: "unique",
        name: "email", // Re-add with the same name if needed
      });
      console.log(
        "Re-added unique constraint on email to applicants table during rollback."
      );
    } catch (error) {
      console.warn(
        'Could not re-add unique constraint "email" to applicants table during rollback. It might already exist.',
        error.message
      );
    }
  },
};
