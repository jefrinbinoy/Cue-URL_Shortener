import { env } from "../config/env.js";

export async function sendPasswordResetEmail(toEmail: string, resetUrl: string): Promise<void> {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log(`[DEV Password Reset] To: ${toEmail} | Link: ${resetUrl}`);
    return;
  }

  const nodemailer = await import("nodemailer");
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM ?? `"Cue" <no-reply@cue.local>`,
    to: toEmail,
    subject: "Reset your Cue password",
    text: `Reset your Cue password using this link (expires in 15 minutes): ${resetUrl}`,
  });
}

export async function sendEmailVerificationEmail(toEmail: string, verificationUrl: string): Promise<void> {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error("Email verification service is not configured");
  }
  const nodemailer = await import("nodemailer");
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transporter.sendMail({
    from: process.env.SMTP_FROM ?? `"Cue" <no-reply@cue.local>`,
    to: toEmail,
    subject: "Verify your Cue email",
    text: `Verify your Cue email using this link (expires in 24 hours): ${verificationUrl}`,
  });
}
