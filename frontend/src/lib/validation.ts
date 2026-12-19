export const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com", "10minutemail.com", "guerrillamail.com",
  "tempmail.com", "yopmail.com", "trashmail.com",
]);

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateEmail(email: string): string | null {
  const normalized = normalizeEmail(email);
  if (normalized.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized)) return "Enter a valid email address";
  const [local, domain] = normalized.split("@");
  if (!local || local.length > 64 || local.startsWith(".") || local.endsWith(".") || local.includes("..")) return "Enter a valid email address";
  if (domain.split(".").some((label) => !label || label.length > 63 || !/^[a-z0-9-]+$/i.test(label) || label.startsWith("-") || label.endsWith("-"))) return "Enter a valid email address";
  if (DISPOSABLE_DOMAINS.has(domain)) return "Disposable email addresses are not accepted";
  return null;
}

export function validatePassword(password: string): string | null {
  if (password.length < 12) return "Use at least 12 characters.";
  if (password.length > 128) return "Password must be no more than 128 characters.";
  const common = ["password", "password123", "qwerty123456", "123456789012", "letmein123456"];
  if (common.includes(password.toLowerCase().replace(/\s/g, ""))) return "Avoid common passwords.";
  return null;
}

export function passwordStrength(password: string): { score: 0 | 1 | 2 | 3 | 4; label: string; color: string } {
  if (!password) return { score: 0, label: "Enter a password", color: "bg-slate-200" };
  let score = 0;
  if (password.length >= 12) score++;
  if (password.length >= 16) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password) || /\d/.test(password)) score++;
  if (validatePassword(password)) score = Math.min(score, 1);
  const levels = [
    { label: "Weak", color: "bg-red-500" },
    { label: "Weak", color: "bg-red-500" },
    { label: "Fair", color: "bg-orange-500" },
    { label: "Good", color: "bg-blue-500" },
    { label: "Strong", color: "bg-green-500" },
  ];
  return { score: score as 0 | 1 | 2 | 3 | 4, ...levels[score] };
}
