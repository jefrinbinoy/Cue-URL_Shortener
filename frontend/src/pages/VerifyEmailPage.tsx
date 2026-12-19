import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BrandLogo } from "../components/BrandLogo";
import { authApi } from "../lib/api";

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Verifying your email...");

  useEffect(() => {
    const token = searchParams.get("token") ?? "";
    authApi.verifyEmail(token)
      .then((res) => {
        setStatus("success");
        setMessage(res.message);
      })
      .catch((error) => {
        setStatus("error");
        setMessage(error instanceof Error ? error.message : "Verification failed");
      });
  }, [searchParams]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center">
        <BrandLogo animateOnMount={false} size={28} />
        <p className={`mt-5 text-sm ${status === "error" ? "text-red-600" : "text-slate-700"}`}>{message}</p>
        {status !== "loading" && <Link to="/login" className="mt-5 inline-block text-sm font-medium text-blue-600 hover:underline">Go to log in</Link>}
      </div>
    </main>
  );
}
