/** @format */

// bsapi/database/index.js
"use strict";

const fs = require("fs");
const path = require("path");
const Sequelize = require("sequelize");
const process = require("process");
const basename = path.basename(__filename);
const env = process.env.NODE_ENV || "development";
// Load config from our custom config/database.js, which is one level up
const config = require(__dirname + "/../config/database.js")[env];
const db = {};

let sequelize;
if (config.use_env_variable) {
  sequelize = new Sequelize(process.env[config.use_env_variable], config);
} else {
  sequelize = new Sequelize(
    config.database,
    config.username,
    config.password,
    config
  );
}

// --- IMPORTANT: Adjust path to models folder ---
// The models folder is now directly in the project root (bsapi/),
// so we navigate up one level from 'database/' then into 'models/'.
fs.readdirSync(__dirname + "/../models")
  .filter((file) => {
    return (
      file.indexOf(".") !== 0 &&
      file !== basename &&
      file.slice(-3) === ".js" &&
      file.indexOf(".test.js") === -1
    );
  })
  .forEach((file) => {
    // --- IMPORTANT: Adjust path for requiring models ---
    const model = require(path.join(__dirname + "/../models", file))(
      sequelize,
      Sequelize.DataTypes
    );
    db[model.name] = model;
  });

// This loop is the ONLY place where associations should be "activated"
// if they are defined within the static associate method of each model.
Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

// --- REMOVED ALL EXPLICIT ASSOCIATION BLOCKS FROM HERE ---
// They are now expected to be defined inside the `static associate(models)` method
// of each individual model file (e.g., applicant.js, certificaterequest.js, user.js, etc.).
// This prevents duplicate alias errors.

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
