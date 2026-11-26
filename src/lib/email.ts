import nodemailer from "nodemailer";
import { formatDisplayVisitDate } from "@/lib/constants";

export function isEmailConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

export async function sendVisitorTicketEmail(params: {
  to: string;
  visitorName: string;
  ticketNumber: string;
  visitDate: string;
  collegeName: string;
  location: string;
  ticketUrl: string;
  pdfBuffer?: Buffer;
}): Promise<{ sent: boolean; configured: boolean; error?: string }> {
  if (!isEmailConfigured()) {
    return {
      sent: false,
      configured: false,
      error: "SMTP email delivery is not configured in environment variables.",
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST!.trim(),
      port: Number(process.env.SMTP_PORT || "587"),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER!.trim(),
        pass: process.env.SMTP_PASS!.trim(),
      },
    });

    const displayDate = formatDisplayVisitDate(params.visitDate);
    const from =
      process.env.SMTP_FROM?.trim() ||
      "Tech Wizard 2027 <noreply@techwizard-ljcca.example>";

    await transporter.sendMail({
      from,
      to: params.to,
      subject: `Your TECH WIZARD 2027 Tech Gallery Pass — ${params.ticketNumber}`,
      html: `
        <div style="font-family: Georgia, serif; background:#0b172a; color:#f4ebd5; padding:32px; border:1px solid #d6ad60;">
          <h1 style="color:#d6ad60; margin:0 0 8px;">TECH WIZARD 2027</h1>
          <p style="margin:0 0 20px; color:#bfc8c4;">Hosted &amp; Organized by LJ College of Computer Application (LJCCA) and AiRA Lab</p>
          <p>Greetings, <strong>${escapeHtml(params.visitorName)}</strong>,</p>
          <p>Your visitor pass for <strong>Tech Gallery</strong> is ready.</p>
          <table style="width:100%; margin:20px 0; border-collapse:collapse;">
            <tr><td style="padding:6px 0; color:#d6ad60;">Ticket ID:</td><td><strong>${escapeHtml(params.ticketNumber)}</strong></td></tr>
            <tr><td style="padding:6px 0; color:#d6ad60;">College:</td><td>${escapeHtml(params.collegeName)}</td></tr>
            <tr><td style="padding:6px 0; color:#d6ad60;">Visit Date:</td><td><strong>${escapeHtml(displayDate)}</strong></td></tr>
            <tr><td style="padding:6px 0; color:#d6ad60;">Location:</td><td>${escapeHtml(params.location)}</td></tr>
          </table>
          <p><a href="${escapeHtml(params.ticketUrl)}" style="display:inline-block; background:#d6ad60; color:#101817; padding:12px 20px; text-decoration:none; font-weight:bold;">View Digital Ticket &amp; QR Code</a></p>
          <p style="margin:24px 0 0; font-size:12px; color:#bfc8c4;">Tech Wizard 2027 • Hosted &amp; Organized by LJCCA and AiRA Lab</p>
        </div>
      `,
      attachments: params.pdfBuffer
        ? [
            {
              filename: `${params.ticketNumber}.pdf`,
              content: params.pdfBuffer,
              contentType: "application/pdf",
            },
          ]
        : [],
    });

    return { sent: true, configured: true };
  } catch (err) {
    return {
      sent: false,
      configured: true,
      error: err instanceof Error ? err.message : "Failed to send email",
    };
  }
}

function escapeHtml(str: string): string {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
