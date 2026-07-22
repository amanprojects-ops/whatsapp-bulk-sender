/**
 * Storage Manager for AmanProjects WA Message Sender
 * Manages persistence of credentials, settings, templates, and history.
 */

import { APP_CONFIG } from './config.js';

const STORAGE_KEYS = {
  SETTINGS: "wa_sender_settings",
  TEMPLATES: "wa_sender_templates",
  LOGS: "wa_sender_logs",
};

const DEFAULT_SETTINGS = {
  baseUrl: APP_CONFIG.baseUrl,
  apiKey: APP_CONFIG.apiKey,
  sender: APP_CONFIG.sender,
  defaultCountryCode: APP_CONFIG.defaultCountryCode,
  defaultFooter: APP_CONFIG.defaultFooter,
  sendMode: APP_CONFIG.sendMode,
  messageType: APP_CONFIG.messageType, // 'text', 'button', 'list', 'channel', 'poll'
  batchSize: APP_CONFIG.batchSize,
  delayMs: APP_CONFIG.delayMs,
};

const DEFAULT_TEMPLATES = [
  {
    id: "button_demo_template",
    name: "🔘 Interactive Buttons Demo",
    messageType: "button",
    message: `Hello! Welcome to AmanProjects Interactive Services 👋

Please choose an option below to connect with our team or explore digital solutions.`,
    footer: "AmanProjects | Building Smart Digital Solutions",
    imageUrl: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=600&auto=format&fit=crop&q=80",
    buttons: [
      { type: "reply", displayText: "💬 Quick Reply" },
      { type: "call", displayText: "📞 Call Support", phoneNumber: "" },

      { type: "url", displayText: "🌐 Visit Website", url: "https://amanprojects.com" },
      { type: "copy", displayText: "📋 Copy Coupon", copyText: "AMAN2026" }
    ]
  },
  {
    id: "list_demo_template",
    name: "📋 Menu List Demo (/send-list)",
    messageType: "list",
    listName: "AmanProjects Services List",
    listTitle: "Explore Digital Solutions",
    buttonText: "Open Menu 📋",
    message: "Welcome to AmanProjects! Click the menu button below to view our development services and packages.",
    footer: "AmanProjects | Building Smart Digital Solutions",
    imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80",
    sections: [
      {
        title: "Main Software Solutions",
        rows: [
          { title: "💻 Website Development", rowId: "srv_web" },
          { title: "📱 Mobile App Development", rowId: "srv_app" }
        ]
      },
      {
        title: "Marketing & Security",
        rows: [
          { title: "🔑 Cyber Security Audit", rowId: "srv_sec" },
          { title: "🌐 SEO & Growth Marketing", rowId: "srv_seo" }
        ]
      }
    ]
  },
  {
    id: "poll_demo_template",
    name: "📊 Interactive Poll Demo (/send-poll)",
    messageType: "poll",
    pollName: "Which service do you need for your business?",
    pollOptions: ["Website Development", "Mobile App Development", "UI/UX Design", "SEO & Marketing"],
    countable: 1
  },
  {
    id: "channel_demo_template",
    name: "📢 Channel Post Demo (/send-text-channel)",
    messageType: "channel",
    channelUrl: "https://whatsapp.com/channel/0029VaAmanProjectsChannel",
    message: "🚀 Exciting Update! We have just launched our new WhatsApp API Bulk Sender Studio. Check out the latest features!",
    footer: "AmanProjects Channel Updates"
  },
  {
    id: "welcome_template",
    name: "👋 Welcome Text Message",
    messageType: "text",
    message: `👋 Welcome to AmanProjects!

Thank you for connecting with us. We're excited to help bring your ideas to life.

💻 Website Development
📱 Mobile App Development
🎨 UI/UX Design
🔑 Cyber Security
⚡ Laravel & PHP Solutions
🌐 SEO & Digital Marketing

📩 Reply to this message to discuss your project or get a free consultation.

Thank you for choosing AmanProjects!`,
    footer: "AmanProjects | Building Smart Digital Solutions"
  }
];

export const StorageManager = {
  getSettings() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data
        ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) }
        : DEFAULT_SETTINGS;
    } catch (e) {
      console.error("Failed to load settings:", e);
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings(settings) {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.error("Failed to save settings:", e);
    }
  },

  getTemplates() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TEMPLATES);
      return data ? JSON.parse(data) : DEFAULT_TEMPLATES;
    } catch (e) {
      console.error("Failed to load templates:", e);
      return DEFAULT_TEMPLATES;
    }
  },

  saveTemplate(name, payloadData) {
    const templates = this.getTemplates();
    const newTemplate = {
      id: "template_" + Date.now(),
      name,
      ...payloadData
    };
    templates.push(newTemplate);
    try {
      localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
    } catch (e) {
      console.error("Failed to save template:", e);
    }
    return newTemplate;
  },

  deleteTemplate(id) {
    let templates = this.getTemplates();
    templates = templates.filter((t) => t.id !== id);
    try {
      localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
    } catch (e) {
      console.error("Failed to delete template:", e);
    }
    return templates;
  },

  getLogs() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.LOGS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },

  saveLogs(logs) {
    try {
      const trimmed = logs.slice(0, 200);
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(trimmed));
    } catch (e) {
      console.error("Failed to save logs:", e);
    }
  },

  clearLogs() {
    localStorage.removeItem(STORAGE_KEYS.LOGS);
  },
};
