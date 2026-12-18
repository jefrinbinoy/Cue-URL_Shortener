import React from 'react';
import { ChevronRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { LiquidNav } from './LiquidNav';
import { useAuth } from '../context/AuthContext';

interface AppShellProps {
  children: React.ReactNode;
  brandName?: string;
  user?: {
    name: string;
    subtitle: string;
    initials: string;
  };
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  brandName = 'Cue',
  user = {
    name: 'Jefrin Binoy',
    subtitle: 'Free Plan',
    initials: 'JB',
  },
}) => {
  const { user: account } = useAuth();
  const profile = account ? { name: account.fullName || account.email, subtitle: account.email, initials: (account.fullName || account.email).slice(0, 2).toUpperCase() } : user;
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex font-sans antialiased">
      {/* Left Sidebar */}
      <aside className="w-60 shrink-0 bg-white border-r border-slate-200/80 flex flex-col justify-between sticky top-0 h-screen">
        <div>
          <div className="h-16 px-6 flex items-center">
            <BrandLogo name={brandName} size="md" />
          </div>
          <div className="mt-2">
            <LiquidNav />
          </div>
        </div>

        {/* Bottom Profile Pill */}
        <div className="p-3">
          <button
            type="button"
            className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 transition-colors text-left"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                {profile.initials}
              </div>
              <div className="truncate">
                <div className="text-sm font-semibold text-slate-900 truncate">
                  {profile.name}
                </div>
                <div className="text-xs text-slate-500 truncate">{profile.subtitle}</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 px-8 py-6 max-w-[1440px] mx-auto">
        {children}
      </main>
    </div>
  );
};
