import { and, desc, eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { customDomains } from "../db/schema.js";

export async function findDomainByName(domain: string) {
  const [record] = await db.select().from(customDomains).where(eq(customDomains.domain, domain)).limit(1);
  return record ?? null;
}

export async function findDomainByIdAndUser(id: number, userId: number) {
  const [record] = await db.select().from(customDomains).where(and(eq(customDomains.id, id), eq(customDomains.userId, userId))).limit(1);
  return record ?? null;
}

export async function findDomainsByUserId(userId: number) {
  return db.select().from(customDomains).where(eq(customDomains.userId, userId)).orderBy(desc(customDomains.createdAt));
}

export async function insertDomain(userId: number, domain: string, verificationToken: string) {
  const [created] = await db.insert(customDomains).values({ userId, domain, verificationToken }).returning();
  if (!created) throw new Error("Failed to insert custom domain");
  return created;
}

export async function markDomainVerified(id: number) {
  const [updated] = await db.update(customDomains).set({ verified: true }).where(eq(customDomains.id, id)).returning();
  return updated ?? null;
}

export async function deleteDomainByIdAndUser(id: number, userId: number) {
  const [deleted] = await db.delete(customDomains).where(and(eq(customDomains.id, id), eq(customDomains.userId, userId))).returning();
  return deleted ?? null;
}
