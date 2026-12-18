import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Lock } from "lucide-react";
import { BrandLogo } from "../components/BrandLogo";
import { urlsApi } from "../lib/api";

export function UnlockPage() {
  const { shortCode = "" } = useParams<{ shortCode: string }>();
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError(null);
      const res = await urlsApi.unlock(shortCode, password);
      window.location.href = res.originalUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid password");
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 text-zinc-950">
      <div className="mb-6">
        <Link to="/">
          <BrandLogo animateOnMount={false} size={26} />
        </Link>
      </div>

      <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <Lock className="h-5 w-5" />
        </div>
        <h1 className="mt-4 text-base font-bold text-zinc-950">Protected Link (/{shortCode})</h1>
        <p className="mt-1 text-xs text-zinc-500">Enter the password provided by the link creator to continue.</p>

        {error && <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}

        <form onSubmit={handleUnlock} className="mt-4 space-y-3">
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Link password"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting ? "Unlocking..." : "Continue to destination"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
