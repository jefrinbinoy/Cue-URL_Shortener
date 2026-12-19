import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import { BrandLogo } from "../components/BrandLogo";
import { useAuth } from "../context/AuthContext";
import { authApi } from "../lib/api";
import { passwordStrength, validateEmail, validatePassword } from "../lib/validation";

export function AuthPage({ mode }: { mode: "login" | "signup" | "forgot" | "reset" }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>((location.state as { notice?: string } | null)?.notice ?? null);
  const [resendingVerification, setResendingVerification] = useState(false);
  const [resendNotice, setResendNotice] = useState<string | null>(null);

  const isSignup = mode === "signup";
  const isForgot = mode === "forgot";
  const isReset = mode === "reset";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError(null);
      setNotice(null);
      setResendNotice(null);
      if (isSignup) {
        const emailError = validateEmail(email);
        if (emailError) {
          setError(emailError);
          return;
        }
        const passwordError = validatePassword(password);
        if (passwordError) {
          setError(passwordError);
          return;
        }
      }

      if (isForgot) {
        const res = await authApi.forgotPassword(email);
        setNotice(res.message);
        return;
      }

      if (isReset) {
        const token = searchParams.get("token") ?? "";
        const res = await authApi.resetPassword(token, password);
        setNotice(res.message);
        setTimeout(() => navigate("/login"), 1200);
        return;
      }

      if (isSignup) {
        await register(fullName, email, password);
        navigate("/login", { state: { notice: "Registration successful. Check your email to verify your account." } });
        return;
      } else {
        await login(email, password);
      }
      const nextUrl = searchParams.get("next");
      navigate(nextUrl ? `/links?prefill=${encodeURIComponent(nextUrl)}` : "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,#DBEAFE_0%,#FAFAFA_45%,#FAFAFA_100%)] text-zinc-950">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link to="/">
          <BrandLogo animateOnMount={false} size={24} />
        </Link>
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to homepage
        </Link>
      </header>

      <main className="mx-auto flex max-w-md flex-col items-center px-4 pt-8 pb-16">
        <div className="w-full overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
          <div className="h-1.5 w-full bg-blue-600" />
          <div className="p-7">
            <div className="flex flex-col items-center text-center">
              <BrandLogo animateOnMount={false} size={28} />
              <h1 className="mt-3 text-xl font-bold tracking-tight text-zinc-950">
                {isForgot ? "Reset your password" : isReset ? "Set a new password" : isSignup ? "Create your Cue account" : "Welcome to Cue"}
              </h1>
              <p className="mt-1 text-xs text-zinc-500">
                {isForgot
                  ? "Enter your email and we will generate a 15-minute reset link."
                  : isReset
                    ? "Enter a new password (minimum 8 characters)."
                    : isSignup
                      ? "Start shortening and tracking links in seconds."
                      : "The modern, privacy-first URL infrastructure."}
              </p>
            </div>

            {!isForgot && !isReset && (
              <div className="mt-5 grid grid-cols-2 rounded-lg bg-zinc-100 p-1 text-xs font-medium">
                <Link
                  to="/login"
                  className={`rounded-md py-1.5 text-center transition-colors ${!isSignup ? "bg-white text-zinc-950 shadow-2xs" : "text-zinc-500 hover:text-zinc-900"}`}
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className={`rounded-md py-1.5 text-center transition-colors ${isSignup ? "bg-white text-zinc-950 shadow-2xs" : "text-zinc-500 hover:text-zinc-900"}`}
                >
                  Sign up
                </Link>
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
                <p>{error}</p>
                {mode === "login" && error === "Email address is not verified" && (
                  <button
                    type="button"
                    disabled={resendingVerification}
                    onClick={async () => {
                      setResendingVerification(true);
                      setResendNotice(null);
                      try {
                        const res = await authApi.resendVerification(email);
                        setResendNotice(res.message);
                      } catch (resendError) {
                        setResendNotice(resendError instanceof Error ? resendError.message : "Unable to resend verification email.");
                      } finally {
                        setResendingVerification(false);
                      }
                    }}
                    className="mt-2 inline-flex items-center rounded-md border border-red-300 bg-white px-2.5 py-1.5 font-medium text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {resendingVerification ? "Sending..." : "Resend verification email"}
                  </button>
                )}
              </div>
            )}
            {resendNotice && (
              <p className="mt-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-700">
                {resendNotice}
              </p>
            )}
            {notice && <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">{notice}</p>}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {isSignup && (
                <div>
                  <label className="block text-xs font-medium text-zinc-700">Full name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Mercer"
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                  />
                </div>
              )}

              {!isReset && (
                <div>
                  <label className="block text-xs font-medium text-zinc-700">Email address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                  />
                </div>
              )}

              {!isForgot && (
                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-medium text-zinc-700">{isReset ? "New password" : "Password"}</label>
                    {mode === "login" && (
                      <Link to="/forgot-password" className="text-[11px] font-medium text-blue-600 hover:underline">
                        Forgot password?
                      </Link>
                    )}
                  </div>
                  <div className="relative mt-1.5">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={isSignup || isReset ? 12 : 1}
                      maxLength={128}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full rounded-lg border border-zinc-300 px-3 py-2 pr-16 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute inset-y-0 right-2.5 inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-800"
                    >
                      {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                  {isSignup && password.length > 0 && (() => {
                    const strength = passwordStrength(password);
                    const feedback = validatePassword(password) ?? "Your password meets the security requirements.";
                    return (
                      <div className="mt-2">
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
                          <div className={`h-full ${strength.color} transition-all`} style={{ width: `${(strength.score + 1) * 20}%` }} />
                        </div>
                        <p className="mt-1 text-[11px] text-slate-500">{strength.label}: {feedback}</p>
                      </div>
                    );
                  })()}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {submitting
                  ? "Please wait..."
                  : isForgot
                    ? "Send reset link"
                    : isReset
                      ? "Update password"
                      : isSignup
                        ? "Create account"
                        : "Continue"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-zinc-500">
              {isForgot || isReset ? (
                <Link to="/login" className="font-semibold text-blue-600 hover:underline">
                  Back to log in
                </Link>
              ) : isSignup ? (
                <>
                  Already have an account?{" "}
                  <Link to="/login" className="font-semibold text-blue-600 hover:underline">
                    Log in
                  </Link>
                </>
              ) : (
                <>
                  Don&apos;t have an account?{" "}
                  <Link to="/signup" className="font-semibold text-blue-600 hover:underline">
                    Sign up
                  </Link>
                </>
              )}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}