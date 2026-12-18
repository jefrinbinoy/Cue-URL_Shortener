import bcrypt from "bcrypt";
import { getCachedURL, setcacheURL, type CachedURL } from "../redis/index.js";
import { findURLByShortCode } from "../repositories/url.repository.js";
import { recordClick } from "../repositories/analytics.repository.js";
import { normalizeDomain } from "./domain.service.js";
import { AppError } from "../utils/AppError.js";
import type { ClickMetaData } from "../utils/clickMetaData.js";

export type RedirectOutcome =
  | { status: "ok"; target: CachedURL }
  | { status: "password_required" };

function resolveDestination(target: CachedURL, metadata: ClickMetaData): string {
  for (const rule of target.routingRules) {
    if (rule.type === "country" && metadata.country?.toUpperCase() === rule.match) {
      return rule.destination;
    }
    if (rule.type === "device" && metadata.deviceType.toLowerCase() === rule.match) {
      return rule.destination;
    }
  }
  return target.originalUrl;
}

export async function redirectURL(
  shortCode: string,
  metadata: ClickMetaData,
  requestHost: string,
  password?: string
): Promise<RedirectOutcome> {
  let cached: CachedURL | null = null;

  try {
    cached = await getCachedURL(shortCode);
  } catch (err) {
    console.error("Redis GET failed:", err);
  }

  let target: CachedURL;

  if (cached) {
    target = cached;
  } else {
    const record = await findURLByShortCode(shortCode);
    if (!record) {
      throw new AppError("Short URL not found", 404);
    }

    target = {
      id: record.id,
      originalUrl: record.originalUrl,
      expiresAt: record.expiresAt,
      passwordHash: record.passwordHash ?? null,
      routingRules: record.routingRules,
      customDomain: record.customDomain ?? null,
    };

    try {
      await setcacheURL(shortCode, record.originalUrl, record.expiresAt, record.id, record.passwordHash ?? null, record.routingRules, record.customDomain ?? null);
    } catch (err) {
      console.error("Redis SET failed:", err);
    }
  }

  if (target.customDomain && normalizeDomain(requestHost) !== target.customDomain) {
    throw new AppError("Short URL not found on this domain", 404);
  }

  if (target.expiresAt && new Date(target.expiresAt) <= new Date()) {
    throw new AppError("URL expired", 410);
  }

  if (target.passwordHash) {
    if (!password) {
      return { status: "password_required" };
    }
    const isMatch = await bcrypt.compare(password, target.passwordHash);
    if (!isMatch) {
      throw new AppError("Incorrect link password", 403);
    }
  }

  const resolvedUrl = resolveDestination(target, metadata);

  void recordClick({
    linkId: target.id,
    ...metadata,
  }).catch((err: unknown) => {
    console.error("Failed to record click analytics:", err);
  });

  return {
    status: "ok",
    target: { ...target, originalUrl: resolvedUrl },
  };
}
