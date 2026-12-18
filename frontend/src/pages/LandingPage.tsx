import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check, Copy, Link2, ShieldCheck, SlidersHorizontal, Zap } from "lucide-react";
import { BrandLogo } from "../components/BrandLogo";
import { LiquidNav, type LiquidNavItem } from "../components/LiquidNav";
import { BendSection } from "../components/BendSection";
import { useAuth } from "../context/AuthContext";
import { REDIRECT_BASE, urlsApi } from "../lib/api";

const landingNavItems: LiquidNavItem[] = [
  { id: "hero", label: "Shorten", href: "#hero" },
  { id: "features", label: "Features", href: "#features" },
  { id: "architecture", label: "Architecture", href: "#architecture" },
];

export function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState("hero");
  const [urlInput, setUrlInput] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [expiresDays, setExpiresDays] = useState("");
  const [createdResult, setCreatedResult] = useState<{ shortURL: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleNavSelect = (item: LiquidNavItem) => {
    setActiveNav(item.id);
    document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleShorten = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate(`/signup?next=${encodeURIComponent(urlInput)}`);
      return;
    }
    try {
      setSubmitting(true);
      setError(null);
      const expiresAt = expiresDays ? new Date(Date.now() + Number(expiresDays) * 86400 * 1000).toISOString() : null;
      const res = await urlsApi.create({
        originalURL: urlInput.trim(),
        ...(customCode.trim() ? { customCode: customCode.trim() } : {}),
        expiresAt,
      });
      setCreatedResult({ shortURL: res.shortURL });
      setUrlInput("");
      setCustomCode("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to shorten URL");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="min-h-screen text-zinc-950"
      style={{
        backgroundColor: '#FAFBFD',
        backgroundImage: `
          radial-gradient(circle at 20% 20%, rgba(37, 99, 235, 0.06), transparent 45%),
          radial-gradient(circle at 80% 10%, rgba(59, 130, 246, 0.05), transparent 40%),
          linear-gradient(to right, rgba(226, 232, 240, 0.45) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(226, 232, 240, 0.45) 1px, transparent 1px)
        `,
        backgroundSize: '100% 100%, 100% 100%, 36px 36px, 36px 36px',
        backgroundAttachment: 'fixed',
      }}
    >
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-zinc-50/90 backdrop-blur-md">
        <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center px-6 py-4">
          <Link to="/">
            <BrandLogo animateOnMount size={34} />
          </Link>

          <div className="hidden justify-self-center md:block">
            <LiquidNav items={landingNavItems} activeId={activeNav} onSelect={handleNavSelect} />
          </div>

          <div className="flex items-center justify-end gap-3">
            {user ? (
              <Link to="/dashboard" className="rounded-lg bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800">
                Dashboard →
              </Link>
            ) : (
              <>
                <Link to="/login" className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100">
                  Log in
                </Link>
                <Link to="/signup" className="rounded-lg bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800">
                  Start for free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="w-full space-y-10 pb-14 pt-10">
        <BendSection id="hero" activeTransitionKey={activeNav} className="flex min-h-[500px] w-full items-center px-4">
          <div className="w-full text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3.5 py-1 text-xs font-medium text-zinc-700 shadow-2xs">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              Open-Source Redis + PostgreSQL Link Infrastructure
            </span>

            <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight text-blue-600 sm:text-6xl">
              Modern links with privacy-first analytics.
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-base text-zinc-600 sm:text-lg">
              Shorten, alias, and track your links with zero cookie tracking, Redis-cached redirects, and salted IP telemetry.
            </p>

            <form onSubmit={handleShorten} className="mx-auto mt-10 max-w-3xl rounded-2xl border border-zinc-200 bg-white p-2 shadow-sm">
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="flex flex-1 items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5">
                  <Link2 className="h-4 w-4 shrink-0 text-zinc-400" />
                  <input
                    type="url"
                    required
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="Paste long URL..."
                    className="w-full bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
                  />
                </div>

                <div className="flex items-center rounded-xl border border-zinc-200 bg-zinc-50/70 px-3 py-2.5 text-sm">
                  <span className="text-zinc-400">{REDIRECT_BASE.replace(/^https?:\/\//, "")}/</span>
                  <input
                    type="text"
                    maxLength={16}
                    value={customCode}
                    onChange={(e) => setCustomCode(e.target.value)}
                    placeholder="custom-slug"
                    className="w-28 bg-transparent font-medium text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
                  />
                </div>

                <select
                  value={expiresDays}
                  onChange={(e) => setExpiresDays(e.target.value)}
                  className="rounded-xl border border-zinc-200 bg-zinc-50/70 px-3 py-2.5 text-sm text-zinc-700 focus:outline-none"
                >
                  <option value="">Never expires</option>
                  <option value="1">1 day</option>
                  <option value="7">7 days</option>
                  <option value="30">30 days</option>
                </select>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
                >
                  {submitting ? "Creating..." : "Shorten link"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>

            {error && <p className="mx-auto mt-3 max-w-xl text-xs font-medium text-red-600">{error}</p>}

            {createdResult && (
              <div className="mx-auto mt-4 flex max-w-xl items-center justify-between rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-2xs">
                <div className="text-left">
                  <a href={createdResult.shortURL} target="_blank" rel="noreferrer" className="text-sm font-semibold text-zinc-950 hover:underline">
                    {createdResult.shortURL.replace(/^https?:\/\//, "")}
                  </a>
                  <p className="text-xs text-emerald-600">Active · Cached in Redis</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(createdResult.shortURL)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-100"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy link"}
                </button>
              </div>
            )}
          </div>
        </BendSection>

        <BendSection id="features" activeTransitionKey={activeNav} className="w-full px-0 pb-4">
          <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-5 px-8 md:grid-cols-3">
            <div className="rounded-2xl border border-zinc-200 bg-white p-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-zinc-950">
                <Zap className="h-4 w-4 text-zinc-700" />
                Redis-Cached Redirects
              </div>
              <p className="mt-2 text-xs leading-relaxed text-zinc-500">
                Hot short codes resolve directly from Redis with automatic PostgreSQL fallback and asynchronous click logging.
              </p>
              <div className="mt-5 space-y-2 rounded-xl border border-zinc-100 bg-zinc-50 p-3 text-xs">
                <div className="flex justify-between font-medium text-zinc-900">
                  <span>Redis cache hit</span>
                  <span className="tabular-nums">O(1) lookup</span>
                </div>
                <div className="h-1.5 w-1/4 rounded-full bg-zinc-950" />
                <div className="flex justify-between text-zinc-400">
                  <span>Non-blocking telemetry</span>
                  <span>Fire-and-forget</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-zinc-950">
                <ShieldCheck className="h-4 w-4 text-zinc-700" />
                Cookieless Privacy-First Analytics
              </div>
              <p className="mt-2 text-xs leading-relaxed text-zinc-500">
                Track meaningful link performance without invasive cookies or persistent visitor identifiers.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-zinc-950">
                <SlidersHorizontal className="h-4 w-4 text-zinc-700" />
                Flexible Link Controls
              </div>
              <p className="mt-2 text-xs leading-relaxed text-zinc-500">
                Choose custom slugs and expiration windows to keep every shared link organized and under control.
              </p>
            </div>
          </div>
        </BendSection>

        <BendSection id="architecture" activeTransitionKey={activeNav} className="w-full">
          <div className="mx-auto max-w-[1180px] rounded-2xl border border-zinc-200 bg-white p-8 text-center">
            <h2 className="text-2xl font-bold text-zinc-950">Built for fast, reliable redirects</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-zinc-500">
              Redis keeps popular destinations close, PostgreSQL provides durable storage, and click telemetry stays out of the redirect path.
            </p>
          </div>
        </BendSection>
      </main>
    </div>
  );
}

