import { Redis } from "ioredis";
import { createHash, randomBytes } from "node:crypto";
import type { RoutingRule } from "../db/schema.js";

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
  throw new Error("REDIS_URL is missing!");
}

console.log("Redis host configured:", new URL(redisUrl).hostname);

export const redis = new Redis(redisUrl, {
  retryStrategy(times) {
    return Math.min(times * 1000, 5000);
  },
});

redis.on("connect", () => {
  console.log("Redis connected successfully");
});

redis.on("error", (err) => {
  console.error("Redis connection error:", err);
});

export async function createSession(userID: number) {
  const sessionID = randomBytes(32).toString("base64url");
  await redis.set(`session:${sessionID}`, String(userID), "EX", 3600);
  return sessionID;
}

export async function getSession(sessionID: string) {
  const userID = await redis.get(`session:${sessionID}`);
  if (userID === null) {
    return null;
  }
  return Number(userID);
}

export async function deleteSession(sessionID: string) {
  await redis.del(`session:${sessionID}`);
}

export async function createEmailVerificationToken(userId: number, rawToken: string): Promise<void> {
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");
  await redis.set(`email_verify:${tokenHash}`, String(userId), "EX", 86400);
}

export async function consumeEmailVerificationToken(rawToken: string): Promise<number | null> {
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");
  const key = `email_verify:${tokenHash}`;
  const userId = await redis.get(key);
  if (userId === null) return null;
  await redis.del(key);
  return Number(userId);
}

export async function setEmailVerificationResendCooldown(email: string): Promise<boolean> {
  const key = `email_verify_cooldown:${createHash("sha256").update(email).digest("hex")}`;
  const created = await redis.set(key, "1", "EX", 60, "NX");
  return created === "OK";
}

export async function createPasswordResetToken(userId: number): Promise<string> {
  const rawToken = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");
  await redis.set(`reset:${tokenHash}`, String(userId), "EX", 900);
  return rawToken;
}

export async function consumePasswordResetToken(rawToken: string): Promise<number | null> {
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");
  const key = `reset:${tokenHash}`;
  const userId = await redis.get(key);
  if (userId === null) {
    return null;
  }
  await redis.del(key);
  return Number(userId);
}

export interface CachedURL {
  id: number;
  originalUrl: string;
  expiresAt: Date | null;
  passwordHash: string | null;
  routingRules: RoutingRule[];
  customDomain: string | null;
}

export async function setcacheURL(
  shortCode: string,
  originalURL: string,
  expiresAt: Date | null,
  id: number,
  passwordHash: string | null = null,
  routingRules: RoutingRule[] = [],
  customDomain: string | null = null
) {
  const jsobj = JSON.stringify({
    id,
    originalUrl: originalURL,
    expiresAt: expiresAt ? expiresAt.toISOString() : null,
    passwordHash,
    routingRules,
    customDomain,
  });
  await redis.set(`url:${shortCode}`, jsobj, "EX", 3600);
}

export async function getCachedURL(shortCode: string): Promise<CachedURL | null> {
  const cachedData = await redis.get(`url:${shortCode}`);
  if (!cachedData) {
    return null;
  }

  const parsedData = JSON.parse(cachedData) as {
    id?: number;
    originalUrl: string;
    expiresAt: string | null;
    passwordHash?: string | null;
    routingRules?: RoutingRule[];
    customDomain?: string | null;
  };

  if (
    typeof parsedData.id !== "number" ||
    !("passwordHash" in parsedData) ||
    !Array.isArray(parsedData.routingRules) ||
    !("customDomain" in parsedData)
  ) {
    return null;
  }

  return {
    id: parsedData.id,
    originalUrl: parsedData.originalUrl,
    expiresAt: parsedData.expiresAt ? new Date(parsedData.expiresAt) : null,
    passwordHash: parsedData.passwordHash ?? null,
    routingRules: parsedData.routingRules,
    customDomain: parsedData.customDomain ?? null,
  };
}

export async function deleteCachedURL(shortCode: string) {
  await redis.del(`url:${shortCode}`);
}