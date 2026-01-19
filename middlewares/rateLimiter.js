/** @format */

// bsapi/middlewares/rateLimiter.js
const rateLimit = require("express-rate-limit");

// Define a rate limiter for public-facing API endpoints,
// specifically for submissions that might be prone to spam.
const certificateRequestLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs (15 minutes)
  message:
    "Too many certificate request submissions from this IP, please try again after 15 minutes.",
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// You can define and export other rate limiters here if needed for different routes.
/*
const generalApiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 100, // 100 requests per hour per IP
  message: "Too many requests, please try again after an hour.",
  standardHeaders: true,
  legacyHeaders: false,
});
*/

module.exports = {
  certificateRequestLimiter,
  // Export other limiters if defined
  // generalApiLimiter,
};
