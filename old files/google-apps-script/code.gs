/**
 * Google Apps Script to handle contact form submissions.
 * Appends data to a Google Sheet and sends an email notification.
 * 
 * Instructions:
 * 1. Open Google Sheets (sheets.google.com) and create a new sheet.
 * 2. Click "Extensions" > "Apps Script".
 * 3. Replace the default code in code.gs with this script.
 * 4. Create a new HTML file in Apps Script called "email_template.html" and paste the template code into it.
 * 5. Update the NOTIFICATION_EMAIL below to your email address.
 * 6. Click "Deploy" > "New deployment" > Select type "Web app".
 * 7. Set "Execute as" to "Me", and "Who has access" to "Anyone".
 * 8. Click "Deploy", authorize permissions, and copy the Web App URL.
 * 9. Paste the copied URL into contact.html's JavaScript section.
 */

// Configuration
const NOTIFICATION_EMAIL = "vetrisellvi@gmail.com"; // Email where you want to receive submissions
const SPREADSHEET_ID = "1W1ERyig-L1iNnBS4nPWlzpYh1jAPDgwTXiRdt-Zlgxs"; // Optional: Leave empty if script is bound to the Spreadsheet

function doPost(e) {
  try {
    // Parse incoming post data safely
    let data = {};
    if (e.postData && e.postData.contents) {
      if (e.postData.type === "application/json") {
        try {
          data = JSON.parse(e.postData.contents);
        } catch (jsonErr) {
          data = e.parameter || {};
        }
      } else {
        data = e.parameter || {};
      }
    } else {
      data = e.parameter || {};
    }

    const name = data.name || "Anonymous";
    const email = data.email || "No Email Provided";
    const message = data.message || "No Message Provided";
    const timestamp = new Date();

    let sheetSuccess = false;
    let sheetErrorMsg = "";
    
    // 1. Write to Google Sheet (non-blocking)
    try {
      let sheet;
      if (SPREADSHEET_ID && SPREADSHEET_ID.trim() !== "") {
        const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
        sheet = ss.getSheets()[0]; // Safely get the first sheet tab
      } else {
        const activeSpreadsheet = SpreadsheetApp.getActiveSpreadsheet();
        if (!activeSpreadsheet) {
          throw new Error("No active spreadsheet found. If this is a standalone Apps Script project, you must set the SPREADSHEET_ID variable on line 19.");
        }
        sheet = activeSpreadsheet.getSheets()[0];
      }

      // Set headers if the sheet is empty
      if (sheet.getLastRow() === 0) {
        sheet.appendRow(["Timestamp", "Name", "Email", "Message"]);
      }
      
      sheet.appendRow([timestamp, name, email, message]);
      sheetSuccess = true;
    } catch (sheetError) {
      sheetErrorMsg = sheetError.message;
      console.error("Spreadsheet write error: " + sheetErrorMsg);
    }

    let emailSuccess = false;
    let emailErrorMsg = "";

    // 2. Send Email Notification (non-blocking)
    try {
      const emailBody = getEmailHtml(name, email, message, timestamp.toLocaleString());

      MailApp.sendEmail({
        to: NOTIFICATION_EMAIL,
        subject: `New Inquiry from ${name} | Mystique Boutique`,
        htmlBody: emailBody,
        replyTo: email
      });
      emailSuccess = true;
    } catch (emailError) {
      emailErrorMsg = emailError.message;
      console.error("Email sending error: " + emailErrorMsg);
    }

    // Determine final status
    if (!sheetSuccess && !emailSuccess) {
      // Both failed
      throw new Error(`Both Spreadsheet writing (${sheetErrorMsg}) and Email sending (${emailErrorMsg}) failed.`);
    }

    let statusMsg = "Your inquiry has been successfully sent. Thank you!";
    if (!sheetSuccess) {
      statusMsg = "Inquiry sent via email, but spreadsheet saving failed: " + sheetErrorMsg;
    } else if (!emailSuccess) {
      statusMsg = "Inquiry saved to spreadsheet, but email notification failed: " + emailErrorMsg;
    }

    // Return success response
    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      message: statusMsg
    }))
    .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    // Return error response
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: error.toString()
    }))
    .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Test function to verify the setup and trigger permission dialogs in Google Apps Script.
 * In the Apps Script editor, select "test" from the toolbar dropdown and click "Run".
 */
function test() {
  const result = doPost({
    parameter: {
      name: "Test User",
      email: "test@example.com",
      message: "This is a test message to verify sheet appending and email notifications."
    }
  });
  Logger.log("Response content: " + result.getContentText());
}

/**
 * Returns a styled HTML body for inquiry emails matching Mystique's design palette.
 */
function getEmailHtml(name, email, message, timestamp) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {
      font-family: 'Inter', Arial, sans-serif;
      background-color: #FDFBF7;
      color: #1B2A1E;
      margin: 0;
      padding: 0;
    }
    .email-container {
      max-width: 600px;
      margin: 20px auto;
      background-color: #ffffff;
      border: 1px solid #EAE6DF;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.03);
    }
    .header {
      background-color: #1B2A1E;
      padding: 30px;
      text-align: center;
    }
    .logo-text {
      color: #E2C799;
      font-size: 24px;
      font-weight: 700;
      letter-spacing: 3px;
      text-transform: uppercase;
      margin: 0;
    }
    .content {
      padding: 40px 30px;
    }
    h2 {
      font-size: 20px;
      color: #1B2A1E;
      margin-top: 0;
      margin-bottom: 20px;
      border-bottom: 2px solid #E2C799;
      padding-bottom: 10px;
    }
    .field-label {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: #A58B5E;
      margin-bottom: 5px;
      font-weight: 600;
    }
    .field-value {
      font-size: 15px;
      color: #1B2A1E;
      margin-bottom: 25px;
      line-height: 1.6;
    }
    .message-box {
      background-color: #FDFBF7;
      border-left: 3px solid #1B2A1E;
      padding: 15px;
      font-style: italic;
      color: #4A4A4A;
      margin-top: 5px;
    }
    .footer {
      background-color: #FDFBF7;
      padding: 20px;
      text-align: center;
      font-size: 12px;
      color: #8C8C8C;
      border-top: 1px solid #EAE6DF;
    }
  </style>
</head>
<body>
  <div class="email-container">
    <div class="header">
      <div class="logo-text">Mystique Boutique</div>
    </div>
    <div class="content">
      <h2>New Inquiry Received</h2>
      
      <div class="field-label">Sender Name</div>
      <div class="field-value">${escapeHtml(name)}</div>
      
      <div class="field-label">Sender Email</div>
      <div class="field-value"><a href="mailto:${escapeHtml(email)}" style="color: #1B2A1E; text-decoration: underline;">${escapeHtml(email)}</a></div>
      
      <div class="field-label">Submitted On</div>
      <div class="field-value">${escapeHtml(timestamp)}</div>
      
      <div class="field-label">Message Details</div>
      <div class="field-value message-box">
        ${escapeHtml(message).replace(/\n/g, '<br>')}
      </div>
    </div>
    <div class="footer">
      <p>&copy; 2026 Mystique Boutique. All Rights Reserved.</p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * Escapes special HTML characters for output safety.
 */
function escapeHtml(text) {
  if (text === null || text === undefined) return '';
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
