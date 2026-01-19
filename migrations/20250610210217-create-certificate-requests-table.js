/** @format */

"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("certificate_requests", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      applicant_id: {
        // Snake_case in DB
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "applicants", // Table name
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      certificate_template_id: {
        // Snake_case in DB
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "certificate_templates", // Table name
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT", // Prevent deleting template if requests exist
      },
      purpose: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      valid_id_filename: {
        // Snake_case in DB
        type: Sequelize.STRING,
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM(
          "Pending",
          "Processing",
          "Approved",
          "Rejected",
          "Cancelled"
        ),
        defaultValue: "Pending",
        allowNull: false,
      },
      processed_by_user_id: {
        // Snake_case in DB
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: "users", // Table name
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL", // If processing user is deleted, set to null
      },
      processed_at: {
        // Snake_case in DB
        type: Sequelize.DATE,
        allowNull: true,
      },
      created_at: {
        // Snake_case in DB
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updated_at: {
        // Snake_case in DB
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("certificate_requests");
  },
};
