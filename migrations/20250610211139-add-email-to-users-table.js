/** @format */

"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("users", "email", {
      type: Sequelize.STRING,
      allowNull: true, // As per your model definition
      unique: true, // As per your model definition
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("users", "email");
  },
};
