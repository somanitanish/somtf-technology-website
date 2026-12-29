// Vercel Serverless Function: POST /api/contact
// Stores submissions in Supabase (public.contact_submissions) using an INSERT-only
// publishable key with RLS, and sends email notifications via Resend when configured.

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

module.exports = async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const body = parseBody(req);

  // Silent honeypot check for spam bots
  if (body._website && String(body._website).trim().length > 0) {
    return res.status(200).json({ ok: true, saved: false, notified: false });
  }

  const name = String(body.name || body.Name || "").trim();
  const email = String(body.email || body.Email || "").trim();
  const company = String(body.company || body.Company || "").trim();
  const phone = String(body.phone || body.Phone || "").trim();
  const service = String(body.service || body.Service || "").trim();
  const message = String(body.message || body.Message || "").trim();

  if (!name || name.length > 200) {
    return res.status(400).json({ error: "Please enter your full name." });
  }
  if (!email || email.length > 320 || !isValidEmail(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  if (!service || service.length > 200) {
    return res.status(400).json({ error: "Please select a service category." });
  }
  if (!message || message.length > 5000) {
    return res.status(400).json({ error: "Please enter your project details." });
  }
  if (company.length > 200) {
    return res.status(400).json({ error: "Company name is too long." });
  }
  if (phone.length > 50) {
    return res.status(400).json({ error: "Phone number is too long." });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error("Missing SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY");
    return res.status(500).json({
      error: "Contact service is not configured yet. Please email contact@somtftechnology.com."
    });
  }

  // 1. Persist submission in Supabase Postgres (INSERT-only RLS policy)
  const dbResponse = await fetch(
    `${supabaseUrl.replace(/\/$/, "")}/rest/v1/contact_submissions`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: supabaseKey,
        Prefer: "return=minimal"
      },
      body: JSON.stringify({
        name,
        email,
        company: company || null,
        phone: phone || null,
        service,
        message
      })
    }
  );

  if (!dbResponse.ok) {
    const errText = await dbResponse.text().catch(() => "");
    console.error("Supabase insert failed:", dbResponse.status, errText);
    return res.status(502).json({
      error: "Could not save your message right now. Please try again or email contact@somtftechnology.com."
    });
  }

  // 2. Send notification email via Resend when RESEND_API_KEY is configured
  const resendApiKey = process.env.RESEND_API_KEY;
  const notifyTo = process.env.CONTACT_NOTIFY_EMAIL || "contact@somtftechnology.com";
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "SOMTF Website <onboarding@resend.dev>";

  let notified = false;

  if (resendApiKey) {
    try {
      const subject = `New Website Inquiry: ${service} — ${name}`;
      const textBody = [
        "New contact form submission from www.somtftechnology.com",
        "",
        `Name: ${name}`,
        `Email: ${email}`,
        company ? `Company: ${company}` : null,
        phone ? `Phone: ${phone}` : null,
        `Service: ${service}`,
        "",
        "Message:",
        message
      ]
        .filter((line) => line !== null)
        .join("\n");

      const htmlBody = `
        <div style="font-family:Inter,Segoe UI,Arial,sans-serif;max-width:600px;margin:0 auto;color:#0f172a;">
          <div style="background:#0b1220;color:#ffffff;padding:20px 24px;border-radius:12px 12px 0 0;">
            <h2 style="margin:0;font-size:18px;">New Contact Form Inquiry</h2>
            <p style="margin:6px 0 0;font-size:13px;color:#93c5fd;">SOMTF Technology Private Limited &bull; www.somtftechnology.com</p>
          </div>
          <div style="border:1px solid #e2e8f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;">
            <table style="width:100%;border-collapse:collapse;font-size:14px;">
              <tr><td style="padding:8px 0;color:#64748b;width:120px;"><strong>Name</strong></td><td style="padding:8px 0;">${escapeHtml(name)}</td></tr>
              <tr><td style="padding:8px 0;color:#64748b;"><strong>Email</strong></td><td style="padding:8px 0;"><a href="mailto:${escapeHtml(email)}" style="color:#1d4ed8;">${escapeHtml(email)}</a></td></tr>
              ${company ? `<tr><td style="padding:8px 0;color:#64748b;"><strong>Company</strong></td><td style="padding:8px 0;">${escapeHtml(company)}</td></tr>` : ""}
              ${phone ? `<tr><td style="padding:8px 0;color:#64748b;"><strong>Phone</strong></td><td style="padding:8px 0;">${escapeHtml(phone)}</td></tr>` : ""}
              <tr><td style="padding:8px 0;color:#64748b;"><strong>Service</strong></td><td style="padding:8px 0;">${escapeHtml(service)}</td></tr>
            </table>
            <hr style="border:none;border-top:1px solid #e2e8f0;margin:18px 0;">
            <p style="margin:0 0 8px;font-size:13px;color:#64748b;"><strong>Project Details</strong></p>
            <p style="margin:0;font-size:14px;line-height:1.6;white-space:pre-wrap;color:#1e293b;">${escapeHtml(message)}</p>
          </div>
        </div>
      `;

      const mailResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [notifyTo],
          reply_to: email,
          subject,
          text: textBody,
          html: htmlBody
        })
      });

      if (mailResponse.ok) {
        notified = true;
      } else {
        const mailErr = await mailResponse.text().catch(() => "");
        console.error("Resend email failed:", mailResponse.status, mailErr);
      }
    } catch (err) {
      console.error("Resend request error:", err && err.message ? err.message : err);
    }
  } else {
    console.warn("RESEND_API_KEY not configured; inquiry saved to Supabase without email notification.");
  }

  return res.status(200).json({
    ok: true,
    saved: true,
    notified,
    message: "Thank you for submitting the form. Our team will contact you shortly."
  });
};
