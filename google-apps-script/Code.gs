/**
 * PaidUp waitlist -> Google Sheet.
 * Paste this into Apps Script, run testSignup once, then deploy it as a web app
 * (see SETUP.md in the same folder).
 */

// Leave "" if this script was opened from the sheet (Extensions > Apps Script).
// If you made the script separately at script.google.com, paste the sheet's ID here:
// the long code in the sheet's address between /d/ and /edit.
const SHEET_ID = "";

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
  ["biggest_problem", "Biggest problem"],
  ["consent", "Consent given"],
  ["source", "Source (src tag)"],
  ["page", "Page"]
];

function doPost(e) {
  try {
    const p = (e && e.parameter) || {};
    // Bots fill the hidden "website" field; people never see it.
    if (p.website) return reply_({ ok: true });
    // The page already checks every field. Here we only insist on consent and a way to reach the person.
    if (p.consent !== "Yes" || !String(p.whatsapp || p.email || "").trim()) {
      console.warn("Sign-up skipped: no consent or contact", JSON.stringify(p));
      return reply_({ ok: false, error: "missing consent or contact" });
    }
    saveRow_(p);
    if (NOTIFY_EMAIL) {
      MailApp.sendEmail(NOTIFY_EMAIL, "New PaidUp waitlist sign-up: " + safe_(p.business),
        COLUMNS.slice(1).map(([k, label]) => label + ": " + safe_(p[k])).join("\n"));
    }
    return reply_({ ok: true });
  } catch (err) {
    // Shows under Executions in the Apps Script editor.
    console.error("Sign-up failed: " + err + "\n" + (err && err.stack));
    return reply_({ ok: false, error: String(err) });
  }
}

// Open the /exec address in a browser to check the deployment is reachable.
function doGet() {
  return reply_({ ok: true, service: "PaidUp waitlist", sheet: getSpreadsheet_().getName() });
}

// Run this once from the editor (select testSignup, press Run). It asks for permission
// the first time and adds a row marked TEST to the sheet. Delete that row afterwards.
function testSignup() {
  saveRow_({ name: "TEST", business: "TEST", business_type: "Other", country: "Test", city: "Test",
    whatsapp: "+000", email: "", biggest_problem: "Keeping records", consent: "Yes", source: "editor-test", page: "" });
  Logger.log("Test row added to '" + SHEET_NAME + "' in " + getSpreadsheet_().getUrl());
}

function saveRow_(p) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getSheet_();
    sheet.appendRow(COLUMNS.map(([key]) => key === "timestamp" ? new Date() : safe_(p[key])));
  } finally {
    lock.releaseLock();
  }
}

function getSpreadsheet_() {
  const ss = SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error("No sheet found. Open the script from the sheet (Extensions > Apps Script) or fill in SHEET_ID.");
  return ss;
}

function getSheet_() {
  const ss = getSpreadsheet_();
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
