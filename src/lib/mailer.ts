// src/lib/mailer.ts
import nodemailer from "nodemailer";

const NAVY = "#152c4e";
const ORANGE = "#f97316";

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function button(href: string, label: string, bg: string) {
  return `<a href="${href}" style="display:inline-block;background:${bg};color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;padding:11px 18px;border-radius:8px;margin:0 6px 8px 0;">${label}</a>`;
}

function row(label: string, value: string) {
  return `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #e2e8f0;width:130px;font-size:12px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;vertical-align:top;">${label}</td>
      <td style="padding:10px 0;border-bottom:1px solid #e2e8f0;font-size:14px;color:#0f172a;vertical-align:top;">${value}</td>
    </tr>`;
}

export async function sendInquiryEmail(q: {
  quoteNumber: string;
  customerName: string;
  email?: string | null;
  phone: string;
  productName?: string | null;
  quantity?: number;
  message: string;
}) {
  const { SMTP_USER, SMTP_PASS, ADMIN_NOTIFY_EMAIL } = process.env;
  if (!SMTP_USER || !SMTP_PASS || !ADMIN_NOTIFY_EMAIL) {
    console.warn("Mail not configured; skipping inquiry email");
    return;
  }

  const siteUrl = (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const name = escapeHtml(q.customerName);
  const phoneDigits = q.phone.replace(/\D/g, "");
  const waNumber = phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits;
  const product = escapeHtml(q.productName || "General Inquiry");
  const isMachineQuote = q.productName && q.productName !== "Contact Us Inquiry";
  const typeLabel = isMachineQuote ? "Quote Request" : "Contact Inquiry";

  const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Segoe UI,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:24px 12px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;">

        <!-- Header -->
        <tr>
          <td style="background:${NAVY};padding:22px 28px;border-bottom:4px solid ${ORANGE};">
            <div style="font-size:20px;font-weight:800;color:#ffffff;letter-spacing:0.5px;">PACKPERFECT <span style="color:${ORANGE};">AUTOMATION</span></div>
            <div style="font-size:12px;color:#cbd5e1;margin-top:4px;">New ${typeLabel} from your website</div>
          </td>
        </tr>

        <!-- Reference banner -->
        <tr>
          <td style="padding:24px 28px 8px 28px;">
            <div style="display:inline-block;background:#fff7ed;border:1px solid #fed7aa;color:#c2410c;font-weight:800;font-size:13px;padding:6px 12px;border-radius:999px;letter-spacing:0.5px;">
              ${escapeHtml(q.quoteNumber)}
            </div>
            <h2 style="margin:14px 0 4px 0;font-size:20px;color:${NAVY};">${name} sent a new inquiry</h2>
            <p style="margin:0;font-size:13px;color:#64748b;">Respond quickly. Fast replies win more orders.</p>
          </td>
        </tr>

        <!-- Details -->
        <tr>
          <td style="padding:12px 28px 0 28px;">
            <table width="100%" cellpadding="0" cellspacing="0">
              ${row("Name", name)}
              ${row("Phone", `<a href="tel:${escapeHtml(q.phone)}" style="color:${NAVY};text-decoration:none;font-weight:600;">${escapeHtml(q.phone)}</a>`)}
              ${row("Email", q.email ? `<a href="mailto:${escapeHtml(q.email)}" style="color:${NAVY};text-decoration:none;font-weight:600;">${escapeHtml(q.email)}</a>` : "-")}
              ${row("Regarding", `${product} &nbsp;<span style="color:#64748b;">(Qty: ${q.quantity ?? 1})</span>`)}
            </table>
          </td>
        </tr>

        <!-- Message -->
        <tr>
          <td style="padding:18px 28px 0 28px;">
            <div style="font-size:12px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:8px;">Message</div>
            <div style="background:#f8fafc;border-left:4px solid ${ORANGE};border-radius:6px;padding:14px 16px;font-size:14px;line-height:1.6;color:#0f172a;">
              ${escapeHtml(q.message).replace(/\n/g, "<br>")}
            </div>
          </td>
        </tr>

        <!-- Buttons -->
        <tr>
          <td style="padding:24px 28px 8px 28px;">
            ${q.email ? button(`mailto:${encodeURI(q.email)}?subject=${encodeURIComponent("Re: " + q.quoteNumber + " - PackPerfect Automation")}`, "Reply by Email", ORANGE) : ""}
            ${button(`tel:${phoneDigits}`, "Call Customer", NAVY)}
            ${waNumber ? button(`https://wa.me/${waNumber}`, "WhatsApp", "#16a34a") : ""}
            ${button(`${siteUrl}/admin`, "Open Admin Panel", "#475569")}
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding:18px 28px 24px 28px;border-top:1px solid #e2e8f0;">
            <p style="margin:0;font-size:11px;color:#94a3b8;line-height:1.6;">
              This is an automated notification from the PackPerfect Automation website.<br>
              Manage this inquiry in the admin panel under <b>Quotes &amp; RFQs</b>.
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const text = [
    `New ${typeLabel}: ${q.quoteNumber}`,
    `Name: ${q.customerName}`,
    `Phone: ${q.phone}`,
    `Email: ${q.email || "-"}`,
    `Regarding: ${q.productName || "General Inquiry"} (Qty: ${q.quantity ?? 1})`,
    ``,
    `Message:`,
    q.message,
    ``,
    `Admin panel: ${siteUrl}/admin`,
  ].join("\n");

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  await transporter.sendMail({
    from: `"PackPerfect Website" <${SMTP_USER}>`,
    to: ADMIN_NOTIFY_EMAIL,
    replyTo: q.email || undefined,
    subject: `[${typeLabel}] ${q.quoteNumber}: ${q.productName || "General"} from ${q.customerName}`,
    html,
    text, // plain-text fallback, which also helps with spam filters
  });
}