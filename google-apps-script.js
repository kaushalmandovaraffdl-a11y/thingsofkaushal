/**
 * =========================================================================
 * THINGS OF KAUSHAL - OFFICIAL GOOGLE SHEETS FORM WEBHOOK SCRIPT
 * =========================================================================
 * 
 * THIS SCRIPT RECEIVES INQUIRIES FROM YOUR WEBSITE AND AUTOMATICALLY 
 * SAVES THEM TO YOUR GOOGLE SHEET IN REAL TIME.
 *
 * STEP-BY-STEP SETUP:
 * 1. Open Google Sheets (https://sheets.new)
 * 2. Name your sheet: "Things of Kaushal - Website Leads"
 * 3. In the top menu, click: Extensions -> Apps Script
 * 4. Select and DELETE all code currently in the editor (Code.gs)
 * 5. Paste THIS ENTIRE SCRIPT into the editor
 * 6. Click the "Save" icon (Floppy disk icon) or press Ctrl + S
 * 7. Click the blue button at top right: "Deploy" -> "New deployment"
 * 8. Beside "Select type", click the gear icon ⚙️ -> select "Web app"
 * 9. Fill in these 3 deployment settings:
 *      - Description: "TOK Lead Webhook"
 *      - Execute as: "Me (your email)"
 *      - Who has access: "Anyone"  <--- (IMPORTANT: MUST BE "Anyone"!)
 * 10. Click "Deploy"
 * 11. Click "Authorize access" -> choose your Google Account ->
 *     click "Advanced" -> click "Go to Untitled project (unsafe)" -> click "Allow"
 * 12. Copy the "Web app URL" (starts with https://script.google.com/macros/s/...)
 * 13. Paste that URL into main.js at `GOOGLE_SHEETS_SCRIPT_URL`
 * =========================================================================
 */

// Handles GET requests (for testing in browser)
function doGet(e) {
  return ContentService.createTextOutput(
    "✅ Things of Kaushal Form Webhook is LIVE and connected! Your deployment is working correctly."
  ).setMimeType(ContentService.MimeType.TEXT);
}

// Handles POST requests from the website form
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000); // Wait up to 10 seconds for concurrent requests

  try {
    var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = spreadsheet.getActiveSheet();

    // Parse parameters
    var data = {};

    // 1. Check URL-encoded form parameters
    if (e && e.parameter && Object.keys(e.parameter).length > 0) {
      data = e.parameter;
    }

    // 2. Fallback check for raw postData
    if (e && e.postData && e.postData.contents) {
      try {
        var parsed = JSON.parse(e.postData.contents);
        for (var k in parsed) {
          data[k] = parsed[k];
        }
      } catch (jsonErr) {
        // If not JSON, it might be URL-encoded in postData contents
        var pairs = e.postData.contents.split("&");
        for (var i = 0; i < pairs.length; i++) {
          var pair = pairs[i].split("=");
          if (pair.length === 2) {
            data[decodeURIComponent(pair[0])] = decodeURIComponent(pair[1].replace(/\+/g, " "));
          }
        }
      }
    }

    // Auto-create and format Header Row if the sheet is empty
    if (sheet.getLastRow() === 0) {
      var headers = [
        "Submission Date (IST)",
        "Full Name",
        "Email Address",
        "Phone Number",
        "Service of Interest",
        "Business Goals / Message",
        "Page Source"
      ];
      sheet.appendRow(headers);

      // Stylize header row (Dark Navy Theme, Bold White text, Centered)
      var headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setFontWeight("bold");
      headerRange.setBackground("#0F172A");
      headerRange.setFontColor("#FFFFFF");
      headerRange.setHeight(36);
      sheet.setFrozenRows(1);
    }

    // Prepare row values
    var timestamp = data.submissionDate || new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
    var fullName = String(data.name || data.fullName || "").trim();
    var email = String(data.email || "").trim();
    var rawPhone = String(data.phone || "").trim();
    var service = String(data.service || "").trim();
    var message = String(data.message || "").trim();
    var pageSource = String(data.pageSource || "").trim();

    // Server-side validation safeguards
    var validationErrors = [];

    // 1. Full Name validation
    if (!fullName || fullName.length < 2) {
      validationErrors.push("Please enter your full name.");
    } else if (!/[\p{L}]/u.test(fullName) || /^\d+$/.test(fullName.replace(/[\s\-_'.]/g, ""))) {
      validationErrors.push("Please enter your full name.");
    }

    // 2. Email validation
    var emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;
    if (!email || !emailRegex.test(email)) {
      validationErrors.push("Please enter a valid email address.");
    }

    // 3. Indian Phone validation & normalization
    var normalizedPhone = rawPhone.replace(/[\s\-\(\)\.]/g, "");
    if (normalizedPhone.indexOf("+91") === 0) {
      normalizedPhone = normalizedPhone.substring(3);
    } else if (normalizedPhone.indexOf("0") === 0 && normalizedPhone.length === 11) {
      normalizedPhone = normalizedPhone.substring(1);
    } else if (normalizedPhone.indexOf("91") === 0 && normalizedPhone.length === 12 && /^[6-9]/.test(normalizedPhone.substring(2))) {
      normalizedPhone = normalizedPhone.substring(2);
    }

    var isValidPhone = /^[6-9]\d{9}$/.test(normalizedPhone);
    var isRepeatedDigits = /^(\d)\1{9}$/.test(normalizedPhone);
    if (!rawPhone || !isValidPhone || isRepeatedDigits) {
      validationErrors.push("Please enter a valid 10-digit Indian mobile number.");
    }

    // 4. Service selection validation
    if (!service || service === "" || service.toLowerCase().indexOf("select") !== -1) {
      validationErrors.push("Please select a service of interest.");
    }

    // If validation fails, block submission and return error
    if (validationErrors.length > 0) {
      return ContentService.createTextOutput(JSON.stringify({
        status: "error",
        message: "Validation failed: " + validationErrors.join("; "),
        errors: validationErrors
      })).setMimeType(ContentService.MimeType.JSON);
    }

    var newRow = [
      timestamp,
      fullName,
      email,
      normalizedPhone,
      service,
      message,
      pageSource
    ];

    sheet.appendRow(newRow);

    // Auto-fit column widths
    for (var col = 1; col <= newRow.length; col++) {
      sheet.autoResizeColumn(col);
    }

    // Return success JSON
    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      message: "Lead recorded successfully",
      name: fullName
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);

  } finally {
    lock.releaseLock();
  }
}
