import { useNavigate } from "react-router-dom";
import { LogOut, Shield } from "lucide-react";
import { AppShell } from "../components/AppShell";
import { useAuth } from "../context/AuthContext";
import { API_BASE, REDIRECT_BASE } from "../lib/api";

export function SettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-950">Settings</h1>
          <p className="text-xs text-zinc-500">Manage your account details, active Redis session, and backend endpoints.</p>
        </div>

        <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-sm font-semibold text-zinc-950">Account Profile</h2>
          <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
            <div>
              <p className="text-zinc-500">Full Name</p>
              <p className="mt-1 font-medium text-zinc-950">{user?.fullName || "—"}</p>
            </div>
            <div>
              <p className="text-zinc-500">Email Address</p>
              <p className="mt-1 font-medium text-zinc-950">{user?.email}</p>
            </div>
            <div>
              <p className="text-zinc-500">Member Since</p>
              <p className="mt-1 font-medium text-zinc-950">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}
              </p>
            </div>
            <div>
              <p className="text-zinc-500">Authentication</p>
              <p className="mt-1 inline-flex items-center gap-1 font-medium text-emerald-700">
                <Shield className="h-3.5 w-3.5" /> HttpOnly Redis Session Cookie
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-6 text-xs">
          <h2 className="text-sm font-semibold text-zinc-950">Instance Configuration</h2>
          <div className="flex justify-between border-b border-zinc-100 pb-2">
            <span className="text-zinc-500">Short Redirect Origin</span>
            <span className="font-mono text-zinc-900">{REDIRECT_BASE}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500">API Base URL</span>
            <span className="font-mono text-zinc-900">{API_BASE}</span>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-6">
          <div>
            <h2 className="text-sm font-semibold text-zinc-950">Active Session</h2>
            <p className="text-xs text-zinc-500">Invalidate your current Redis session and clear the HttpOnly cookie.</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </div>
    </AppShell>
  );
}
