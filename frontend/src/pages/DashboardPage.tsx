import { useEffect, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { TrafficChart } from '../components/TrafficChart';
import { BreakdownCard } from '../components/BreakdownCard';
import { urlsApi } from '../lib/api';
import type { OverviewAnalyticsResponse, ShortURL } from '../types/api';

export function DashboardPage() {
  const [overview, setOverview] = useState<OverviewAnalyticsResponse | null>(null);
  const [links, setLinks] = useState<ShortURL[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([urlsApi.overviewAnalytics(30), urlsApi.list()])
      .then(([analytics, result]) => {
        if (active) {
          setOverview(analytics);
          setLinks(result.urls);
        }
      })
      .catch((err: Error) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const chartData = (overview?.daily ?? []).map((point) => ({
    date: new Date(point.date).toLocaleDateString(undefined, { month: 'short', day: '2-digit' }),
    fullDate: new Date(point.date).toLocaleDateString(),
    clicks: point.totalClicks,
    visitors: point.uniqueClicks,
  }));
  const totalClicks = overview?.summary.totalClicks ?? 0;

  return (
    <AppShell brandName="Cue" user={{ name: 'Alex Mercer', subtitle: 'alex@kite.sh', initials: 'AM' }}>
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Links &amp; Analytics</h1>
        <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold tabular-nums">
          {links.length} active links
        </span>
      </div>

      {error && <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {loading ? (
        <div className="grid grid-cols-12 gap-5">
          <div className="col-span-5 h-[410px] animate-pulse rounded-2xl border border-slate-200 bg-white" />
          <div className="col-span-7 h-[410px] animate-pulse rounded-2xl border border-slate-200 bg-white" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">
            <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              <h2 className="text-xl sm:text-[30px] font-semibold font-mono text-slate-900">Overview</h2>
              <div className="relative flex h-48 items-end justify-center">
                <svg viewBox="0 0 260 145" className="absolute top-3 w-full max-w-64" aria-hidden="true">
                  <path d="M20 130 A110 110 0 0 1 240 130" fill="none" stroke="#E2E8F0" strokeWidth="16" strokeLinecap="round" />
                  <path d="M20 130 A110 110 0 0 1 226 78" fill="none" stroke="#2563EB" strokeWidth="16" strokeLinecap="round" />
                </svg>
                <div className="relative mb-2 text-center">
                  <div className="text-3xl font-extrabold tabular-nums text-slate-900">{totalClicks.toLocaleString()}</div>
                  <div className="text-xs text-slate-500">Total Clicks</div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2.5 pt-2">
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="font-bold tabular-nums text-slate-900">{(overview?.summary.uniqueClicks ?? 0).toLocaleString()}</div>
                  <div className="text-[11px] text-slate-500">Unique Visitors</div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="font-bold text-slate-900">—</div>
                  <div className="text-[11px] text-slate-500">Cache Hit Rate</div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="font-bold text-slate-900">—</div>
                  <div className="text-[11px] text-slate-500">Avg. Edge Redirect</div>
                </div>
              </div>
            </section>
            <div className="lg:col-span-7"><TrafficChart data={chartData} showTimeToggle darkTooltip /></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-5">
              <h2 className="text-[15px] font-semibold mb-3.5">Recent Shortened Links</h2>
              {links.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead className="bg-slate-50 text-slate-500"><tr>{['Short Link', 'Destination', 'Expires', 'Clicks', 'Unique'].map((head) => <th key={head} className="px-3 py-2.5">{head}</th>)}</tr></thead>
                    <tbody className="divide-y divide-slate-100">
                      {links.slice(0, 5).map((link) => (
                        <tr key={link.id}>
                          <td className="px-3 py-3 font-semibold text-blue-600">{link.shortURL}</td>
                          <td className="max-w-xs truncate px-3 py-3 text-slate-600">{link.originalUrl}</td>
                          <td className="px-3 py-3 text-slate-500">{link.expiresAt ? new Date(link.expiresAt).toLocaleDateString() : 'Never'}</td>
                          <td className="px-3 py-3 tabular-nums">{link.totalClicks.toLocaleString()}</td>
                          <td className="px-3 py-3 tabular-nums">{link.uniqueClicks.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p className="py-10 text-center text-sm text-slate-400">No links created yet.</p>}
            </section>
            <div className="lg:col-span-4">
              <BreakdownCard title="Top Breakdowns" items={overview?.breakdowns.countries ?? []} />
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
}
