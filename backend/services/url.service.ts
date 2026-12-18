import bcrypt from "bcrypt";
import { insertURL, deleteURLByIdAndUserId, findURLsByUserId, findURLByShortCode } from "../repositories/url.repository.js";
import { findDomainByIdAndUser } from "../repositories/domain.repository.js";
import { generateShortCode } from "../utils/base62.js";
import { isvalidURL } from "../utils/urlValidation.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { deleteCachedURL } from "../redis/index.js";
import type { RoutingRule } from "../db/schema.js";

const CUSTOM_CODE_REGEX = /^[a-zA-Z0-9_-]{3,16}$/;
const VALID_DEVICES = new Set(["desktop", "mobile", "tablet", "console", "smarttv", "wearable", "embedded"]);

function sanitizeRoutingRules(rules?: RoutingRule[]): RoutingRule[] {
  if (!rules || !Array.isArray(rules) || rules.length === 0) return [];
  if (rules.length > 20) {
    throw new AppError("Maximum 20 routing rules allowed per link", 400);
  }

  return rules.map((rule) => {
    if (!rule || (rule.type !== "country" && rule.type !== "device")) {
      throw new AppError("Routing rule type must be 'country' or 'device'", 400);
    }
    if (!isvalidURL(rule.destination)) {
      throw new AppError(`Invalid destination URL in routing rule: ${rule.destination}`, 400);
    }
    const rawMatch = String(rule.match ?? "").trim();
    if (rule.type === "country") {
      const iso2 = rawMatch.toUpperCase();
      if (!/^[A-Z]{2}$/.test(iso2)) {
        throw new AppError("Country match must be a 2-letter ISO code (e.g., US, IN, OM)", 400);
      }
      return { type: "country", match: iso2, destination: rule.destination.trim() };
    } else {
      const device = rawMatch.toLowerCase();
      if (!VALID_DEVICES.has(device)) {
        throw new AppError("Device match must be desktop, mobile, or tablet", 400);
      }
      return { type: "device", match: device, destination: rule.destination.trim() };
    }
  });
}

export async function createShortURL(
  userID: number,
  originalURL: string,
  options?: { customCode?: string; expiresAt?: string | null; password?: string | null; routingRules?: RoutingRule[]; domainId?: number | null }
) {
  if (!isvalidURL(originalURL)) {
    throw new AppError("URL not valid", 400);
  }

  const parsedExpiresAt = options?.expiresAt ? new Date(options.expiresAt) : null;
  if (parsedExpiresAt && (Number.isNaN(parsedExpiresAt.getTime()) || parsedExpiresAt <= new Date())) {
    throw new AppError("Expiration must be a valid future date", 400);
  }

  const passwordHash = options?.password && options.password.trim()
    ? await bcrypt.hash(options.password.trim(), 10)
    : null;

  const validatedRules = sanitizeRoutingRules(options?.routingRules);

  let validatedDomainId: number | null = null;
  let verifiedDomainName: string | null = null;
  if (options?.domainId !== undefined && options.domainId !== null) {
    const domainRecord = await findDomainByIdAndUser(options.domainId, userID);
    if (!domainRecord) {
      throw new AppError("Custom domain not found", 404);
    }
    if (!domainRecord.verified) {
      throw new AppError("Custom domain must be verified before creating links", 400);
    }
    validatedDomainId = domainRecord.id;
    verifiedDomainName = domainRecord.domain;
  }

  if (options?.customCode) {
    const slug = options.customCode.trim();
    if (!CUSTOM_CODE_REGEX.test(slug)) {
      throw new AppError("Custom slug must be 3-16 characters (letters, numbers, - or _)", 400);
    }
    const existing = await findURLByShortCode(slug);
    if (existing) {
      throw new AppError("That custom alias is already taken", 409);
    }
    const created = await insertURL(userID, slug, originalURL, parsedExpiresAt, passwordHash, validatedRules, validatedDomainId);
    return { ...created, customDomain: verifiedDomainName };
  }

  for (let attempts = 0; attempts < 5; attempts++) {
    const shortCode = generateShortCode(7);
    try {
      const urlRecord = await insertURL(userID, shortCode, originalURL, parsedExpiresAt, passwordHash, validatedRules, validatedDomainId);
      return { ...urlRecord, customDomain: verifiedDomainName };
    } catch (err) {
      if (typeof err === "object" && err !== null && "code" in err && typeof err.code === "string") {
        if (err.code === "23505") {
          continue;
        }
      }
      throw err;
    }
  }
  throw new AppError("Failed to generate a unique short code after 5 attempts", 500);
}

export async function getUserURLs(userId: number) {
  const rows = await findURLsByUserId(userId);
  return rows.map((row) => ({
    ...row,
    shortURL: row.customDomain ? `https://${row.customDomain}/${row.shortCode}` : `${env.BASE_URL}/${row.shortCode}`,
  }));
}

export async function deleteUserURL(urlId: number, userId: number) {
  const deleted = await deleteURLByIdAndUserId(urlId, userId);
  if (!deleted) {
    throw new AppError("URL not found", 404);
  }

  try {
    await deleteCachedURL(deleted.shortCode);
  } catch (err) {
    console.error("Redis DEL failed:", err);
  }
}