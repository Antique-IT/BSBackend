/** @format */

// bsapi/controllers/authController.js
const authService = require("../services/authService");
const db = require("../database"); // For fetching user details directly

// Helper function to parse duration strings (e.g., '15m', '7d') into milliseconds
const parseJwtDurationToMs = (durationString) => {
  if (typeof durationString !== "string") return 0; // Return 0 if not a string
  const value = parseInt(durationString);
  if (isNaN(value)) return 0; // Return 0 if value is not a number

  if (durationString.endsWith("s")) {
    return value * 1000; // seconds to milliseconds
  } else if (durationString.endsWith("m")) {
    return value * 60 * 1000; // minutes to milliseconds
  } else if (durationString.endsWith("h")) {
    return value * 60 * 60 * 1000; // hours to milliseconds
  } else if (durationString.endsWith("d")) {
    return value * 24 * 60 * 60 * 1000; // days to milliseconds
  }
  // Default fallback: if no unit, assume seconds (or handle as an error if stricter)
  return value * 1000;
};

// Determine if cookies should be secure based on COOKIE_SECURE_ENABLED env variable
// Convert string 'true'/'false' to boolean
const isCookieSecure = process.env.COOKIE_SECURE_ENABLED === "true";

class AuthController {
  async login(req, res) {
    const { username, password } = req.body;
    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Username and password are required." });
    }
    try {
      const user = await authService.authenticateUser(username, password);
      if (!user) {
        return res.status(401).json({
          message: "Invalid username or password, or account is inactive.",
        });
      }

      const userPayloadForToken = {
        id: user.id,
        username: user.username,
        role: user.role,
        email: user.email,
      };

      const accessToken = authService.generateAccessToken(userPayloadForToken);
      const refreshToken =
        authService.generateRefreshToken(userPayloadForToken);

      const accessTokenMaxAge = parseJwtDurationToMs(
        process.env.JWT_ACCESS_TOKEN_EXPIRATION || "15m"
      );
      const refreshTokenMaxAge = parseJwtDurationToMs(
        process.env.JWT_REFRESH_TOKEN_EXPIRATION || "7d"
      );

      res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: isCookieSecure, // Use the new boolean flag
        sameSite: "None",
        maxAge: accessTokenMaxAge,
      });
      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: isCookieSecure, // Use the new boolean flag
        sameSite: "None",
        maxAge: refreshTokenMaxAge,
      });

      res.json({
        message: "Login successful!",
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
          email: user.email,
        },
      });
    } catch (error) {
      console.error("Login error:", error);
      res
        .status(500)
        .json({ message: "An internal server error occurred during login." });
    }
  }

  async refreshToken(req, res) {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      return res.status(401).json({ message: "No refresh token provided." });
    }
    try {
      const decoded = authService.verifyRefreshToken(refreshToken);
      const user = await db.User.findByPk(decoded.id, {
        attributes: ["id", "username", "role", "is_active", "email"],
      });
      if (!user || !user.is_active) {
        throw new Error("User not found or account is inactive.");
      }

      const userPayloadForToken = {
        id: user.id,
        username: user.username,
        role: user.role,
        email: user.email,
      };

      const newAccessToken =
        authService.generateAccessToken(userPayloadForToken);
      const newRefreshToken =
        authService.generateRefreshToken(userPayloadForToken);

      const accessTokenMaxAge = parseJwtDurationToMs(
        process.env.JWT_ACCESS_TOKEN_EXPIRATION || "15m"
      );
      const refreshTokenMaxAge = parseJwtDurationToMs(
        process.env.JWT_REFRESH_TOKEN_EXPIRATION || "7d"
      );

      res.cookie("accessToken", newAccessToken, {
        httpOnly: true,
        secure: isCookieSecure, // Use the new boolean flag
        sameSite: "None",
        maxAge: accessTokenMaxAge,
      });
      res.cookie("refreshToken", newRefreshToken, {
        httpOnly: true,
        secure: isCookieSecure, // Use the new boolean flag
        sameSite: "None",
        maxAge: refreshTokenMaxAge,
      });

      res.json({ message: "Access token refreshed." });
    } catch (error) {
      res.clearCookie("accessToken", {
        httpOnly: true,
        secure: isCookieSecure,
        sameSite: "None", // Use the new boolean flag
      });
      res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: isCookieSecure,
        sameSite: "None", // Use the new boolean flag
      });
      console.error("Refresh token error:", error.message);
      return res
        .status(403)
        .json({
          message:
            error.message || "Invalid refresh token. Please log in again.",
        });
    }
  }

  logout(req, res) {
    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: isCookieSecure,
      sameSite: "None", // Use the new boolean flag
    });
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: isCookieSecure,
      sameSite: "None", // Use the new boolean flag
    });
    res.status(200).json({ message: "Logged out successfully." });
  }

  protect(req, res, next) {
    const accessToken = req.cookies.accessToken;
    if (!accessToken) {
      return res
        .status(401)
        .json({ message: "No access token, authorization denied." });
    }
    try {
      req.user = authService.verifyAccessToken(accessToken);
      next();
    } catch (error) {
      console.error("Access token validation error:", error.message);
      res
        .status(401)
        .json({ message: error.message || "Access token is not valid." });
    }
  }

  authorizeRoles(...roles) {
    return (req, res, next) => {
      if (!req.user || !req.user.role) {
        return res.status(403).json({ message: "Forbidden: No role found." });
      }
      if (!roles.includes(req.user.role)) {
        return res
          .status(403)
          .json({ message: `Forbidden: Role '${req.user.role}' not allowed.` });
      }
      next();
    };
  }

  async getMe(req, res) {
    try {
      const user = await db.User.findByPk(req.user.id, {
        attributes: [
          "id",
          "username",
          "role",
          "is_active",
          "email",
          "createdAt",
          "updatedAt",
        ],
      });
      if (!user) {
        return res.status(404).json({ message: "User not found." });
      }
      res.json({ message: "User profile fetched successfully!", user: user });
    } catch (error) {
      console.error("Error fetching user profile:", error);
      res.status(500).json({ message: "Failed to fetch user profile." });
    }
  }
}

module.exports = new AuthController();
