import { useEffect, useState } from "react";
import { CheckCircle2, Clock, Plus, RefreshCw, Trash2 } from "lucide-react";
import { AppShell } from "../components/AppShell";
import { domainsApi } from "../lib/api";
import type { CustomDomain } from "../types/api";

export function DomainsPage() {
  const [domains, setDomains] = useState<CustomDomain[]>([]);
  const [domainInput, setDomainInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDomains = async () => {
    try {
      setLoading(true);
      const res = await domainsApi.list();
      setDomains(res.domains);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load domains");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDomains();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError(null);
      await domainsApi.add(domainInput.trim());
      setDomainInput("");
      await loadDomains();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add domain");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (id: number) => {
    try {
      setError(null);
      await domainsApi.verify(id);
      await loadDomains();
    } catch (err) {
      setError(err instanceof Error ? err.message : "DNS verification failed");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await domainsApi.remove(id);
      await loadDomains();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove domain");
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-950">Custom Domains</h1>
          <p className="text-xs text-zinc-500">Connect branded subdomains and verify ownership with a DNS TXT record.</p>
        </div>

        <form onSubmit={handleAdd} className="flex gap-2 rounded-xl border border-zinc-200 bg-white p-4">
          <input
            type="text"
            required
            value={domainInput}
            onChange={(e) => setDomainInput(e.target.value)}
            placeholder="https://yourdomain.com"
            className="flex-1 rounded-lg border border-zinc-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <Plus className="h-3.5 w-3.5" />
            {submitting ? "Adding..." : "Add Domain"}
          </button>
        </form>

        {error && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-600">{error}</p>}

        {loading ? (
          <p className="text-xs text-zinc-400">Loading domains...</p>
        ) : domains.length === 0 ? (
          <div className="rounded-xl border border-zinc-200 bg-white p-10 text-center text-xs text-zinc-500">
            No custom domains added yet.
          </div>
        ) : (
          <div className="space-y-3">
            {domains.map((d) => (
              <div key={d.id} className="rounded-xl border border-zinc-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-semibold text-zinc-950">{d.domain}</span>
                    {d.verified ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" /> Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700">
                        <Clock className="h-3 w-3" /> Pending DNS TXT
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {!d.verified && (
                      <button
                        type="button"
                        onClick={() => handleVerify(d.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Verify DNS
                      </button>
                    )}
                    <button type="button" onClick={() => handleDelete(d.id)} className="p-1.5 text-zinc-400 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {!d.verified && (
                  <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-xs">
                    <p className="font-medium text-zinc-700">Add this TXT record to your DNS provider:</p>
                    <div className="mt-2 grid grid-cols-1 gap-2 font-mono text-[11px] sm:grid-cols-2">
                      <div>
                        <span className="text-zinc-400">Host / Name: </span>
                        <span className="text-zinc-900">_cue-verify.{d.domain}</span>
                      </div>
                      <div>
                        <span className="text-zinc-400">Value: </span>
                        <span className="text-zinc-900">{d.verificationToken}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
