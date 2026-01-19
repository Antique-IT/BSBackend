/** @format */

// bsapi/models/certificatetemplate.js
"use strict";
const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class CertificateTemplate extends Model {
    static associate(models) {
      // No associations defined for CertificateTemplate
    }
  }
  CertificateTemplate.init(
    {
      name: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      templateFilename: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      templateFilePath: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      deletedAt: {
        // Confirmed: For soft deletion
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "CertificateTemplate",
      tableName: "certificate_templates",
      timestamps: true,
      underscored: true,
      paranoid: true, // Confirmed: Enables soft delete
    }
  );
  return CertificateTemplate;
};
