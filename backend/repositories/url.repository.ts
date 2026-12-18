import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import { customDomains, dailyStats, urls, type RoutingRule } from "../db/schema.js";

export async function findURLByShortCode(shortCode: string) {
  const [record] = await db.select({
    id: urls.id,
    userId: urls.userId,
    domainId: urls.domainId,
    customDomain: customDomains.domain,
    shortCode: urls.shortCode,
    originalUrl: urls.originalUrl,
    passwordHash: urls.passwordHash,
    routingRules: urls.routingRules,
    createdAt: urls.createdAt,
    expiresAt: urls.expiresAt,
  }).from(urls).leftJoin(customDomains, eq(urls.domainId, customDomains.id)).where(eq(urls.shortCode, shortCode)).limit(1);
  return record ?? null;
}

export async function findURLById(id: number) {
  const [record] = await db.select().from(urls).where(eq(urls.id, id)).limit(1);
  return record ?? null;
}

export async function insertURL(
  userId: number,
  shortCode: string,
  originalUrl: string,
  expiresAt: Date | null = null,
  passwordHash: string | null = null,
  routingRules: RoutingRule[] = [],
  domainId: number | null = null
) {
  const [created] = await db.insert(urls).values({ userId, domainId, shortCode, originalUrl, expiresAt, passwordHash, routingRules }).returning();
  if (!created) {
    throw new Error("Failed to insert URL");
  }
  return created;
}

export async function findURLsByUserId(userId: number) {
  return db.select({
    id: urls.id,
    shortCode: urls.shortCode,
    originalUrl: urls.originalUrl,
    domainId: urls.domainId,
    customDomain: customDomains.domain,
    hasPassword: sql<boolean>`${urls.passwordHash} IS NOT NULL`,
    routingRules: urls.routingRules,
    createdAt: urls.createdAt,
    expiresAt: urls.expiresAt,
    totalClicks: sql<number>`cast(coalesce(sum(${dailyStats.totalClicks}), 0) as int)`,
    uniqueClicks: sql<number>`cast(coalesce(sum(${dailyStats.uniqueClicks}), 0) as int)`,
  }).from(urls).leftJoin(dailyStats, eq(urls.id, dailyStats.linkId)).leftJoin(customDomains, eq(urls.domainId, customDomains.id)).where(eq(urls.userId, userId)).groupBy(urls.id, customDomains.domain).orderBy(desc(urls.createdAt));
}

export async function deleteURLByIdAndUserId(id: number, userId: number) {
  const [deleted] = await db.delete(urls).where(and(eq(urls.id, id), eq(urls.userId, userId))).returning({ id: urls.id, shortCode: urls.shortCode });
  return deleted ?? null;
}