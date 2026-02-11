require("dotenv").config();
const express = require("express");
const rateLimit = require("express-rate-limit");
const whatsappClient = require("./whatsapp");
const routes = require("./routes");

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60000, // 1 minute
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 10,
  message: {
    success: false,
    error: "Too many requests, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api", limiter);

// Routes
app.use("/api", routes);

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    service: "WhatsApp Bot API",
    version: "1.0.0",
    endpoints: {
      health: "GET /api/health",
      status: "GET /api/status",
      sendMessage: "POST /api/send-message",
    },
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    success: false,
    error: "Internal server error",
    message: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Endpoint not found",
  });
});

// Initialize WhatsApp client
whatsappClient.initialize();

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   WhatsApp Bot API Server Started     ║
╚════════════════════════════════════════╝

Server running on: http://localhost:${PORT}
Environment: ${process.env.NODE_ENV || "development"}

Available endpoints:
  • GET  /api/health
  • GET  /api/status  
  • POST /api/send-message

⚠️  IMPORTANT: Scan QR code in terminal to authenticate
  `);
});

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("\nShutting down gracefully...");
  await whatsappClient.destroy();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("\nShutting down gracefully...");
  await whatsappClient.destroy();
  process.exit(0);
});
