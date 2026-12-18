import { randomBytes } from "node:crypto";
import { resolveTxt } from "node:dns/promises";
import { deleteDomainByIdAndUser, findDomainByIdAndUser, findDomainByName, findDomainsByUserId, insertDomain, markDomainVerified } from "../repositories/domain.repository.js";
import { AppError } from "../utils/AppError.js";

const DOMAIN_REGEX = /^(?!-)[a-z0-9-]{1,63}(?<!-)(\.[a-z0-9-]{1,63})+$/;

export function normalizeDomain(raw: string): string {
  return raw.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/:\d+$/, "");
}

export async function addCustomDomain(userId: number, rawDomain: string) {
  const domain = normalizeDomain(rawDomain);
  if (!DOMAIN_REGEX.test(domain)) {
    throw new AppError("Invalid domain format (e.g., https://example.com)", 400);
  }

  const existing = await findDomainByName(domain);
  if (existing) {
    throw new AppError("Domain is already registered", 409);
  }

  const verificationToken = `cue-verify=${randomBytes(16).toString("hex")}`;
  return insertDomain(userId, domain, verificationToken);
}

export async function verifyCustomDomain(domainId: number, userId: number) {
  const record = await findDomainByIdAndUser(domainId, userId);
  if (!record) {
    throw new AppError("Domain not found", 404);
  }
  if (record.verified) {
    return record;
  }

  try {
    const txtRecords = await resolveTxt(`_cue-verify.${record.domain}`);
    const flattened = txtRecords.map((chunks) => chunks.join(""));
    if (!flattened.includes(record.verificationToken)) {
      throw new AppError(`TXT record _cue-verify.${record.domain} does not match ${record.verificationToken}`, 400);
    }
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(`DNS lookup failed for _cue-verify.${record.domain}. Ensure the TXT record has propagated.`, 400);
  }

  return markDomainVerified(record.id);
}

export async function getUserDomains(userId: number) {
  return findDomainsByUserId(userId);
}

export async function deleteUserDomain(domainId: number, userId: number) {
  const deleted = await deleteDomainByIdAndUser(domainId, userId);
  if (!deleted) {
    throw new AppError("Domain not found", 404);
  }
}
