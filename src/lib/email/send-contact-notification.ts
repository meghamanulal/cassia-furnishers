import "server-only";

import nodemailer from "nodemailer";
import { siteConfig } from "@/config/site";

function getSmtpConfig() {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !port || !user || !pass) {
    return null;
  }

  return {
    host,
    port: Number(port),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user, pass },
  };
}

export function isEmailConfigured(): boolean {
  return getSmtpConfig() !== null;
}

export interface ContactNotificationPayload {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  inquiryId: string;
}

export async function sendContactInquiryNotification(
  payload: ContactNotificationPayload
): Promise<void> {
  const smtp = getSmtpConfig();
  const to =
    process.env.CONTACT_INQUIRY_TO?.trim() || siteConfig.contact.email;
  const from =
    process.env.SMTP_FROM?.trim() ||
    process.env.SMTP_USER?.trim() ||
    siteConfig.contact.email;

  if (!smtp) {
    if (process.env.NODE_ENV === "development") {
      console.info(
        "[contact] SMTP not configured — skipping email notification",
        { to, subject: payload.subject }
      );
    }
    return;
  }

  const transporter = nodemailer.createTransport(smtp);

  const adminUrl = `${siteConfig.url}/admin/inquiries/${payload.inquiryId}`;
  const phoneLine = payload.phone ? `\nPhone: ${payload.phone}` : "";

  await transporter.sendMail({
    from: `"Cassia Furnishers" <${from}>`,
    to,
    replyTo: payload.email,
    subject: `New contact inquiry: ${payload.subject}`,
    text: [
      "A new contact inquiry was submitted on Cassia Furnishers.",
      "",
      `Name: ${payload.name}`,
      `Email: ${payload.email}${phoneLine}`,
      `Subject: ${payload.subject}`,
      "",
      "Message:",
      payload.message,
      "",
      `View in admin: ${adminUrl}`,
    ].join("\n"),
    html: `
      <h2>New contact inquiry</h2>
      <p><strong>Name:</strong> ${escapeHtml(payload.name)}</p>
      <p><strong>Email:</strong> <a href="mailto:${escapeHtml(payload.email)}">${escapeHtml(payload.email)}</a></p>
      ${payload.phone ? `<p><strong>Phone:</strong> ${escapeHtml(payload.phone)}</p>` : ""}
      <p><strong>Subject:</strong> ${escapeHtml(payload.subject)}</p>
      <p><strong>Message:</strong></p>
      <p style="white-space:pre-wrap">${escapeHtml(payload.message)}</p>
      <p><a href="${adminUrl}">View in admin dashboard</a></p>
    `,
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
