import nodemailer from "nodemailer";
import { render } from "@react-email/render";
import type * as React from "react";

const smtpConfigured = Boolean(
  process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD
);

const transporter = smtpConfigured
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: Number(process.env.SMTP_PORT ?? 587) === 465,
      auth: { user: process.env.SMTP_USER!, pass: process.env.SMTP_PASSWORD! },
    })
  : null;

type SendMailOptions = {
  to: string;
  subject: string;
  /** Plain-text fallback, shown by clients that can't render HTML. */
  text?: string;
  /** A React Email component instance, e.g. <AccountCreatedEmail ... />. */
  react?: React.ReactElement;
};

/**
 * Sends transactional email via Nodemailer/SMTP. React Email components
 * (see src/emails/) are rendered to HTML with @react-email/render before
 * sending, since Nodemailer — unlike Resend — has no native React support.
 */
export async function sendMail({ to, subject, text, react }: SendMailOptions) {
  if (!transporter) {
    console.log(`[mailer] (SMTP not fully configured) To: ${to} | ${subject}${text ? ` | ${text}` : ""}`);
    return;
  }

  try {
    const html = react ? await render(react) : `<p>${text ?? subject}</p>`;
    await transporter.sendMail({
      from: process.env.SMTP_FROM ?? "GharSewa <mailtobchaudhary@gmail.com>",
      to,
      subject,
      html,
      text,
    });
  } catch (err) {
    console.error("Nodemailer send failed:", err);
  }
}