import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BarChart2, Check, Copy, ExternalLink, Lock, Plus, Route, Search, Trash2, X } from "lucide-react";
import { AppShell } from "../components/AppShell";
import { domainsApi, REDIRECT_BASE, urlsApi } from "../lib/api";
import type { CustomDomain, RoutingRule, ShortURL } from "../types/api";

export function MyLinksPage() {
  const [searchParams] = useSearchParams();
  const [links, setLinks] = useState<ShortURL[]>([]);
  const [domains, setDomains] = useState<CustomDomain[]>([]);
  const [originalURL, setOriginalURL] = useState(searchParams.get("prefill") ?? "");
  const [customCode, setCustomCode] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [password, setPassword] = useState("");
  const [domainId, setDomainId] = useState<string>("");
  const [routingRules, setRoutingRules] = useState<RoutingRule[]>([]);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "expired">("all");
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [linksRes, domainsRes] = await Promise.all([
        urlsApi.list(),
        domainsApi.list().catch(() => ({ domains: [] })),
      ]);
      setLinks(linksRes.urls);
      setDomains(domainsRes.domains.filter((d) => d.verified));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load links");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const addRule = () => setRoutingRules((prev) => [...prev, { type: "country", match: "", destination: "" }]);
  const updateRule = (idx: number, patch: Partial<RoutingRule>) =>
    setRoutingRules((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  const removeRule = (idx: number) => setRoutingRules((prev) => prev.filter((_, i) => i !== idx));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setCreating(true);
      setError(null);
      await urlsApi.create({
        originalURL: originalURL.trim(),
        ...(customCode.trim() ? { customCode: customCode.trim() } : {}),
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
        password: password.trim() || null,
        domainId: domainId ? Number(domainId) : null,
        routingRules: routingRules.filter((r) => r.match.trim() && r.destination.trim()),
      });
      setOriginalURL("");
      setCustomCode("");
      setExpiresAt("");
      setPassword("");
      setDomainId("");
      setRoutingRules([]);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create short link");
    } finally {
      setCreating(false);
    }
  };

  const handleCopy = async (item: ShortURL) => {
    await navigator.clipboard.writeText(item.shortURL);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleDelete = async (id: number) => {
    try {
      await urlsApi.remove(id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete link");
    }
  };

  const now = new Date();
  const filtered = links.filter((item) => {
    const matchesSearch =
      item.shortCode.toLowerCase().includes(search.toLowerCase()) ||
      item.originalUrl.toLowerCase().includes(search.toLowerCase());
    const isExpired = Boolean(item.expiresAt && new Date(item.expiresAt) <= now);
    if (statusFilter === "active") return matchesSearch && !isExpired;
    if (statusFilter === "expired") return matchesSearch && isExpired;
    return matchesSearch;
  });

  const selectedDomain = domains.find((d) => String(d.id) === domainId);

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-950">My Links</h1>
            <p className="text-xs text-zinc-500">Create custom short links, password locks, and geo/device routing rules.</p>
          </div>
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
          >
            {showAdvanced ? "Hide Advanced Controls" : "+ Password, Domain & Routing Rules"}
          </button>
        </div>

        <form onSubmit={handleCreate} className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-5">
              <label className="block text-[11px] font-medium text-zinc-500">Destination URL</label>
              <input
                type="url"
                required
                value={originalURL}
                onChange={(e) => setOriginalURL(e.target.value)}
                placeholder="https://example.com"
                className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-[11px] font-medium text-zinc-500">Custom Slug (optional)</label>
              <div className="mt-1 flex items-center rounded-lg border border-zinc-200 px-2.5 py-2 text-xs">
                <span className="truncate text-zinc-400">
                  {selectedDomain ? selectedDomain.domain : REDIRECT_BASE.replace(/^https?:\/\//, "")}/
                </span>
                <input
                  type="text"
                  maxLength={16}
                  value={customCode}
                  onChange={(e) => setCustomCode(e.target.value)}
                  placeholder="launch-q4"
                  className="w-full bg-transparent font-medium focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-medium text-zinc-500">Expires At (optional)</label>
              <input
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-200 px-2.5 py-2 text-xs focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex items-end md:col-span-2">
              <button
                type="submit"
                disabled={creating}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60"
              >
                <Plus className="h-3.5 w-3.5" />
                {creating ? "Creating..." : "Create Link"}
              </button>
            </div>
          </div>

          {showAdvanced && (
            <div className="space-y-4 border-t border-zinc-100 pt-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-medium text-zinc-500">Link Password (optional)</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Leave blank for public redirect"
                    className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-zinc-500">Custom Domain (verified only)</label>
                  <select
                    value={domainId}
                    onChange={(e) => setDomainId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  >
                    <option value="">Default ({REDIRECT_BASE.replace(/^https?:\/\//, "")})</option>
                    {domains.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.domain}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-zinc-600">Geo / Device Conditional Routing Rules</span>
                  <button type="button" onClick={addRule} className="text-xs font-medium text-blue-600 hover:underline">
                    + Add rule
                  </button>
                </div>

                {routingRules.map((rule, idx) => (
                  <div key={idx} className="flex flex-wrap items-center gap-2">
                    <select
                      value={rule.type}
                      onChange={(e) => updateRule(idx, { type: e.target.value as "country" | "device", match: "" })}
                      className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs"
                    >
                      <option value="country">Country (ISO-2)</option>
                      <option value="device">Device Type</option>
                    </select>
                                        {rule.type === "country" ? (
                      <input
                        type="text"
                        maxLength={2}
                        value={rule.match}
                        onChange={(e) => updateRule(idx, { match: e.target.value.toUpperCase() })}
                        placeholder="US / IN"
                        className="w-28 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs uppercase"
                      />
                    ) : (
                      <select
                        value={rule.match}
                        onChange={(e) => updateRule(idx, { match: e.target.value })}
                        className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs"
                      >
                        <option value="">Select device...</option>
                        <option value="mobile">mobile</option>
                        <option value="desktop">desktop</option>
                        <option value="tablet">tablet</option>
                      </select>
                    )}

                    <input
                      type="url"
                      value={rule.destination}
                      onChange={(e) => updateRule(idx, { destination: e.target.value })}
                      placeholder="https://regional-or-mobile-target.com"
                      className="min-w-50 flex-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs"
                    />

                    <button type="button" onClick={() => removeRule(idx)} className="p-1 text-zinc-400 hover:text-red-600">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>

        {error && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-600">{error}</p>}

        <div className="rounded-xl border border-zinc-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-zinc-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by slug or URL..."
                className="w-64 rounded-lg border border-zinc-200 py-1.5 pr-3 pl-8 text-xs focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex gap-1 rounded-lg bg-zinc-100 p-0.5 text-xs font-medium">
              {(["all", "active", "expired"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setStatusFilter(f)}
                  className={`rounded-md px-3 py-1 capitalize ${statusFilter === f ? "bg-white text-zinc-950 shadow-2xs" : "text-zinc-500"}`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <p className="p-8 text-center text-xs text-zinc-400">Loading links...</p>
          ) : filtered.length === 0 ? (
            <p className="p-10 text-center text-xs text-zinc-400">No links match your filter.</p>
          ) : (
            <div className="divide-y divide-zinc-100 text-xs">
              <div className="grid grid-cols-12 bg-zinc-50/70 px-4 py-3 text-[11px] font-medium text-zinc-500">
                <span className="col-span-3">Short Link</span>
                <span className="col-span-4">Destination</span>
                <span className="col-span-2">Controls</span>
                <span className="col-span-1 text-right">Clicks</span>
                <span className="col-span-1 text-right">Unique</span>
                <span className="col-span-1 text-right">Actions</span>
              </div>

              {filtered.map((item) => {
                const expired = Boolean(item.expiresAt && new Date(item.expiresAt) <= now);
                return (
                  <div key={item.id} className="grid grid-cols-12 items-center gap-2 px-4 py-3 hover:bg-zinc-50/70">
                    <div className="col-span-3 flex items-center gap-2 font-semibold text-blue-600">
                      <a href={item.shortURL} target="_blank" rel="noreferrer" className="truncate hover:underline">
                        {item.shortURL.replace(/^https?:\/\//, "")}
                      </a>
                      <button type="button" onClick={() => handleCopy(item)} className="shrink-0 text-zinc-400 hover:text-zinc-700">
                        {copiedId === item.id ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>

                    <p className="col-span-4 truncate text-zinc-600" title={item.originalUrl}>
                      {item.originalUrl}
                    </p>

                    <div className="col-span-2 flex flex-wrap items-center gap-1">
                      {expired ? (
                        <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-600">Expired</span>
                      ) : (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">Active</span>
                      )}
                      {item.hasPassword && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-700">
                          <Lock className="h-2.5 w-2.5" /> Lock
                        </span>
                      )}
                      {(item.routingRules?.length ?? 0) > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] text-blue-600">
                          <Route className="h-2.5 w-2.5" /> {item.routingRules?.length}
                        </span>
                      )}
                    </div>

                    <span className="col-span-1 text-right font-semibold tabular-nums">{item.totalClicks.toLocaleString()}</span>
                    <span className="col-span-1 text-right text-zinc-600 tabular-nums">{item.uniqueClicks.toLocaleString()}</span>

                    <div className="col-span-1 flex items-center justify-end gap-1.5">
                      <Link to={`/analytics/${item.id}`} className="p-1 text-zinc-500 hover:text-blue-600" title="Analytics">
                        <BarChart2 className="h-3.5 w-3.5" />
                      </Link>
                      <a href={item.originalUrl} target="_blank" rel="noreferrer" className="p-1 text-zinc-400 hover:text-zinc-700" title="Open">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <button type="button" onClick={() => handleDelete(item.id)} className="p-1 text-zinc-400 hover:text-red-600" title="Delete">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}

