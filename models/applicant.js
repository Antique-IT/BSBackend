/** @format */

// bsapi/models/applicant.js
"use strict";
const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Applicant extends Model {
    static associate(models) {
      // An Applicant can have many CertificateRequests
      // The conceptual understanding is that one Applicant *record* is for one CertificateRequest "ticket".
      // So, while technically 'hasMany' is correct for the ORM, in practice, each request creates a new applicant record.
      Applicant.hasMany(models.CertificateRequest, {
        foreignKey: "applicantId", // This will be 'applicant_id' in the DB
        as: "certificateRequests",
      });
      // NO association with Resident here (as per our confirmed schema)
    }
  }
  Applicant.init(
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
      suffix: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      dateOfBirth: {
        type: DataTypes.DATEONLY, // Store as YYYY-MM-DD
        allowNull: false,
      },
      placeOfBirth: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      gender: {
        type: DataTypes.ENUM("Male", "Female", "Other"),
        allowNull: false,
      },
      nationality: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      civilStatus: {
        type: DataTypes.ENUM("Single", "Married", "Widowed", "Divorced"),
        allowNull: false,
      },
      houseNumber: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      streetName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      barangay: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      cityMunicipality: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      province: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      postalCode: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      contactNumber: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        // REMOVED: unique: true
        validate: {
          isEmail: true,
        },
      },
      // REMOVED: deletedAt field
    },
    {
      sequelize,
      modelName: "Applicant",
      tableName: "applicants", // Ensure table name matches your DB
      timestamps: true, // createdAt, updatedAt are still useful
      underscored: true, // Maps camelCase to snake_case (first_name, date_of_birth, etc.)
      // REMOVED: paranoid: true
    }
  );
  return Applicant;
};
