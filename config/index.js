/** @format */

// bsapi/config/index.js
require("dotenv").config();

module.exports = {
  PORT: process.env.PORT || 5000,
  HTTPS_PORT: process.env.HTTPS_PORT || 5001,
  JWT_SECRET: process.env.JWT_SECRET || "a_fallback_secret_if_env_is_missing",
  JWT_ACCESS_TOKEN_EXPIRATION: process.env.JWT_ACCESS_TOKEN_EXPIRATION || "15m",
  JWT_REFRESH_TOKEN_EXPIRATION:
    process.env.JWT_REFRESH_TOKEN_EXPIRATION || "7d",
};
