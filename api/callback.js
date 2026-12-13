/**
 * Vercel Serverless Function — POST /api/callback
 * Self-contained CommonJS handler (requires no package.json or npm dependencies)
 * that sends callback inquiry emails to Valence Joseph via the Resend REST API.
 *
 * Required Environment Variables (Vercel Project Settings > Environment Variables):
 *   RESEND_API_KEY     - Your Resend API key (re_xxxxxxxxx)
 *   RESEND_FROM_EMAIL  - Verified sender, e.g. "Valence Joseph Website <inquiries@valencejoseph.ca>"
 *   RESEND_TO_EMAIL    - Recipient email, e.g. "Valence.Joseph@kofc.org"
 */

const ALLOWED_TOPICS = new Set([
  "Life Insurance",
  "Retirement Annuities",
  "Long-Term Care Insurance",
  "Disability Income Insurance",
  "Review Existing Coverage",
  "General Consultation",
  "",
]);

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed." });
  }

  let payload = req.body;
  if (typeof payload === "string") {
    try {
      payload = JSON.parse(payload);
    } catch {
      return res.status(400).json({ ok: false, error: "Invalid request payload." });
    }
  }
  payload = payload && typeof payload === "object" ? payload : {};

  // Honeypot spam trap — silently succeed for bots without sending email
  if (payload.website && String(payload.website).trim() !== "") {
    return res.status(200).json({ ok: true, message: "Thank you for reaching out." });
  }

  const fullName = String(payload.fullName || "").trim().slice(0, 120);
  const email = String(payload.email || "").trim().slice(0, 160);
  const phone = String(payload.phone || "").trim().slice(0, 40);
  const topic = String(payload.topic || "").trim().slice(0, 80);
  const message = String(payload.message || "").trim().slice(0, 2000);
  const consent = Boolean(payload.consent);
  const utm = payload.utm && typeof payload.utm === "object" ? payload.utm : {};

  if (!fullName || fullName.length < 2) {
    return res.status(400).json({ ok: false, error: "Please enter your full name." });
  }
  if (!phone || phone.replace(/\D/g, "").length < 7) {
    return res.status(400).json({ ok: false, error: "Please enter a valid phone number." });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ ok: false, error: "Please enter a valid email address." });
  }
  if (!consent) {
    return res
      .status(400)
      .json({ ok: false, error: "Please confirm your consent to be contacted." });
  }

  const safeTopic = ALLOWED_TOPICS.has(topic) ? topic || "Not specified" : "General Consultation";

  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "Valence Joseph Website <onboarding@resend.dev>";
  const toEmail = process.env.RESEND_TO_EMAIL || "Valence.Joseph@kofc.org";

  if (!apiKey) {
    return res.status(503).json({
      ok: false,
      error: "Email delivery is not yet configured on the server (missing RESEND_API_KEY).",
    });
  }

  const utmSummary = [utm.utm_source, utm.utm_medium, utm.utm_campaign]
    .filter(Boolean)
    .join(" / ");

  const submittedAt = new Date().toLocaleString("en-CA", {
    timeZone: "America/Edmonton",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const htmlBody = `
    <div style="font-family: Arial, Helvetica, sans-serif; color: #1F2D3A; max-width: 600px; margin: 0 auto; border: 1px solid #E8E2D5; border-radius: 6px; overflow: hidden;">
      <div style="background-color: #152F46; color: #FFFFFF; padding: 24px 28px;">
        <p style="margin: 0 0 6px; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #D2B375;">New Callback Request</p>
        <h1 style="margin: 0; font-family: Georgia, serif; font-size: 22px; font-weight: 600;">${escapeHtml(fullName)}</h1>
      </div>
      <div style="padding: 24px 28px; background-color: #FFFFFF;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr>
            <td style="padding: 10px 0; color: #51606E; width: 150px; border-bottom: 1px solid #F1EDE4;"><strong>Phone Number</strong></td>
            <td style="padding: 10px 0; border-bottom: 1px solid #F1EDE4;"><a href="tel:${escapeHtml(phone)}" style="color: #152F46; font-weight: 600; text-decoration: none;">${escapeHtml(phone)}</a></td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #51606E; border-bottom: 1px solid #F1EDE4;"><strong>Email Address</strong></td>
            <td style="padding: 10px 0; border-bottom: 1px solid #F1EDE4;">${email ? `<a href="mailto:${escapeHtml(email)}" style="color: #152F46;">${escapeHtml(email)}</a>` : "Not provided"}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #51606E; border-bottom: 1px solid #F1EDE4;"><strong>Area of Interest</strong></td>
            <td style="padding: 10px 0; border-bottom: 1px solid #F1EDE4;">${escapeHtml(safeTopic)}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #51606E; border-bottom: 1px solid #F1EDE4;"><strong>Submitted (MT)</strong></td>
            <td style="padding: 10px 0; border-bottom: 1px solid #F1EDE4;">${escapeHtml(submittedAt)}</td>
          </tr>
          ${
            utmSummary
              ? `<tr>
            <td style="padding: 10px 0; color: #51606E; border-bottom: 1px solid #F1EDE4;"><strong>Referral / QR UTM</strong></td>
            <td style="padding: 10px 0; border-bottom: 1px solid #F1EDE4;">${escapeHtml(utmSummary)}</td>
          </tr>`
              : ""
          }
        </table>

        <div style="margin-top: 20px; padding: 16px; background-color: #F7F5EF; border-radius: 4px; border-left: 3px solid #D2B375;">
          <p style="margin: 0 0 6px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: #8F6E2A;"><strong>Message</strong></p>
          <p style="margin: 0; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${message ? escapeHtml(message) : "No additional message provided."}</p>
        </div>

        <p style="margin: 20px 0 0; font-size: 12px; color: #6B7785;">
          Consent recorded: The visitor confirmed agreement to be contacted regarding this inquiry and acknowledged the privacy policy.
        </p>
      </div>
    </div>
  `;

  const textBody = [
    "NEW CALLBACK REQUEST — VALENCE JOSEPH WEBSITE",
    "---------------------------------------------",
    `Full Name:        ${fullName}`,
    `Phone Number:     ${phone}`,
    `Email Address:    ${email || "Not provided"}`,
    `Area of Interest: ${safeTopic}`,
    `Submitted (MT):   ${submittedAt}`,
    utmSummary ? `Referral / UTM:   ${utmSummary}` : null,
    "",
    "Message:",
    message || "No additional message provided.",
    "",
    "Consent: Visitor agreed to be contacted regarding this inquiry.",
  ]
    .filter((line) => line !== null)
    .join("\n");

  const resendBody = {
    from: fromEmail,
    to: [toEmail],
    subject: `Callback Request: ${fullName}${safeTopic !== "Not specified" ? ` (${safeTopic})` : ""}`,
    html: htmlBody,
    text: textBody,
    ...(email ? { reply_to: email } : {}),
  };

  try {
    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(resendBody),
    });

    const resendData = await resendRes.json().catch(() => ({}));

    if (!resendRes.ok) {
      return res.status(502).json({
        ok: false,
        error:
          resendData.message ||
          "Unable to send your request right now. Please call or email directly.",
      });
    }

    return res.status(200).json({
      ok: true,
      id: resendData.id || null,
      message: "Thank you. Your callback request has been sent to Valence.",
    });
  } catch {
    return res.status(502).json({
      ok: false,
      error: "Network error while sending your request. Please call or email directly.",
    });
  }
};
