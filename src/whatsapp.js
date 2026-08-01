const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");

class WhatsAppClient {
  constructor() {
    this.client = null;
    this.isReady = false;
    this.qrGenerated = false;
  }

  initialize() {
    console.log("Initializing WhatsApp client...");

    this.client = new Client({
      authStrategy: new LocalAuth({
        dataPath: process.env.SESSION_PATH || "./.wwebjs_auth",
      }),
      puppeteer: {
        headless: true,
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
          "--disable-accelerated-2d-canvas",
          "--no-first-run",
          "--no-zygote",
          "--disable-gpu",
        ],
      },
    });

    this.setupEventHandlers();
    this.client.initialize();
  }

  setupEventHandlers() {
    // QR Code generation
    this.client.on("qr", (qr) => {
      this.qrGenerated = true;
      console.log("\n=================================");
      console.log("QR CODE RECEIVED");
      console.log("Scan this QR code with WhatsApp:");
      console.log("=================================\n");
      qrcode.generate(qr, { small: true });
      console.log("\n=================================");
    });

    // Authentication success
    this.client.on("authenticated", () => {
      console.log("✓ Authentication successful!");
      this.qrGenerated = false;
    });

    // Authentication failure
    this.client.on("auth_failure", (msg) => {
      console.error("✗ Authentication failure:", msg);
      this.isReady = false;
    });

    // Client ready
    this.client.on("ready", () => {
      console.log("✓ WhatsApp client is ready!");
      this.isReady = true;
      this.qrGenerated = false;
    });

    // Disconnected
    this.client.on("disconnected", (reason) => {
      console.log("✗ Client disconnected:", reason);
      this.isReady = false;

      // Auto-reconnect after 5 seconds
      console.log("Attempting to reconnect in 5 seconds...");
      setTimeout(() => {
        this.initialize();
      }, 5000);
    });

    // Loading screen
    this.client.on("loading_screen", (percent, message) => {
      console.log("Loading...", percent, message);
    });
  }

  async sendMessage(phone, message) {
    if (!this.isReady) {
      throw new Error(
        "WhatsApp client is not ready. Please wait or scan QR code.",
      );
    }

    try {
      // Format phone number to WhatsApp format
      const formattedNumber = this.formatPhoneNumber(phone);

      // Validate if number exists on WhatsApp
      const numberId = await this.client.getNumberId(formattedNumber);

      if (!numberId) {
        throw new Error("Phone number is not registered on WhatsApp");
      }

      // Send message
      // Note: on current WhatsApp Web builds the library often fails to read
      // the sent message back out of its store and resolves undefined, even
      // though the message was delivered. Treat that as success without an id.
      const sentMsg = await this.client.sendMessage(
        numberId._serialized,
        message,
      );

      if (!sentMsg) {
        console.warn(
          `Message to ${formattedNumber} sent, but no message model returned`,
        );
      }

      return {
        success: true,
        messageId: sentMsg?.id?._serialized || null,
        timestamp: sentMsg?.timestamp || Math.floor(Date.now() / 1000),
        to: formattedNumber,
      };
    } catch (error) {
      console.error("Error sending message:", error);
      throw error;
    }
  }

  formatPhoneNumber(phone) {
    // Remove all non-numeric characters
    let cleaned = phone.replace(/\D/g, "");

    // If number doesn't include country code format, assume it needs one
    // This is a basic implementation - adjust based on your needs
    if (!cleaned.includes("@c.us")) {
      cleaned = cleaned + "@c.us";
    }

    return cleaned;
  }

  getStatus() {
    return {
      isReady: this.isReady,
      qrGenerated: this.qrGenerated,
      clientState: this.client ? this.client.info : null,
    };
  }

  async destroy() {
    if (this.client) {
      await this.client.destroy();
      this.isReady = false;
    }
  }
}

module.exports = new WhatsAppClient();
