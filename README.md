# 💬 AmanProjects WhatsApp Bulk Message Sender Studio

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)
[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://github.com/amanprojects)
[![Website](https://img.shields.io/badge/website-amanprojects.com-orange)](https://amanprojects.com)

**Fast, Accessible, Multi-Endpoint WhatsApp Bulk API Client**  
A professional web-based WhatsApp message sender supporting 5 powerful API endpoints with real-time preview, template management, and batch processing capabilities.

---

## 🚀 Features

### 📡 **5 Supported API Endpoints**

| Endpoint             | Description                 | Use Case                        |
| -------------------- | --------------------------- | ------------------------------- |
| `/send-message`      | Standard text messages      | Simple text broadcasts          |
| `/send-button`       | Interactive button messages | Call-to-action campaigns        |
| `/send-list`         | Menu list messages          | Service catalogs, product lists |
| `/send-text-channel` | WhatsApp channel posts      | Channel announcements           |
| `/send-poll`         | Interactive polls           | Surveys, voting, feedback       |

### ✨ **Key Capabilities**

- 🎯 **Live WhatsApp Preview** - See exactly how your message will look
- 📋 **Template Management** - Save and reuse message templates
- 🔄 **Batch & Sequential Modes** - Send to multiple recipients instantly or with delays
- 📊 **Activity Logs** - Track all sent messages with status and response times
- 📱 **Responsive Design** - Works perfectly on desktop, tablet, and mobile
- 🎨 **Modern Dark UI** - Built with MDBootstrap UI Kit
- 💾 **Local Storage** - All settings and templates saved in browser
- 📁 **CSV/TXT Import** - Import recipient lists from files
- 🔗 **API URL Generator** - Copy ready-to-use API GET URLs

---

## 📸 Screenshots

### Main Interface

![Top Section - Quick Access](screenshorts/top_section_quick_access_1784701229177.png)

### Template & Preview

![Templates & Preview](screenshorts/middle_section_templates_preview_1784701250851.png)

---

## 🛠️ Installation & Setup

### **Prerequisites**

- Any modern web browser (Chrome, Firefox, Edge, Safari)
- WhatsApp API server running (local or remote)
- Valid API key and sender number

### **Option 1: Direct Use (Recommended)**

1. **Download the project:**

   ```bash
   git clone https://github.com/amanprojects-ops/whatsapp-bulk-sender.git
   cd whatsapp-bulk-sender
   ```

2. **Open in browser:**
   - Simply double-click `index.html`
   - Or serve with any HTTP server:

   ```bash
   # Using Python 3
   python -m http.server 8080

   # Using Node.js
   npx http-server -p 8080

   # Using PHP
   php -S localhost:8080
   ```

3. **Access the app:**
   - Navigate to `http://localhost:8080` (if using server)
   - Or open `index.html` directly in browser

### **Option 2: Deploy to Web Server**

Upload all files to your web hosting:

```
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── api.js
│   └── storage.js
└── screenshorts/
```

---

## 🔧 Configuration

### **1. API Server Setup**

In the **Quick Access Bar** at the top, configure:

| Field                   | Description                       | Example                              |
| ----------------------- | --------------------------------- | ------------------------------------ |
| **Sender Number**       | Your WhatsApp business number     | `94700******`                        |
| **API Key**             | Your API authentication key       | `Mjreldk0eiU93XGvgyhO7TMAsm5yQL`     |
| **API Server Base URL** | Your WhatsApp API server endpoint | `http://127.0.0.1:8000/send-message` |

### **2. Advanced Settings**

Click **"Settings"** button to configure:

- **Default Country Code** - Auto-prefix for numbers (e.g., `91` for India)
- **Default Footer** - Signature text for all messages

### **3. Test Connection**

Click **"Test Connection"** button to verify API server accessibility.

---

## 📚 API Integration Guide

### **Required API Endpoints**

Your WhatsApp API server must implement these GET endpoints:

#### **1️⃣ Text Message** - `/send-message`

```
GET /send-message?sender={sender}&api_key={key}&number={numbers}&message={text}&footer={footer}
```

**Parameters:**

- `sender` - Sender WhatsApp number
- `api_key` - Authentication key
- `number` - Recipient number(s), pipe-separated for batch: `9194700******|9194700******`
- `message` - Message text (URL encoded)
- `footer` - Optional footer text

---

#### **2️⃣ Button Message** - `/send-button`

```
GET /send-button?sender={sender}&api_key={key}&number={numbers}&message={text}&footer={footer}&image={url}&button[0][type]=reply&button[0][displayText]=Click Me
```

**Additional Parameters:**

- `image` - Optional header image URL
- `button[i][type]` - Button type: `reply`, `call`, `url`, `copy`
- `button[i][displayText]` - Button label text
- `button[i][phoneNumber]` - For `call` type buttons
- `button[i][url]` - For `url` type buttons
- `button[i][copyText]` - For `copy` type buttons

**Maximum:** 4 buttons per message

---

#### **3️⃣ List Message** - `/send-list`

```
GET /send-list?sender={sender}&api_key={key}&number={numbers}&name={name}&title={title}&buttontext={label}&message={text}&footer={footer}&sections={json}
```

**Additional Parameters:**

- `name` - List identifier name
- `title` - List header title
- `buttontext` - Menu button label
- `sections` - JSON array of sections with rows:

```json
[
  {
    "title": "Main Services",
    "rows": [
      { "title": "Website Development", "rowId": "srv_web" },
      { "title": "Mobile App Development", "rowId": "srv_app" }
    ]
  }
]
```

---

#### **4️⃣ Channel Post** - `/send-text-channel`

```
GET /send-text-channel?sender={sender}&api_key={key}&url={channel_url}&message={text}&footer={footer}
```

**Parameters:**

- `url` - WhatsApp channel URL (e.g., `https://whatsapp.com/channel/xxxxx`)
- No `number` parameter needed for channel posts

---

#### **5️⃣ Poll Message** - `/send-poll`

```
GET /send-poll?sender={sender}&api_key={key}&number={numbers}&name={question}&option={options}&countable={type}
```

**Additional Parameters:**

- `name` - Poll question text
- `option` - Comma-separated poll options: `Option 1,Option 2,Option 3`
- `countable` - `1` for single choice, `0` for multiple choice

---

## 🎯 Usage Guide

### **Step 1: Choose Endpoint Mode**

Select one of the 5 modes using the top tabs:

- 📝 **Text** - Simple text messages
- 🔘 **Buttons** - Interactive buttons
- 📋 **List** - Menu lists
- 📢 **Channel** - Channel posts
- 📊 **Poll** - Voting polls

### **Step 2: Add Recipients**

For non-channel modes:

1. Paste phone numbers in the **Recipient Numbers** field
2. Supported formats:
   - Pipe separated: `9194700****** | 9194700******`
   - Comma separated: `9194700******, 9194700******`
   - Newline separated (one per line)
3. Click **"Clean & Format"** to standardize numbers
4. Or use **"Import CSV/TXT"** to upload a file

For channel mode:

- Enter the WhatsApp channel URL

### **Step 3: Compose Your Message**

#### **Text Mode:**

- Type your message in the text area
- Add optional footer text
- Use emoji quick buttons

#### **Button Mode:**

- Add up to 4 interactive buttons
- Choose button types:
  - 💬 **Quick Reply** - Simple response button
  - 📞 **Call** - Initiates phone call
  - 🌐 **URL** - Opens website link
  - 📋 **Copy** - Copies text to clipboard
- Add optional header image URL

#### **List Mode:**

- Configure list name, title, and button text
- Add sections with multiple rows
- Each row has a title and unique ID
- Add optional header image URL

#### **Channel Mode:**

- Enter channel URL
- Compose announcement message
- Add optional footer

#### **Poll Mode:**

- Enter poll question
- Add comma-separated options
- Choose single or multiple choice

### **Step 4: Select Send Mode**

- **⚡ Batch Mode** - Send to all recipients simultaneously (faster)
- **⏱️ Sequential Mode** - Send one-by-one with delay (safer for rate limits)
  - Adjust delay slider (0.5 - 10 seconds)

### **Step 5: Send Messages**

1. Review your message in the **Live WhatsApp Preview**
2. Check the generated **API GET URL**
3. Click **"Send Messages Now"**
4. Monitor progress in **Activity Logs**

---

## 💡 Pro Tips

### **Template Management**

- Save frequently used messages as templates
- Click **"+ Save Current"** to store current message
- Quick load templates with one click
- Pre-loaded templates included:
  - Welcome Message
  - Button Demo
  - List Menu Demo
  - Poll Demo
  - Channel Post Demo

### **Batch Processing**

- Use batch mode for up to 100 recipients at once
- Use sequential mode with delays to avoid rate limiting
- Export activity logs as CSV for record-keeping

### **Number Formatting**

- Numbers are automatically cleaned and formatted
- Default country code adds prefix to 10-digit numbers
- Duplicate numbers are automatically removed

### **API URL Copy**

- Copy generated API URLs for external use
- Use in automation scripts, webhooks, or integrations
- Validate parameters before sending

---

## 🏗️ Project Structure

```
SEND-WA-MESSAGE/
├── index.html              # Main application interface
├── css/
│   └── style.css          # Custom styles & WhatsApp preview mockup
├── js/
│   ├── app.js             # Main application controller
│   ├── api.js             # API service & URL builder
│   └── storage.js         # LocalStorage manager & templates
├── screenshorts/          # Documentation screenshots
│   ├── top_section_quick_access_1784701229177.png
│   └── middle_section_templates_preview_1784701250851.png
└── README.md              # This file
```

---

## 🔐 Security Notes

- API keys are stored in browser's LocalStorage (client-side only)
- Never expose your API key in public repositories
- Use HTTPS for production deployments
- Implement server-side rate limiting
- Validate all inputs on API server

---

## 🌐 Browser Compatibility

| Browser | Version | Status             |
| ------- | ------- | ------------------ |
| Chrome  | 90+     | ✅ Fully Supported |
| Firefox | 88+     | ✅ Fully Supported |
| Edge    | 90+     | ✅ Fully Supported |
| Safari  | 14+     | ✅ Fully Supported |
| Opera   | 76+     | ✅ Fully Supported |

---

## 🐛 Troubleshooting

### **"Server Offline / CORS" Error**

- **Solution:** Enable CORS on your API server
- Add these headers to API responses:
  ```
  Access-Control-Allow-Origin: *
  Access-Control-Allow-Methods: GET, POST, OPTIONS
  Access-Control-Allow-Headers: Content-Type
  ```

### **Messages Not Sending**

- Verify API server is running and accessible
- Check API key and sender number are correct
- Test with single recipient first
- Review browser console for errors (F12)

### **Numbers Not Recognized**

- Ensure numbers include country code
- Set default country code in settings
- Use "Clean & Format" button
- Remove special characters and spaces

### **Templates Not Saving**

- Check browser LocalStorage is enabled
- Clear browser cache if data seems corrupted
- Export important templates as backups

---

## 📝 Changelog

### Version 1.0.0 (2026-07-22)

- ✨ Initial release
- 🎯 5 API endpoints support
- 📱 Responsive UI with dark theme
- 💾 Template management system
- 📊 Activity logging & CSV export
- 🔄 Batch & sequential sending modes
- 📋 CSV/TXT import functionality

---

## 🤝 Contributing

We welcome contributions! To contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2026 AmanProjects

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
```

---

## 👨‍💻 About AmanProjects

**AmanProjects** is a leading digital solutions provider specializing in:

- 💻 Website Development
- 📱 Mobile App Development
- 🎨 UI/UX Design
- 🔑 Cyber Security
- ⚡ Laravel & PHP Solutions
- 🌐 SEO & Digital Marketing

**Website:** [https://amanprojects.com](https://amanprojects.com)

---

## 📞 Support

Need help? Contact us:

- 📧 Email: contact@amanprojects.com
- 🌐 Website: [amanprojects.com](https://amanprojects.com)
- 📱 WhatsApp: +91 94700**\*\***

---

## ⭐ Show Your Support

If this project helped you, please give it a ⭐ on GitHub!

---

<div align="center">

**Built with ❤️ by [AmanProjects](https://amanprojects.com)**

_Building Smart Digital Solutions_

</div>
