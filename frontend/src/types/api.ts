export interface User {
  id: number;
  fullName?: string;
  email: string;
  createdAt: string;
}

export interface RoutingRule {
  type: "country" | "device";
  match: string;
  destination: string;
}

export interface CustomDomain {
  id: number;
  domain: string;
  verificationToken: string;
  verified: boolean;
  createdAt: string;
}

export interface ShortURL {
  id: number;
  shortCode: string;
  originalUrl: string;
  shortURL: string;
  domainId?: number | null;
  customDomain?: string | null;
  hasPassword?: boolean;
  routingRules?: RoutingRule[];
  createdAt: string;
  expiresAt: string | null;
  totalClicks: number;
  uniqueClicks: number;
}

export interface BreakdownItem {
  name: string;
  clicks: number;
}

export interface DailyStat {
  date: string;
  totalClicks: number;
  uniqueClicks: number;
}

export interface AnalyticsBreakdowns {
  countries: BreakdownItem[];
  cities?: BreakdownItem[];
  browsers: BreakdownItem[];
  devices: BreakdownItem[];
  os: BreakdownItem[];
  referrers: BreakdownItem[];
}

export interface LinkAnalyticsResponse {
  url: {
    id: number;
    shortCode: string;
    originalUrl: string;
    createdAt: string;
    expiresAt: string | null;
  };
  rangeDays: number;
  summary: { totalClicks: number; uniqueClicks: number };
  daily: DailyStat[];
  breakdowns: AnalyticsBreakdowns;
}

export interface OverviewAnalyticsResponse {
  rangeDays: number;
  summary: {
    totalClicks: number;
    uniqueClicks: number;
    linksTracked: number;
    countriesCount: number;
  };
  daily: DailyStat[];
  breakdowns: AnalyticsBreakdowns;
}
