# WhatsApp Bot - Unofficial WhatsApp Web Automation

A production-ready Node.js service for automating WhatsApp messages using whatsapp-web.js.

## ⚠️ IMPORTANT WARNINGS

### Risks of Unofficial WhatsApp Automation

1. **Account Ban Risk**: Using unofficial automation tools violates WhatsApp's Terms of Service and can result in:
   - Temporary account suspension
   - Permanent account ban
   - Phone number blacklisting

2. **No Official Support**: This uses reverse-engineered WhatsApp Web protocol, which can break at any time.

3. **Security Concerns**: Your WhatsApp session is stored locally. Ensure proper security measures.

4. **Rate Limiting**: Sending too many messages too quickly will trigger WhatsApp's spam detection.

### Official Alternative

For production business use, consider **WhatsApp Cloud API** (official):

- ✅ No ban risk
- ✅ Official support
- ✅ Better reliability
- ✅ Higher rate limits
- ✅ Business features
- 📍 https://developers.facebook.com/docs/whatsapp/cloud-api

**Use this unofficial bot only for**:

- Personal projects
- Testing/development
- Low-volume automation
- Non-critical applications

---

## 🚀 Features

- ✅ QR code authentication
- ✅ Session persistence (no repeated QR scans)
- ✅ REST API for sending messages
- ✅ Auto-reconnection handling
- ✅ Rate limiting
- ✅ Phone number validation
- ✅ Error handling
- ✅ Production-ready structure

---

## 📁 Project Structure

```
whatsapp-bot/
├── src/
│   ├── whatsapp.js    # WhatsApp client logic
│   ├── routes.js      # API routes
│   └── server.js      # Express server
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## 🛠️ Installation

### Prerequisites

- Node.js 16+ installed
- A phone with WhatsApp installed
- Chrome/Chromium (installed automatically by Puppeteer)

### Steps

1. **Clone or create the project**

```bash
mkdir whatsapp-bot
cd whatsapp-bot
```

2. **Install dependencies**

```bash
npm install
```

3. **Configure environment**

```bash
cp .env.example .env
```

Edit `.env` if needed (default values work fine):

```env
PORT=3000
NODE_ENV=development
SESSION_PATH=./.wwebjs_auth
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=10
```

---

## 🏃 Running the Service

### Start the server

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

### First-time Authentication

1. Start the server
2. A QR code will appear in the terminal
3. Open WhatsApp on your phone
4. Go to: **Settings → Linked Devices → Link a Device**
5. Scan the QR code from the terminal
6. Wait for "WhatsApp client is ready!" message

### Subsequent Runs

Session is saved locally, so you won't need to scan QR again unless:

- You delete `.wwebjs_auth` folder
- Session expires
- You logout from linked devices

---

## 📡 API Usage

### Base URL

```
http://localhost:3000
```

### Endpoints

#### 1. Health Check

```bash
GET /api/health
```

Response:

```json
{
  "status": "ok",
  "whatsapp": {
    "isReady": true,
    "qrGenerated": false
  }
}
```

#### 2. Get Status

```bash
GET /api/status
```

Response:

```json
{
  "success": true,
  "data": {
    "isReady": true,
    "qrGenerated": false,
    "clientState": { ... }
  }
}
```

#### 3. Send Message

```bash
POST /api/send-message
Content-Type: application/json

{
  "phone": "919999999999",
  "message": "Hello from automation"
}
```

**Phone Format**: Country code + number (no + or spaces)

- ✅ `919999999999` (India)
- ✅ `14155552671` (USA)
- ✅ `447700900123` (UK)
- ❌ `+91 9999999999`
- ❌ `9999999999` (missing country code)

Success Response:

```json
{
  "success": true,
  "data": {
    "messageId": "true_919999999999@c.us_...",
    "timestamp": 1234567890
  },
  "message": "Message sent successfully"
}
```

Error Response:

```json
{
  "success": false,
  "error": "Phone number is not registered on WhatsApp"
}
```

---

## 🧪 Testing with Postman

### 1. Import Collection

Create a new Postman collection with these requests:

**Request 1: Check Status**

```
GET http://localhost:3000/api/status
```

**Request 2: Send Message**

```
POST http://localhost:3000/api/send-message
Headers:
  Content-Type: application/json
