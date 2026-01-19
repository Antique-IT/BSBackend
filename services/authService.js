/** @format */

// bsapi/services/authService.js
const jwt = require("jsonwebtoken");
const config = require("../config"); // Your configuration module
const db = require("../database"); // Import database models

const User = db.User; // Get the User model from Sequelize

class AuthService {
  /**
   * Authenticates a user by username and password.
   * Checks if the account exists, is not soft-deleted, and is active (not suspended).
   * @param {string} username - The user's username.
   * @param {string} password - The user's plain text password.
   * @returns {object|null} The user object (id, username, role, email) if authenticated and active, otherwise null.
   */
  async authenticateUser(username, password) {
    try {
      // Find the user by username. Use paranoid: false to also retrieve soft-deleted users
      // so we can explicitly check their 'deletedAt' status.
      const user = await User.findOne({ where: { username }, paranoid: false });

      if (!user) {
        console.log("AuthService: User not found for username:", username);
        return null; // User not found at all
      }

      // Check if the account is soft-deleted (preliminary for hard delete)
      if (user.deletedAt) {
        console.log(`AuthService: User ${username} is soft-deleted.`);
        return null; // Account is logically deleted, cannot log in
      }

      // Check if the account is active (for suspension)
      if (!user.is_active) {
        console.log(
          `AuthService: User ${username} account is inactive/suspended.`
        );
        return null; // Account is suspended, cannot log in
      }

      // Assuming user.isValidPassword is a method defined on your User model (e.g., using bcrypt.compare)
      const isMatch = await user.isValidPassword(password);
      if (isMatch) {
        // Return necessary user data, including email for token payload
        return {
          id: user.id,
          username: user.username,
          role: user.role,
          email: user.email,
        };
      }

      console.log("AuthService: Invalid password for username:", username);
      return null; // Invalid password
    } catch (error) {
      console.error("AuthService Error authenticating user:", error);
      // Re-throw a generic error to avoid exposing sensitive details
      throw new Error("Authentication failed due to a server error.");
    }
  }

  /**
   * Generates an access token for the given user payload.
   * Includes id, username, role, and email in the token.
   * @param {object} userPayload - The payload for the token (e.g., { id, username, role, email }).
   * @returns {string} The generated JWT access token.
   */
  generateAccessToken(userPayload) {
    // Ensure email is passed in the userPayload to be included in the token
    const tokenPayload = {
      id: userPayload.id,
      username: userPayload.username,
      role: userPayload.role,
      email: userPayload.email, // Crucial for FileController authorization
    };
    return jwt.sign(tokenPayload, config.JWT_SECRET, {
      expiresIn: config.JWT_ACCESS_TOKEN_EXPIRATION,
    });
  }

  /**
   * Generates a refresh token for the given user payload.
   * Refresh tokens typically contain minimal info, often just user ID.
   * @param {object} userPayload - The payload for the token (e.g., { id }).
   * @returns {string} The generated JWT refresh token.
   */
  generateRefreshToken(userPayload) {
    return jwt.sign({ id: userPayload.id }, config.JWT_SECRET, {
      expiresIn: config.JWT_REFRESH_TOKEN_EXPIRATION,
    });
  }

  /**
   * Verifies an access token.
   * @param {string} token - The access token string.
   * @returns {object} The decoded token payload.
   * @throws {Error} If the token is invalid or expired.
   */
  verifyAccessToken(token) {
    try {
      return jwt.verify(token, config.JWT_SECRET);
    } catch (error) {
      throw new Error(
        error.name === "TokenExpiredError"
          ? "Access token expired"
          : "Invalid access token"
      );
    }
  }

  /**
   * Verifies a refresh token.
   * @param {string} token - The refresh token string.
   * @returns {object} The decoded token payload.
   * @throws {Error} If the token is invalid or expired.
   */
  verifyRefreshToken(token) {
    try {
      return jwt.verify(token, config.JWT_SECRET);
    } catch (error) {
      throw new Error(
        error.name === "TokenExpiredError"
          ? "Refresh token expired"
          : "Invalid refresh token"
      );
    }
  }

  // If you also have a hashPassword method here, keep it.
  // async hashPassword(password) {
  //   const bcrypt = require('bcryptjs'); // Only require bcrypt if this method is here
  //   return bcrypt.hash(password, 10);
  // }
}

module.exports = new AuthService();
