# 📦 Installation & Setup Guide

## AmanProjects WhatsApp Bulk Message Sender Studio

This guide will walk you through the complete installation and configuration process.

---

## 📋 Table of Contents

1. [System Requirements](#system-requirements)
2. [Quick Start](#quick-start)
3. [Detailed Installation](#detailed-installation)
4. [API Server Setup](#api-server-setup)
5. [Configuration](#configuration)
6. [Deployment Options](#deployment-options)
7. [Troubleshooting](#troubleshooting)

---

## 🖥️ System Requirements

### Client-Side (Browser)

- **Browser:** Chrome 90+, Firefox 88+, Edge 90+, Safari 14+, or Opera 76+
- **JavaScript:** Must be enabled
- **LocalStorage:** Must be enabled (for settings persistence)
- **Internet:** Required for CDN resources (MDBootstrap, Font Awesome)

### Server-Side (API)

- **WhatsApp API Server:** Any compatible WhatsApp API service
- **HTTP/HTTPS Access:** API server must be accessible from client
- **CORS Enabled:** For cross-origin requests (if different domain)

---

## ⚡ Quick Start

### **Method 1: Direct File Open (Simplest)**

1. **Download the project:**

   ```bash
   # Clone from repository
   git clone https://github.com/amanprojects/whatsapp-bulk-sender.git

   # Or download ZIP and extract
   ```

2. **Open in browser:**
   - Navigate to the project folder
   - Double-click `index.html`
   - Application will open in your default browser

3. **Configure API settings:**
   - Enter your **Sender Number**
   - Enter your **API Key**
   - Enter your **API Server Base URL**
   - Click **"Test Connection"**

4. **Start sending messages!**

---

## 🔧 Detailed Installation

### **Method 2: Local HTTP Server (Recommended)**

Running via HTTP server provides better compatibility and avoids CORS issues.

#### **Option A: Python (Most Common)**

```bash
# Navigate to project directory
cd whatsapp-bulk-sender

# Python 3.x
python -m http.server 8080

# Python 2.x
python -m SimpleHTTPServer 8080
```

Access at: `http://localhost:8080`

#### **Option B: Node.js**

```bash
# Install http-server globally (one-time)
npm install -g http-server

# Navigate to project directory
cd whatsapp-bulk-sender

# Start server
http-server -p 8080
```

Access at: `http://localhost:8080`

#### **Option C: PHP**

```bash
# Navigate to project directory
cd whatsapp-bulk-sender

# Start PHP built-in server
php -S localhost:8080
```

Access at: `http://localhost:8080`

#### **Option D: Live Server (VS Code)**

1. Install "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

---

### **Method 3: Web Server Deployment**

Deploy to any web hosting service:

#### **Deployment Steps:**

1. **Upload files via FTP/SFTP:**

   ```
   ├── index.html
   ├── css/
   │   └── style.css
   ├── js/
   │   ├── app.js
   │   ├── api.js
   │   └── storage.js
   ├── screenshorts/ (optional)
   ├── README.md (optional)
   └── LICENSE (optional)
   ```

2. **Set proper permissions:**

   ```bash
   chmod 644 index.html
   chmod 644 css/*.css
   chmod 644 js/*.js
   ```

3. **Configure web server:**
   - Enable HTTPS (recommended)
   - Set proper MIME types
   - Enable Gzip compression (optional)

#### **Example Nginx Configuration:**

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/whatsapp-sender;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    location ~* \.(css|js|jpg|jpeg|png|gif|ico|svg)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # Enable Gzip compression
    gzip on;
    gzip_types text/css application/javascript application/json;
}
```

#### **Example Apache Configuration (.htaccess):**

```apache
# Enable Gzip compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json
</IfModule>

# Browser caching
<IfModule mod_expires.c>
    ExpiresActive On
    ExpiresByType text/css "access plus 1 month"
    ExpiresByType application/javascript "access plus 1 month"
    ExpiresByType image/png "access plus 1 year"
</IfModule>

# Security headers
<IfModule mod_headers.c>
    Header set X-Content-Type-Options "nosniff"
    Header set X-Frame-Options "SAMEORIGIN"
</IfModule>
```

---

## 🌐 API Server Setup

### **Required API Endpoints**

Your WhatsApp API server must implement these GET endpoints:

| Endpoint             | Required Parameters                                                                |
| -------------------- | ---------------------------------------------------------------------------------- |
| `/send-message`      | sender, api_key, number, message, footer                                           |
| `/send-button`       | sender, api_key, number, message, footer, image, button[]                          |
| `/send-list`         | sender, api_key, number, name, title, buttontext, message, footer, image, sections |
| `/send-text-channel` | sender, api_key, url, message, footer                                              |
| `/send-poll`         | sender, api_key, number, name, option, countable                                   |

### **CORS Configuration**

Enable CORS on your API server to allow browser requests:

#### **Express.js (Node.js) Example:**

```javascript
const express = require("express");
const cors = require("cors");
const app = express();

// Enable CORS for all routes
app.use(cors());

// Or specific origin
app.use(
  cors({
    origin: "https://your-frontend-domain.com",
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
```

#### **PHP Example:**

```php
<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}
?>
```

#### **Laravel Example:**

```php
// config/cors.php
return [
    'paths' => ['api/*', 'send-*'],
    'allowed_methods' => ['*'],
    'allowed_origins' => ['*'],
    'allowed_headers' => ['*'],
];
```

---

## ⚙️ Configuration

### **1. Initial Setup**

When you first open the application:

1. **Enter Sender Number:**
   - Your WhatsApp business number
   - Example: `94700******`

2. **Enter API Key:**
   - Your authentication key from API provider
   - Example: `Mjreldk0eiU93XGvgyhO7TMAsm5yQL`

3. **Enter API Server URL:**
   - Complete base URL of your API server
   - Example: `http://127.0.0.1:8000/send-message`
   - Example: `https://api.yourserver.com/send-message`

4. **Click "Test Connection":**
   - Verifies API server is accessible
   - Shows connection status

### **2. Advanced Settings**

Click **"Settings"** button to configure:

#### **Default Country Code:**

- Automatically adds country code to 10-digit numbers
- Example: `91` (India), `1` (USA), `44` (UK)

#### **Default Footer:**

- Signature text appended to all messages
- Example: `AmanProjects | Building Smart Digital Solutions`

### **3. Settings Persistence**

All settings are automatically saved to browser's LocalStorage:

- Sender number
- API key
- Base URL
- Country code
- Default footer
- Message templates
- Activity logs (last 200 entries)

**Note:** Settings are stored locally and never sent to external servers.

---

## 🚀 Deployment Options

### **Option 1: GitHub Pages (Free)**

1. **Push to GitHub:**

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/whatsapp-sender.git
   git push -u origin main
   ```

2. **Enable GitHub Pages:**
   - Go to repository Settings
   - Navigate to Pages section
   - Select branch: `main`
   - Select folder: `/ (root)`
   - Click Save

3. **Access your site:**
   - URL: `https://yourusername.github.io/whatsapp-sender/`

### **Option 2: Netlify (Free)**

1. **Deploy via drag & drop:**
   - Visit [netlify.com](https://www.netlify.com)
   - Drag project folder to Netlify Drop
   - Get instant deployment URL

2. **Deploy via Git:**
   ```bash
   npm install -g netlify-cli
   netlify login
   netlify deploy --prod
   ```

### **Option 3: Vercel (Free)**

```bash
npm install -g vercel
vercel login
vercel --prod
```

### **Option 4: Traditional Hosting**

Upload via FTP/cPanel to any web hosting:

- Shared hosting (HostGator, Bluehost, etc.)
- VPS (DigitalOcean, Linode, AWS EC2)
- Cloud hosting (Google Cloud, Azure)

---

## 🐛 Troubleshooting

### **Issue 1: "Server Offline / CORS" Error**

**Symptoms:**

- Red "Server Offline" status indicator
- Test connection fails
- Messages don't send

**Solutions:**

1. **Check API server is running:**

   ```bash
   curl http://127.0.0.1:8000/send-message
   ```

2. **Enable CORS on API server:**
   - Add CORS headers (see [CORS Configuration](#cors-configuration))
   - Restart API server after changes

3. **Check firewall settings:**
   - Allow inbound connections on API port
   - Check network security groups (cloud servers)

4. **Verify URL is correct:**
   - Include protocol: `http://` or `https://`
   - Check port number
   - Test in browser first

---

### **Issue 2: Application Not Loading**

**Symptoms:**

- Blank white page
- JavaScript errors in console

**Solutions:**

1. **Check browser console (F12):**
   - Look for JavaScript errors
   - Check for blocked resources

2. **Verify CDN access:**
   - Check internet connection
   - Try opening CDN URLs directly:
     - `https://cdnjs.cloudflare.com/ajax/libs/mdb-ui-kit/7.1.0/mdb.umd.min.js`
     - `https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css`

3. **Clear browser cache:**

   ```
   Ctrl + Shift + Delete (Chrome/Edge/Firefox)
   Cmd + Shift + Delete (Safari)
   ```

4. **Try different browser:**
   - Test in Chrome, Firefox, or Edge

---

### **Issue 3: Messages Sending But Not Received**

**Symptoms:**

- "Success" status in logs
- No errors shown
- Messages not delivered to WhatsApp

**Solutions:**

1. **Verify API server functionality:**
   - Test API directly in browser
   - Check API server logs

2. **Verify phone numbers:**
   - Include country code
   - Format: `9194700******` (no spaces, dashes, or symbols)

3. **Check WhatsApp account:**
   - Sender number must be registered business account
   - Account must not be banned/restricted

4. **Review rate limits:**
   - Check API provider's rate limits
   - Use sequential mode with delays

---

### **Issue 4: Settings Not Saving**

**Symptoms:**

- Settings reset after page reload
- Templates disappear

**Solutions:**

1. **Enable LocalStorage:**
   - Check browser privacy settings
   - Disable "Block all cookies" if enabled

2. **Check storage quota:**

   ```javascript
   // Open browser console (F12) and run:
   navigator.storage.estimate().then((estimate) => {
     console.log(`Used: ${estimate.usage} bytes`);
     console.log(`Quota: ${estimate.quota} bytes`);
   });
   ```

3. **Clear and reset:**
   - Open browser console (F12)
   - Run: `localStorage.clear()`
   - Reload page and reconfigure

---

### **Issue 5: Import CSV Not Working**

**Symptoms:**

- File upload doesn't extract numbers
- "No valid numbers found" error

**Solutions:**

1. **Check file format:**
   - Must be `.csv` or `.txt`
   - One number per line, or comma/pipe separated

2. **Verify number format:**
   - Must contain digits only (or with country code)
   - Remove headers/labels from file

3. **Example valid CSV:**

   ```
   9194700******
   9194700******
   911234567890
   ```

4. **Example valid TXT:**
   ```
   94700******, 94700******, 1234567890
   ```

---

## 📞 Support

Need additional help?

- 📧 Email: contact@amanprojects.com
- 🌐 Website: [amanprojects.com](https://amanprojects.com)
- 📱 WhatsApp: +91 94700**\*\***
- 💬 GitHub Issues: [Create an issue](https://github.com/amanprojects/whatsapp-bulk-sender/issues)

---

## ✅ Next Steps

After successful installation:

1. ✅ Configure API credentials
2. ✅ Test connection with "Test Connection" button
3. ✅ Load a template to see example usage
4. ✅ Send test message to your own number
5. ✅ Review activity logs
6. ✅ Save your own templates
7. ✅ Start bulk messaging!

---

<div align="center">

**Built with ❤️ by [AmanProjects](https://amanprojects.com)**

_Building Smart Digital Solutions_

[Back to README](README.md)

</div>
