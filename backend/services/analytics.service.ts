import { findURLById } from "../repositories/url.repository.js";
import {getLinkBreakdowns,getLinkDailyStats} from "../repositories/analytics.repository.js";
import { AppError } from "../utils/AppError.js";

export async function getURLAnalytics(urlId: number,userId: number,days: number = 30) {
  const url = await findURLById(urlId);

  if (!url || url.userId !== userId) {
    throw new AppError("URL not found", 404);
  }

  const clampedDays = Math.min(Math.max(days, 1), 365);
  const sinceTimestamp = new Date(
    Date.now() - clampedDays * 24 * 60 * 60 * 1000
  );
  const sinceDate = sinceTimestamp.toISOString().slice(0, 10);

  const [daily, breakdowns] = await Promise.all([
    getLinkDailyStats(urlId, sinceDate),
    getLinkBreakdowns(urlId, sinceTimestamp),
  ]);

  const summary = daily.reduce(
    (acc, row) => {
      acc.totalClicks += row.totalClicks;
      acc.uniqueClicks += row.uniqueClicks;
      return acc;
    },
    { totalClicks: 0, uniqueClicks: 0 }
  );

  return {
    url: {
      id: url.id,
      shortCode: url.shortCode,
      originalUrl: url.originalUrl,
      createdAt: url.createdAt,
      expiresAt: url.expiresAt,
    },
    rangeDays: clampedDays,
    summary,
    daily,
    breakdowns,
  };
}
