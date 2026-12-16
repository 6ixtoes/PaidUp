/**
 * PaidUp waitlist -> Google Sheet.
 * Paste this into Extensions > Apps Script of the "PaidUp waitlist" sheet,
 * then deploy it as a web app (see SETUP.md in the same folder).
 */

// Optional: an address that gets an email for every new sign-up. Leave "" for none.
const NOTIFY_EMAIL = "";

const SHEET_NAME = "Waitlist";
const COLUMNS = [
  ["timestamp", "Signed up (UTC)"],
  ["name", "Name"],
  ["business", "Business name"],
  ["business_type", "Type of business"],
  ["country", "Country"],
  ["city", "City"],
  ["whatsapp", "WhatsApp"],
  ["email", "Email"],
  ["sells_on_credit", "Sells on credit"],
  ["biggest_problem", "Biggest problem"],
  ["consent", "Consent given"],
  ["source", "Source (src tag)"],
  ["page", "Page"]
];
const REQUIRED = ["name", "business", "business_type", "country", "city", "whatsapp", "sells_on_credit", "biggest_problem", "consent"];

function doPost(e) {
  const p = (e && e.parameter) || {};
  // Bots fill the hidden "website" field; people never see it.
  if (p.website) return reply_({ ok: true });
  for (const k of REQUIRED) {
    if (!String(p[k] || "").trim()) return reply_({ ok: false, error: "missing " + k });
  }
  if (p.consent !== "Yes") return reply_({ ok: false, error: "no consent" });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getSheet_();
    const row = COLUMNS.map(([key]) => key === "timestamp" ? new Date() : safe_(p[key]));
    sheet.appendRow(row);
  } finally {
    lock.releaseLock();
  }

  if (NOTIFY_EMAIL) {
    MailApp.sendEmail(NOTIFY_EMAIL, "New PaidUp waitlist sign-up: " + safe_(p.business),
      COLUMNS.slice(1).map(([k, label]) => label + ": " + safe_(p[k])).join("\n"));
  }
  return reply_({ ok: true });
}

// Lets you open the /exec address in a browser to check the deployment works.
function doGet() {
  return reply_({ ok: true, service: "PaidUp waitlist" });
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(COLUMNS.map(([, label]) => label));
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, COLUMNS.length).setFontWeight("bold");
  }
  return sheet;
}

// Trim, cap length, and stop text that starts with = + - @ from running as a formula.
function safe_(v) {
  let s = String(v == null ? "" : v).trim().slice(0, 300);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
