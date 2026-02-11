const express = require("express");
const whatsappClient = require("./whatsapp");

const router = express.Router();

// Health check endpoint
router.get("/health", (req, res) => {
  const status = whatsappClient.getStatus();
  res.json({
    status: "ok",
    whatsapp: status,
  });
});

// Send message endpoint
router.post("/send-message", async (req, res) => {
  try {
    const { phone, message } = req.body;

    // Validate input
    if (!phone || !message) {
      return res.status(400).json({
        success: false,
        error: "Phone number and message are required",
        example: {
          phone: "919999999999",
          message: "Hello from automation",
        },
      });
    }

    // Validate phone format
    if (typeof phone !== "string" || phone.length < 10) {
      return res.status(400).json({
        success: false,
        error:
          "Invalid phone number format. Use format: 919999999999 (country code + number)",
      });
    }

    // Validate message
    if (typeof message !== "string" || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: "Message cannot be empty",
      });
    }

    // Check if client is ready
    const status = whatsappClient.getStatus();
    if (!status.isReady) {
      return res.status(503).json({
        success: false,
        error: "WhatsApp client is not ready",
        qrRequired: status.qrGenerated,
        message: status.qrGenerated
          ? "Please scan the QR code in the terminal"
          : "Client is initializing, please wait...",
      });
    }

    // Send message
    const result = await whatsappClient.sendMessage(phone, message);

    res.json({
      success: true,
      data: result,
      message: "Message sent successfully",
    });
  } catch (error) {
    console.error("Error in send-message route:", error);

    res.status(500).json({
      success: false,
      error: error.message || "Failed to send message",
      details: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });
  }
});

// Get client status
router.get("/status", (req, res) => {
  const status = whatsappClient.getStatus();
  res.json({
    success: true,
    data: status,
  });
});

module.exports = router;
