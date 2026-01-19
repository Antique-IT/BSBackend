/** @format */

// bsapi/models/resident.js
"use strict";
const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Resident extends Model {
    static associate(models) {
      // NO associations with Applicant or CertificateRequest here.
      // This table stands alone for barangay resident listings.
    }
  }
  Resident.init(
    {
      firstName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      middleName: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      lastName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      dateOfBirth: {
        type: DataTypes.DATEONLY, // Store as YYYY-MM-DD
        allowNull: false,
      },
      placeOfBirth: {
        // <-- ADDED THIS FIELD to the model
        type: DataTypes.STRING,
        allowNull: false, // As per the database schema requiring a value
      },
      gender: {
        type: DataTypes.ENUM("Male", "Female", "Other"),
        allowNull: false,
      },
      houseNumber: { type: DataTypes.STRING, allowNull: false },
      streetName: { type: DataTypes.STRING, allowNull: false },
      barangay: { type: DataTypes.STRING, allowNull: false },
      cityMunicipality: { type: DataTypes.STRING, allowNull: false },
      province: { type: DataTypes.STRING, allowNull: false },
      postalCode: { type: DataTypes.STRING, allowNull: false },
      contactNumber: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: true, // Email is nullable for residents
        unique: true, // Email should still be unique for residents if provided
        validate: {
          isEmail: true,
        },
      },
      deletedAt: {
        // Confirmed: For soft deletion
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "Resident",
      tableName: "residents", // Ensure table name matches your DB
      timestamps: true, // createdAt, updatedAt are still useful
      underscored: true, // Maps camelCase to snake_case
      paranoid: true, // Confirmed: Enables soft delete
    }
  );
  return Resident;
};
