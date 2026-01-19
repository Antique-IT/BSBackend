/** @format */

// bsapi/config/ssl.js
const fs = require("fs");
const path = require("path");

const certPath = path.resolve(__dirname, "../cert.pem");
const keyPath = path.resolve(__dirname, "../key.pem");

if (!fs.existsSync(certPath) || !fs.existsSync(keyPath)) {
  console.warn(
    "WARNING: SSL/TLS certificates (cert.pem, key.pem) not found in project root."
  );
  console.warn(
    "Please ensure you generated them in Step 3 or provide valid ones for production."
  );
  console.warn("HTTPS server might not start without these files.");
}

module.exports = {
  key: fs.readFileSync(keyPath),
  cert: fs.readFileSync(certPath),
};
