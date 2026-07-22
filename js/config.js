/**
 * ============================================================
 *  AmanProjects WA Sender — App Configuration File
 * ============================================================
 *  Edit the values below to set your default API credentials
 *  and application preferences.
 *
 *  These values are used as DEFAULTS and can be overridden
 *  at runtime via the UI. Changes here take effect on refresh.
 * ============================================================
 */

export const APP_CONFIG = {
    // ── API Credentials ───────────────────────────────────────
    /** Your WhatsApp API server base URL (include endpoint path) */
    baseUrl: "http://127.0.0.1:8000/send-message",

    /** Your API Key for authentication */
    apiKey: "",

    /** Your WhatsApp sender/business number (leave blank to fill in UI) */
    sender: "",

    // ── Number Formatting ─────────────────────────────────────
    /** Default country code prefix applied when cleaning numbers */
    defaultCountryCode: "91",

    // ── Message Defaults ──────────────────────────────────────
    /** Default footer text appended to messages */
    defaultFooter: "AmanProjects | Building Smart Digital Solutions",

    // ── Send Mode ─────────────────────────────────────────────
    /** Default send mode: "batch" | "sequential" */
    sendMode: "batch",

    /** Default message type: "text" | "button" | "list" | "channel" | "poll" */
    messageType: "button",

    // ── Advanced ──────────────────────────────────────────────
    /** Default delay between sequential messages (milliseconds) */
    delayMs: 1000,

    /** Max recipients per batch */
    batchSize: 10,
};
