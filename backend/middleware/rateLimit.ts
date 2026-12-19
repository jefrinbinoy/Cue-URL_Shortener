import type { RequestHandler } from "express";

const attempts = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(scope: string, limit: number, windowMs: number): RequestHandler {
  return (req, res, next) => {
    const key = `${scope}:${req.ip ?? "unknown"}`;
    const now = Date.now();
    const current = attempts.get(key);
    if (!current || current.resetAt <= now) {
      attempts.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (current.count >= limit) {
      return res.status(429).json({ message: "Too many attempts. Please try again later." });
    }
    current.count += 1;
    next();
  };
}