Body (raw JSON):
{
  "phone": "919999999999",
  "message": "Test message from Postman"
}
```

### 2. Test Flow

1. Start the server: `npm start`
2. Wait for QR scan and "ready" message
3. Send GET request to `/api/status` - should show `isReady: true`
4. Send POST request to `/api/send-message` with your phone number
5. Check WhatsApp - you should receive the message

### 3. cURL Examples

```bash
# Check status
curl http://localhost:3000/api/status

# Send message
curl -X POST http://localhost:3000/api/send-message \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "919999999999",
    "message": "Hello from cURL"
  }'
```

---

## 🐛 Common Errors & Fixes

### Error: "WhatsApp client is not ready"

**Cause**: Client hasn't finished initializing or QR not scanned
**Fix**:

- Check terminal for QR code
- Wait for "WhatsApp client is ready!" message
- Check `/api/status` endpoint

### Error: "Phone number is not registered on WhatsApp"

**Cause**: Invalid phone number or not on WhatsApp
**Fix**:

- Verify phone number format (country code + number)
- Ensure number is registered on WhatsApp
- Try with your own number first

### Error: "Protocol error" or "Session closed"

**Cause**: WhatsApp Web protocol changed or session corrupted
**Fix**:

```bash
# Delete session and re-authenticate
rm -rf .wwebjs_auth
npm start
# Scan QR code again
```

### Error: "Evaluation failed: ReferenceError"

**Cause**: Puppeteer/Chrome compatibility issue
**Fix**:

```bash
# Clear cache and reinstall
rm -rf node_modules .wwebjs_cache
npm install
```

### Error: "Too many requests"

**Cause**: Rate limit exceeded
**Fix**:

- Wait 1 minute before retrying
- Reduce message frequency
- Adjust `RATE_LIMIT_MAX_REQUESTS` in `.env`

### Error: "Failed to launch browser"

**Cause**: Missing Chrome dependencies (Linux)
**Fix** (Ubuntu/Debian):

```bash
sudo apt-get update
sudo apt-get install -y \
  chromium-browser \
  libx11-xcb1 \
  libxcomposite1 \
  libxcursor1 \
  libxdamage1 \
  libxi6 \
  libxtst6 \
  libnss3 \
  libcups2 \
  libxss1 \
  libxrandr2 \
  libasound2 \
  libatk1.0-0 \
  libgtk-3-0
```

### Client keeps disconnecting

**Causes**:

- Unstable internet connection
- WhatsApp Web session expired
- Too many linked devices

**Fix**:

- Check internet connection
- Logout other WhatsApp Web sessions
- Re-scan QR code
- The service auto-reconnects after 5 seconds

---

## 🔒 Security Best Practices

1. **Never commit `.env` or `.wwebjs_auth`** - Already in `.gitignore`
2. **Use environment variables** for sensitive config
3. **Add authentication** to your API endpoints in production
4. **Use HTTPS** in production
5. **Implement proper logging** and monitoring
6. **Limit API access** with firewall rules
7. **Regular backups** of session data

---

## 🚀 Production Deployment

### Additional Steps for Production

1. **Add API authentication**:

```javascript
// Add to routes.js
const authMiddleware = (req, res, next) => {
  const apiKey = req.headers["x-api-key"];
  if (apiKey !== process.env.API_KEY) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
};

router.use(authMiddleware);
```

2. **Use process manager**:

```bash
npm install -g pm2
pm2 start src/server.js --name whatsapp-bot
pm2 save
pm2 startup
```

3. **Add logging**:

```bash
npm install winston
```

4. **Set up monitoring** (health checks, alerts)

5. **Use reverse proxy** (nginx) with SSL

---

## 📚 Additional Resources

- [whatsapp-web.js Documentation](https://wwebjs.dev/)
- [WhatsApp Cloud API (Official)](https://developers.facebook.com/docs/whatsapp/cloud-api)
- [Express.js Documentation](https://expressjs.com/)

---

## ⚖️ Legal Disclaimer

This project is for educational purposes only. Use at your own risk. The authors are not responsible for:

- Account bans or suspensions
- Data loss
- Any violations of WhatsApp Terms of Service
- Any misuse of this software

Always comply with WhatsApp's Terms of Service and applicable laws.

---

## 📝 License

MIT License - Use at your own risk

---

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

---

**Remember**: For business/production use, always prefer the official WhatsApp Cloud API!
