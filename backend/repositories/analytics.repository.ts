import { sql,and,desc,eq,gte } from "drizzle-orm";
import { db } from "../db/index.js";
import { clickEvents, dailyStats } from "../db/schema.js";
import { redis } from "../redis/index.js";
import type { ClickMetaData } from "../utils/clickMetaData.js";

export interface RecordClickInput extends ClickMetaData {
  linkId: number;
}

export async function recordClick(data: RecordClickInput): Promise<void> {
  const today = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD" (UTC)

  // 1. Check daily uniqueness per link + visitor in Redis
  let isUnique = false;
  try {
    const uniqueKey = `unique:${data.linkId}:${today}:${data.ipHash}`;
    // "NX" sets only if not exists; "EX", 86400 expires after 24 hours
    const wasSet = await redis.set(uniqueKey, "1", "EX", 86400, "NX");
    isUnique = wasSet === "OK";
  } catch (err) {
    console.error("Redis uniqueness check failed:", err);
  }

  // 2. Insert granular click event (truncate strings to match varchar limits)
  await db.insert(clickEvents).values({
    linkId: data.linkId,
    country: data.country ? data.country.slice(0, 2) : null,
    city: data.city ? data.city.slice(0, 100) : null,
    device: data.deviceType ? data.deviceType.slice(0, 20) : null,
    browser: data.browser ? data.browser.slice(0, 50) : null,
    os: data.os ? data.os.slice(0, 50) : null,
    referrer: data.referrer,
    isUnique,
    ipHash: data.ipHash,
  });

  // 3. Upsert daily_stats using the composite primary key (linkId, date)
  await db
    .insert(dailyStats)
    .values({
      linkId: data.linkId,
      date: today,
      totalClicks: 1,
      uniqueClicks: isUnique ? 1 : 0,
    })
    .onConflictDoUpdate({
      target: [dailyStats.linkId, dailyStats.date],
      set: {
        totalClicks: sql`${dailyStats.totalClicks} + 1`,
        uniqueClicks: isUnique
          ? sql`${dailyStats.uniqueClicks} + 1`
          : dailyStats.uniqueClicks,
      },
    });
}

export async function getLinkDailyStats(linkId: number, sinceDate: string) {
  return db.select({date: dailyStats.date,totalClicks: dailyStats.totalClicks,uniqueClicks: dailyStats.uniqueClicks,}).from(dailyStats).where(and(eq(dailyStats.linkId, linkId), gte(dailyStats.date, sinceDate))).orderBy(dailyStats.date);
}

export async function getLinkBreakdowns(linkId: number, sinceTimestamp: Date) {
  const baseFilter = and(eq(clickEvents.linkId, linkId),gte(clickEvents.clickedAt, sinceTimestamp));

  const [countries, cities, browsers, devices, osList, referrers] = await Promise.all([
    db.select({name: sql<string>`COALESCE(${clickEvents.country}, 'Unknown')`,clicks: sql<number>`cast(count(*) as int)`,}).from(clickEvents).where(baseFilter).groupBy(clickEvents.country).orderBy(desc(sql`count(*)`)).limit(10),

    db.select({name: sql<string>`COALESCE(${clickEvents.city}, 'Unknown')`,clicks: sql<number>`cast(count(*) as int)`,}).from(clickEvents).where(baseFilter).groupBy(clickEvents.city).orderBy(desc(sql`count(*)`)).limit(10),

    db.select({name: sql<string>`COALESCE(${clickEvents.browser}, 'Unknown')`,clicks: sql<number>`cast(count(*) as int)`,}).from(clickEvents).where(baseFilter).groupBy(clickEvents.browser).orderBy(desc(sql`count(*)`)).limit(10),

    db.select({name: sql<string>`COALESCE(${clickEvents.device}, 'desktop')`,clicks: sql<number>`cast(count(*) as int)`,}).from(clickEvents).where(baseFilter).groupBy(clickEvents.device).orderBy(desc(sql`count(*)`)),

    db.select({name: sql<string>`COALESCE(${clickEvents.os}, 'Unknown')`,clicks: sql<number>`cast(count(*) as int)`,}).from(clickEvents).where(baseFilter).groupBy(clickEvents.os).orderBy(desc(sql`count(*)`)).limit(10),

    db.select({name: sql<string>`COALESCE(${clickEvents.referrer}, 'Direct')`,clicks: sql<number>`cast(count(*) as int)`,}).from(clickEvents).where(baseFilter).groupBy(clickEvents.referrer).orderBy(desc(sql`count(*)`)).limit(10),
  ]);

  return { countries, cities, browsers, devices, os: osList, referrers };
}
