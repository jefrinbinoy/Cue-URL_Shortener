# Cue

## Resend transactional email configuration

The backend uses the official `resend` Node.js SDK for account verification and password reset email.

Configure these Render environment variables:

- `RESEND_API_KEY`: your Resend API key, for example `re_1234567890abcdefghijklmnop`.
- `RESEND_FROM`: a verified Resend sender, including an optional display name, for example `Cue <noreply@your-domain.example>`.

`RESEND_FROM` must use a domain verified in Resend and be in Resend sender format:

- `noreply@example.com`
- or `Cue <noreply@example.com>`

Frontend verification links require `FRONTEND_ORIGIN`, for example:

```text
FRONTEND_ORIGIN=https://cue-frontend-sigma.vercel.app
```

Render should not set or expose `RESEND_API_KEY` in browser/Vite variables or source control.

Resend delivery failures are reported as 503 responses. Registration is not completed as verified, and delivery failure must not bypass verification.

Email verification is not considered operational until a real recipient receives the email and the contained link successfully verifies the account.
