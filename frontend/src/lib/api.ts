import type { CustomDomain, LinkAnalyticsResponse, OverviewAnalyticsResponse, RoutingRule, ShortURL, User } from "../types/api";

declare global {
  interface ImportMetaEnv {
    readonly VITE_API_URL?: string;
    readonly VITE_REDIRECT_BASE?: string;
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}

export const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:4100/api";
export const REDIRECT_BASE = import.meta.env.VITE_REDIRECT_BASE ?? "http://localhost:4100";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({ message: `Request failed (${res.status})` }));
    throw new ApiError(data.message ?? `Request failed (${res.status})`, res.status);
  }

  return res.json() as Promise<T>;
}

async function rootFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${REDIRECT_BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({ message: `Request failed (${res.status})` }));
    throw new ApiError(data.message ?? `Request failed (${res.status})`, res.status);
  }

  return res.json() as Promise<T>;
}

export const authApi = {
  me: () => apiFetch<{ user: User }>("/auth/me"),
  login: (email: string, password: string) => apiFetch<{ user: User }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  register: (fullName: string, email: string, password: string) =>
    apiFetch<{ user: User }>("/auth/register", { method: "POST", body: JSON.stringify({ fullName, email, password }) }),
  logout: () => apiFetch<{ message: string }>("/auth/logout", { method: "POST", credentials: "include" }),
  forgotPassword: (email: string) => apiFetch<{ message: string }>("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) }),
  resetPassword: (token: string, newPassword: string) =>
    apiFetch<{ message: string }>("/auth/reset-password", { method: "POST", body: JSON.stringify({ token, newPassword }) }),
  verifyEmail: (token: string) =>
    apiFetch<{ message: string }>(`/auth/verify-email?token=${encodeURIComponent(token)}`),
  resendVerification: (email: string) =>
    apiFetch<{ message: string }>("/auth/resend-verification", { method: "POST", body: JSON.stringify({ email }) }),
};

export const urlsApi = {
  list: () => apiFetch<{ urls: ShortURL[] }>("/urls"),
  create: (payload: {
    originalURL: string;
    customCode?: string;
    expiresAt?: string | null;
    password?: string | null;
    routingRules?: RoutingRule[];
    domainId?: number | null;
  }) =>
    apiFetch<{ id: number; shortCode: string; originalURL: string; expiresAt: string | null; shortURL: string }>("/urls", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  remove: (id: number) => apiFetch<{ message: string }>(`/urls/${id}`, { method: "DELETE" }),
  linkAnalytics: (id: number, days = 30) => apiFetch<LinkAnalyticsResponse>(`/urls/${id}/analytics?days=${days}`),
  overviewAnalytics: async (days = 30): Promise<OverviewAnalyticsResponse> => {
    const { urls } = await apiFetch<{ urls: ShortURL[] }>("/urls");
    const analyses = await Promise.all(urls.map((url) => apiFetch<LinkAnalyticsResponse>(`/urls/${url.id}/analytics?days=${days}`)));
    const aggregateBreakdowns = (key: "countries" | "cities" | "browsers" | "devices" | "os" | "referrers") =>
      Object.values(
        analyses.flatMap((analysis) => analysis.breakdowns[key] ?? []).reduce<Record<string, { name: string; clicks: number }>>((acc, item) => {
          acc[item.name] = { name: item.name, clicks: (acc[item.name]?.clicks ?? 0) + item.clicks };
          return acc;
        }, {})
      ).sort((a, b) => b.clicks - a.clicks);

    const dailyMap = new Map<string, { date: string; totalClicks: number; uniqueClicks: number }>();
    analyses.forEach((analysis) => analysis.daily.forEach((point) => {
      const existing = dailyMap.get(point.date);
      dailyMap.set(point.date, {
        date: point.date,
        totalClicks: (existing?.totalClicks ?? 0) + point.totalClicks,
        uniqueClicks: (existing?.uniqueClicks ?? 0) + point.uniqueClicks,
      });
    }));
    const countryNames: Record<string, string> = {
      IN: "India", US: "United States", GB: "United Kingdom", DE: "Germany",
      CA: "Canada", JP: "Japan", AU: "Australia", FR: "France", BR: "Brazil",
    };
    const countries = aggregateBreakdowns("countries").map((item) => ({
      ...item,
      name: countryNames[item.name] ?? item.name,
    }));
    const breakdowns = {
      countries,
      cities: aggregateBreakdowns("cities"),
      browsers: aggregateBreakdowns("browsers"),
      devices: aggregateBreakdowns("devices"),
      os: aggregateBreakdowns("os"),
      referrers: aggregateBreakdowns("referrers"),
    };
    return {
      rangeDays: days,
      summary: {
        totalClicks: analyses.reduce((sum, analysis) => sum + analysis.summary.totalClicks, 0),
        uniqueClicks: analyses.reduce((sum, analysis) => sum + analysis.summary.uniqueClicks, 0),
        linksTracked: urls.length,
        countriesCount: breakdowns.countries.length,
      },
      daily: [...dailyMap.values()].sort((a, b) => a.date.localeCompare(b.date)),
      breakdowns,
    };
  },
  unlock: (shortCode: string, password: string) =>
    rootFetch<{ originalUrl: string }>(`/${shortCode}/unlock`, { method: "POST", body: JSON.stringify({ password }) }),
};

export const domainsApi = {
  list: () => apiFetch<{ domains: CustomDomain[] }>("/domains"),
  add: (domain: string) => apiFetch<{ domain: CustomDomain }>("/domains", { method: "POST", body: JSON.stringify({ domain }) }),
  verify: (id: number) => apiFetch<{ domain: CustomDomain }>(`/domains/${id}/verify`, { method: "POST" }),
  remove: (id: number) => apiFetch<{ message: string }>(`/domains/${id}`, { method: "DELETE" }),
};
