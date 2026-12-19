import { Resend } from "resend";

function safeErrorText(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  return value
    .replace(/https?:\/\/\S+/gi, "[redacted-url]")
    .replace(/token=[^&\s]+/gi, "token=[redacted]")
    .replace(/\bre_[A-Za-z0-9_-]+\b/g, "[redacted-api-key]")
    .slice(0, 500);
}

function logResendFailure(kind: "verification" | "password-reset", failure: unknown): void {
  const error = typeof failure === "object" && failure !== null
    ? failure as { name?: unknown; message?: unknown; statusCode?: unknown; code?: unknown }
    : undefined;
  console.error("Resend email delivery failed", {
    kind,
    name: typeof error?.name === "string" ? error.name : undefined,
    message: safeErrorText(error?.message),
    statusCode: typeof error?.statusCode === "number" ? error.statusCode : undefined,
    code: typeof error?.code === "string" ? safeErrorText(error.code) : undefined,
  });
}

function resendClient(): Resend {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured");
  }
  return new Resend(apiKey);
}

function sender(): string {
  const from = process.env.RESEND_FROM;
  if (!from) {
    throw new Error("RESEND_FROM is not configured");
  }
  return from;
}

function emailLayout(title: string, body: string, actionLabel: string, actionUrl: string): string {
  return `<!doctype html>
<html>
  <body style="margin:0;background:#f8fafc;font-family:Arial,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
      <tr><td align="center" style="padding:40px 16px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#fff;border:1px solid #e2e8f0;border-radius:16px;">
          <tr><td style="height:6px;background:#2563eb;border-radius:16px 16px 0 0;"></td></tr>
          <tr><td style="padding:32px;">
            <div style="font-size:24px;font-weight:700;color:#2563eb;">Cue</div>
            <h1 style="font-size:22px;margin:24px 0 12px;">${title}</h1>
            <p style="font-size:15px;line-height:1.6;color:#475569;">${body}</p>
            <p style="margin:28px 0;">
              <a href="${actionUrl}" style="display:inline-block;background:#2563eb;color:#fff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 18px;border-radius:8px;">${actionLabel}</a>
            </p>
            <p style="font-size:12px;line-height:1.5;color:#64748b;">If the button does not work, copy and paste this link into your browser:<br>${actionUrl}</p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}

export async function sendPasswordResetEmail(toEmail: string, resetUrl: string): Promise<void> {
  try {
    const { error } = await resendClient().emails.send({
      from: sender(),
      to: [toEmail],
      subject: "Reset your Cue password",
      html: emailLayout("Reset your Cue password", "Use the secure link below to choose a new password. This link expires in 15 minutes.", "Reset password", resetUrl),
      text: `Reset your Cue password (expires in 15 minutes): ${resetUrl}`,
    });
    if (error) {
      logResendFailure("password-reset", error);
      throw new Error("Resend rejected the request");
    }
  } catch (error) {
    if (!(error instanceof Error && error.message === "Resend rejected the request")) {
      logResendFailure("password-reset", error);
    }
    throw new Error("Password reset email could not be sent");
  }
}

export async function sendEmailVerificationEmail(toEmail: string, verificationUrl: string): Promise<void> {
  try {
    const { error } = await resendClient().emails.send({
      from: sender(),
      to: [toEmail],
      subject: "Verify your Cue email",
      html: emailLayout("Verify your Cue email", "Confirm your email address to activate your Cue account. This link expires in 24 hours.", "Verify email", verificationUrl),
      text: `Verify your Cue email (expires in 24 hours): ${verificationUrl}`,
    });
    if (error) {
      logResendFailure("verification", error);
      throw new Error("Resend rejected the request");
    }
  } catch (error) {
    if (!(error instanceof Error && error.message === "Resend rejected the request")) {
      logResendFailure("verification", error);
    }
    throw new Error("Verification email could not be sent");
  }
}
