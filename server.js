/** @format */

// bsapi/server.js
require("dotenv").config();
const https = require("https");
const http = require("http");
const app = require("./app"); // Your Express app
const config = require("./config"); // General configurations
const ssl = require("./config/ssl"); // SSL/TLS certificates

const HTTPS_PORT = config.HTTPS_PORT;
const HTTP_PORT = config.PORT;

// Create HTTPS server
// It's crucial that your key.pem and cert.pem files are correctly placed in the root directory
// where server.js is run, or that config/ssl.js has the correct paths.
const httpsServer = https.createServer(ssl, app);

httpsServer.listen(HTTPS_PORT, () => {
  console.log(`BSAPI HTTPS Server running on https://localhost:${HTTPS_PORT}`);
  console.log(
    `(For development with self-signed certificates, you'll need to accept browser warnings.)`
  );
});

// Create HTTP server to redirect to HTTPS (good practice for production)
const httpServer = http.createServer((req, res) => {
  res.writeHead(301, {
    Location: `https://${req.headers.host.split(":")[0]}:${HTTPS_PORT}${
      req.url
    }`,
  });
  res.end();
});

httpServer.listen(HTTP_PORT, () => {
  console.log(
    `BSAPI HTTP Server (redirecting to HTTPS) running on http://localhost:${HTTP_PORT}`
  );
});

// Handle graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM signal received: Closing HTTP and HTTPS servers...");
  httpServer.close(() => {
    httpsServer.close(() => {
      console.log("BSAPI HTTP and HTTPS servers gracefully closed.");
      process.exit(0);
    });
  });
});
