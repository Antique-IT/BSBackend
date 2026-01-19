/** @format */

"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("residents", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      first_name: {
        // Snake_case in DB
        type: Sequelize.STRING,
        allowNull: false,
      },
      middle_name: {
        // Snake_case in DB
        type: Sequelize.STRING,
        allowNull: true,
      },
      last_name: {
        // Snake_case in DB
        type: Sequelize.STRING,
        allowNull: false,
      },
      suffix: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      date_of_birth: {
        // Snake_case in DB
        type: Sequelize.DATEONLY,
        allowNull: false,
      },
      place_of_birth: {
        // Snake_case in DB
        type: Sequelize.STRING,
        allowNull: false,
      },
      gender: {
        type: Sequelize.ENUM("Male", "Female", "Other"),
        allowNull: false,
      },
      nationality: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      civil_status: {
        // Snake_case in DB
        type: Sequelize.ENUM("Single", "Married", "Widowed", "Divorced"),
        allowNull: false,
      },
      house_number: {
        // Snake_case in DB
        type: Sequelize.STRING,
        allowNull: false,
      },
      street_name: {
        // Snake_case in DB
        type: Sequelize.STRING,
        allowNull: false,
      },
      barangay: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      city_municipality: {
        // Snake_case in DB
        type: Sequelize.STRING,
        allowNull: false,
      },
      province: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      postal_code: {
        // Snake_case in DB
        type: Sequelize.STRING,
        allowNull: false,
      },
      contact_number: {
        // Snake_case in DB
        type: Sequelize.STRING,
        allowNull: false,
      },
      email: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      is_active: {
        // Snake_case in DB
        type: Sequelize.BOOLEAN,
        defaultValue: true,
        allowNull: false,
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
    await queryInterface.dropTable("residents");
  },
};
