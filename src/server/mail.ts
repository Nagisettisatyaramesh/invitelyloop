import "server-only";
import { BRAND } from "@/lib/brand";

// Sends the sign-in codes. Any SMTP server works; for Gmail use an App Password:
//   SMTP_HOST=smtp.gmail.com  SMTP_PORT=465  SMTP_USER=you@gmail.com  SMTP_PASS=<16-letter app password>
//   SMTP_FROM="Invite Loop <you@gmail.com>"  (optional; defaults to SMTP_USER)
// Without SMTP settings, local development prints the code in the server log instead, and a
// deployed site does not offer email sign-in. (Runs on Node hosts: Vercel, a VPS. Cloudflare
// Workers cannot open SMTP connections.)

export const emailConfigured = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

// Email sign-in is offered when codes can be sent: by email, or into the log while developing.
export const emailSignInEnabled = () => emailConfigured() || process.env.NODE_ENV === "development";

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function sendSignInCode(to: string, code: string) {
  if (!emailConfigured()) {
    if (process.env.NODE_ENV === "development") {
      console.log(`[sign-in code] ${to}: ${code}  (no SMTP settings: shown here instead of emailed)`);
      return;
    }
    throw new Error("Email sending is not set up (SMTP_HOST, SMTP_USER, SMTP_PASS).");
  }
  const nodemailer = await import("nodemailer");
  const port = Number(process.env.SMTP_PORT) || 465;
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  const from = process.env.SMTP_FROM || `${BRAND} <${process.env.SMTP_USER}>`;
  await transport.sendMail({
    from,
    to,
    subject: `${code} is your ${BRAND} sign-in code`,
    text: `Your ${BRAND} sign-in code is ${code}\n\nIt expires in 10 minutes. If you did not ask for it, you can ignore this email.\n`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:420px;margin:auto;padding:24px;color:#252525">
      <p style="margin:0 0 12px">Your ${escape(BRAND)} sign-in code is</p>
      <p style="margin:0 0 16px;font-size:32px;font-weight:700;letter-spacing:8px">${escape(code)}</p>
      <p style="margin:0;color:#6e6a64;font-size:14px">It expires in 10 minutes. If you did not ask for it, you can ignore this email.</p>
    </div>`,
  });
}
