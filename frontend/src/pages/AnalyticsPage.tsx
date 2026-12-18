import { useEffect, useMemo, useState } from 'react';
import { Calendar, Link2, MousePointerClick, Users, Globe, Search } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { TrafficChart } from '../components/TrafficChart';
import { BreakdownCard } from '../components/BreakdownCard';
import { urlsApi } from '../lib/api';
import type { OverviewAnalyticsResponse, ShortURL } from '../types/api';

const fmt = (n: number) => n.toLocaleString();
export function AnalyticsPage() {
  const [days, setDays] = useState(30);
  const [query, setQuery] = useState('');
  const [overview, setOverview] = useState<OverviewAnalyticsResponse | null>(null);
  const [links, setLinks] = useState<ShortURL[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    Promise.all([urlsApi.overviewAnalytics(days), urlsApi.list()]).then(([a, b]) => {
      if (active) { setOverview(a); setLinks(b.urls); }
    }).catch((e: Error) => { if (active) setError(e.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [days]);
  const filtered = useMemo(() => links.filter(l => `${l.shortCode} ${l.originalUrl}`.toLowerCase().includes(query.toLowerCase())), [links, query]);
  const kpis = overview ? [
    ['Total clicks', overview.summary.totalClicks, MousePointerClick], ['Unique visitors', overview.summary.uniqueClicks, Users],
    ['Countries', overview.summary.countriesCount, Globe], ['Links tracked', overview.summary.linksTracked, Link2],
  ] as const : [];
  const chartData = (overview?.daily ?? []).map(d => ({ date: new Date(d.date).toLocaleDateString(undefined, { month: 'short', day: '2-digit' }), fullDate: new Date(d.date).toLocaleDateString(), clicks: d.totalClicks, visitors: d.uniqueClicks }));
  return <AppShell><div className="space-y-5">
    <header className="flex flex-wrap justify-between gap-4 items-end"><div><h1 className="text-2xl font-bold tracking-tight">Analytics</h1><p className="text-sm text-slate-500 mt-1">Understand how your links are performing.</p></div>
      <div className="flex flex-wrap gap-2"><label className="relative"><Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search links or destinations..." className="pl-9 pr-3 py-2 w-64 rounded-xl border border-slate-200 bg-white text-sm"/></label>
        <label className="flex gap-2 items-center rounded-xl border border-slate-200 bg-white px-3 text-sm"><Calendar size={16}/><select value={days} onChange={e=>setDays(Number(e.target.value))} className="py-2 bg-transparent outline-none"><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option></select></label>
      </div></header>
    {error && <div role="alert" className="rounded-xl bg-red-50 text-red-700 p-4 text-sm">{error}</div>}
    {loading ? <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">{[1,2,3,4].map(n=><div key={n} className="h-32 animate-pulse rounded-2xl bg-white border border-slate-200"/>)}</div> : overview && <>
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">{kpis.map(([label,value,Icon])=><article key={label} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm"><span className="inline-flex p-2.5 rounded-xl bg-blue-50 text-blue-600"><Icon size={19}/></span><p className="mt-3 text-sm text-slate-500">{label}</p><p className="text-2xl font-bold tabular-nums">{fmt(value)}</p></article>)}</section>
      <TrafficChart data={chartData}/>
      <section className="grid lg:grid-cols-2 gap-5">{(['countries','referrers','browsers','devices','os'] as const).map(key=><BreakdownCard key={key} title={key === 'os' ? 'Operating systems' : key[0].toUpperCase()+key.slice(1)} items={overview.breakdowns[key] ?? []}/>)}</section>
      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm"><h2 className="font-semibold mb-4">Recent link activity</h2>{filtered.length ? <div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="text-xs uppercase text-slate-500 border-b"><tr>{['Short link','Destination','Clicks','Unique visitors','Created'].map(x=><th className="py-3 px-2" key={x}>{x}</th>)}</tr></thead><tbody className="divide-y">{filtered.map(l=><tr key={l.id}><td className="py-3 px-2 text-blue-600">{l.customDomain ?? location.host}/{l.shortCode}</td><td className="py-3 px-2 max-w-xs truncate">{l.originalUrl}</td><td className="py-3 px-2 tabular-nums">{fmt(l.totalClicks)}</td><td className="py-3 px-2 tabular-nums">{fmt(l.uniqueClicks)}</td><td className="py-3 px-2">{new Date(l.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div> : <p className="py-8 text-center text-sm text-slate-500">No matching links.</p>}</section>
    </>}
  </div></AppShell>;
}
