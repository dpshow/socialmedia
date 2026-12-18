/**
 * D&P Social Review — e-mails when a review step is checked.
 *   "design"   (Approved for design) → Felipe
 *   "review"   (Ready for QC: artwork is on the page) → Gillian and Anne
 *   "approved" (Approved, ready to schedule) → Felipe and Anne
 * Whoever checked the step does not get their own e-mail.
 *
 * Runs as a Google Apps Script web app in Felipe's account (felipe@dpshow.com)
 * and sends the e-mail from that account. The review page calls it with the
 * signed-in reviewer's Firebase ID token; the script checks that token with
 * Google before sending, so nobody outside the review list can trigger mail.
 *
 * Setup (once): script.google.com → New project → paste this file → Deploy →
 * New deployment → type "Web app", Execute as "Me", Who has access "Anyone"
 * → Deploy → authorize → copy the web app URL into NOTIFY_URL in app.js.
 */
const EVENTS = {
  design: { to: ["felipe@dpshow.com"], subject: "Approved for design: ", line: "was approved for design" },
  review: { to: ["gillian@dpshow.com", "anne@dpshow.com"], subject: "Ready for QC: ", line: "is ready for QC: the artwork is on the review page. Marked" },
  approved: { to: ["felipe@dpshow.com", "anne@dpshow.com"], subject: "Approved: ", line: "was approved and is ready to schedule" },
};
const API_KEY = "AIzaSyDe77Ji9w5hEiVEazM668nD80ZxnoXQo6o"; // public web key of dpshow-survey
const REVIEWERS = ["anne@dpshow.com", "gillian@dpshow.com", "felipe@dpshow.com"];

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const who = verify_(body.token);
    if (!who) return out_({ ok: false, error: "not allowed" });

    const ev = EVENTS[body.event] || EVENTS.design;
    const to = ev.to.filter((x) => x !== who);
    if (!to.length) return out_({ ok: true, skipped: "no recipients" });
    const title = String(body.title || "Untitled post").slice(0, 200);
    const date = String(body.date || "").slice(0, 10);
    const slides = Number(body.slides) || 1;
    const link = String(body.link || "").startsWith("https://dpshow.github.io/socialmedia/") ? body.link : "https://dpshow.github.io/socialmedia/";
    const name = who.split("@")[0];
    const by = name.charAt(0).toUpperCase() + name.slice(1);
    const when = date ? Utilities.formatDate(new Date(date + "T12:00:00"), "America/Los_Angeles", "EEE, MMM d, yyyy") : "no date yet";
    const format = slides > 1 ? slides + "-slide carousel" : "single post";

    MailApp.sendEmail({
      to: to.join(","),
      subject: ev.subject + title,
      htmlBody:
        "<p><b>" + esc_(title) + "</b> " + ev.line + " by " + esc_(by) + ".</p>" +
        "<p>Publish date: " + esc_(when) + "<br>Format: " + esc_(format) + "</p>" +
        '<p><a href="' + esc_(link) + '">Open the post on the review page</a></p>',
      name: "D&P Social Review",
    });
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  }
}

/* Returns the reviewer's e-mail if the Firebase ID token is valid, else "". */
function doGet() { return out_({ ok: true, version: 3 }); }

function verify_(token) {
  if (!token) return "";
  const res = UrlFetchApp.fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + API_KEY, {
    method: "post", contentType: "application/json", payload: JSON.stringify({ idToken: token }), muteHttpExceptions: true,
  });
  if (res.getResponseCode() !== 200) return "";
  const u = (JSON.parse(res.getContentText()).users || [])[0];
  const email = u && u.email ? String(u.email).toLowerCase() : "";
  return u && u.emailVerified && REVIEWERS.indexOf(email) > -1 ? email : "";
}

function esc_(s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
