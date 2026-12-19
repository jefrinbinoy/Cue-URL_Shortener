import { AppError } from "./AppError.js";

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com", "10minutemail.com", "guerrillamail.com",
  "tempmail.com", "yopmail.com", "trashmail.com",
]);

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateEmail(email: string): string {
  const normalized = normalizeEmail(email);
  if (normalized.length > 254) throw new AppError("Enter a valid email address", 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized)) {
    throw new AppError("Enter a valid email address", 400);
  }
  const [local, domain] = normalized.split("@");
  if (!domain) throw new AppError("Enter a valid email address", 400);
  if (!local || local.length > 64 || local.startsWith(".") || local.endsWith(".") || local.includes("..")) {
    throw new AppError("Enter a valid email address", 400);
  }
  if (domain.split(".").some((label) => !label || label.length > 63 || !/^[a-z0-9-]+$/i.test(label) || label.startsWith("-") || label.endsWith("-"))) {
    throw new AppError("Enter a valid email address", 400);
  }
  if (DISPOSABLE_DOMAINS.has(domain)) {
    throw new AppError("Disposable email addresses are not accepted", 400);
  }
  return normalized;
}

const COMMON_PASSWORDS = new Set([
  "password", "password123", "qwerty123456", "123456789012", "letmein123456",
]);

export function validatePassword(password: string): void {
  if (password.length < 12) throw new AppError("Password must be at least 12 characters", 400);
  if (password.length > 128) throw new AppError("Password must be no more than 128 characters", 400);
  if (COMMON_PASSWORDS.has(password.toLowerCase().replace(/\s/g, ""))) {
    throw new AppError("Password is too common", 400);
  }
}
