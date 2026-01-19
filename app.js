/** @format */

// bsapi/app.js
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const db = require("./database"); // Our Sequelize database instance

// NEW: Import individual route files directly for explicit registration
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const certificateRequestRoutes = require("./routes/certificateRequestRoutes");
const certificateTemplateRoutes = require("./routes/certificateTemplateRoutes");
const residentRoutes = require("./routes/residentRoutes");
const fileRoutes = require("./routes/fileRoutes");

const app = express();

// Middleware
app.use(express.json()); // Parses JSON bodies of incoming requests
app.use(express.urlencoded({ extended: true })); // Parses URL-encoded bodies
app.use(cookieParser()); // Parses cookies from incoming requests

// CORS configuration - IMPORTANT for frontend communication
// UPDATED: Read origins from environment variable
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",")
  : ["https://localhost:3000", "http://localhost:3000"];
app.use(
  cors({
    origin: allowedOrigins, // Use the dynamically set allowed origins
    credentials: true, // Allow cookies to be sent with requests
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"], // Allowed HTTP methods
    allowedHeaders: ["Content-Type", "Authorization"], // Allowed request headers
  })
);

// Database Connection Test
db.sequelize
  .authenticate()
  .then(() => {
    console.log("BSAPI Database connection has been established successfully.");
    // Optional: If you want to automatically sync models (NOT RECOMMENDED for production)
    // return db.sequelize.sync({ alter: true }); // Use { alter: true } in dev to update tables without dropping data
  })
  .then(() => {
    console.log(
      "BSAPI Database synchronized (if sync was enabled, otherwise migrations are used)."
    );
  })
  .catch((err) => {
    console.error(
      "ERROR: Unable to connect to the BSAPI database or synchronize:",
      err
    );
    process.exit(1); // Exit process if DB connection fails
  });

// Basic route for the root URL
app.get("/", (req, res) => {
  res.send("Welcome to the BSAPI (Barangay System API)!");
});

// --- Register individual API routes ---
// No rate limit applied here; it will be applied directly in the specific route file.
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/certificate-requests", certificateRequestRoutes); // The entire router is mounted here
app.use("/api/certificate-templates", certificateTemplateRoutes);
app.use("/api/residents", residentRoutes);
app.use("/api/files", fileRoutes);

// IMPORTANT: Ensure you are NOT serving the 'uploads' directory statically.
// All access to uploaded files (like valid IDs or templates) must go through
// your secure controllers (e.g., FileController).
// DO NOT ADD: app.use('/uploads', express.static('uploads'));

// Global Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack); // Log the full error stack for debugging
  const statusCode = err.statusCode || 500; // Use custom status code if provided
  const message = err.message || "An unexpected error occurred on the server.";
  res.status(statusCode).json({
    message: message,
    // Provide more error details in development environments for debugging
    error: process.env.NODE_ENV === "development" ? err : {},
  });
});

module.exports = app;
