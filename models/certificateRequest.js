/** @format */

// bsapi/models/certificaterequest.js
"use strict";
const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class CertificateRequest extends Model {
    static associate(models) {
      CertificateRequest.belongsTo(models.Applicant, {
        foreignKey: "applicantId",
        as: "applicant",
      });
      CertificateRequest.belongsTo(models.User, {
        foreignKey: "processedByUserId",
        as: "processedByUser",
      });
      // IMPORTANT: No direct association to CertificateTemplate by ID here,
      // as the request now stores the *name* of the certificate, not a foreign key ID.
    }
  }
  CertificateRequest.init(
    {
      applicantId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      certificateName: {
        // This field exists in your model, and will be added to the DB
        type: DataTypes.STRING,
        allowNull: false,
      },
      // `certificateTemplateId` is NOT in the model, as per your desired structure.
      purpose: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      validIdFilename: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM(
          "Pending",
          "Processing",
          "Approved",
          "Rejected",
          "Cancelled",
          "For Pickup",
          "Completed"
        ),
        defaultValue: "Pending",
        allowNull: false,
      },
      transactionId: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      processedByUserId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      processedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "CertificateRequest",
      tableName: "certificate_requests",
      timestamps: true,
      underscored: true,
      paranoid: true,
    }
  );
  return CertificateRequest;
};
