import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight, LogOut, Menu, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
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
  const { user: account, logout } = useAuth();
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const profileRef = useRef<HTMLDivElement>(null);
  const mobileProfileRef = useRef<HTMLDivElement>(null);
  const profile = account ? { name: account.fullName || account.email, subtitle: account.email, initials: (account.fullName || account.email).slice(0, 2).toUpperCase() } : user;

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        profileRef.current && !profileRef.current.contains(event.target as Node) &&
        mobileProfileRef.current && !mobileProfileRef.current.contains(event.target as Node)
      ) {
        setIsProfileOpen(false);
      }
      if (isMobileNavOpen && !(event.target as Element).closest('[data-mobile-nav]')) {
        setIsMobileNavOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsProfileOpen(false);
        setIsMobileNavOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileNavOpen]);

  const handleLogout = async () => {
    setLogoutError('');
    setIsLoggingOut(true);
    try {
      await logout();
      setIsProfileOpen(false);
      navigate('/', { replace: true });
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : 'Unable to sign out. Please try again.');
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F8FAFC] text-slate-900 flex font-sans antialiased">
      <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        <button type="button" aria-label="Open navigation" onClick={() => setIsMobileNavOpen(true)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
          <Menu className="h-5 w-5" />
        </button>
        <BrandLogo name={brandName} size="md" />
        <div ref={mobileProfileRef} className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={isProfileOpen}
            onClick={() => setIsProfileOpen((open) => !open)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            {profile.initials}
          </button>
          {isProfileOpen && (
            <div role="menu" className="absolute right-0 top-11 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
              <div className="border-b border-slate-100 px-3 py-2">
                <div className="truncate text-sm font-semibold">{profile.name}</div>
                <div className="truncate text-xs text-slate-500">{profile.subtitle}</div>
              </div>
              <button type="button" role="menuitem" onClick={handleLogout} disabled={isLoggingOut} className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60">
                <LogOut className="h-4 w-4" />{isLoggingOut ? 'Signing out...' : 'Sign out'}
              </button>
              {logoutError && <p role="alert" className="px-3 pb-2 text-xs text-red-600">{logoutError}</p>}
            </div>
          )}
        </div>
      </header>

      {isMobileNavOpen && (
        <div className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden" onMouseDown={() => setIsMobileNavOpen(false)}>
          <aside data-mobile-nav className="h-full w-[280px] max-w-[85vw] bg-white shadow-xl" onMouseDown={(event) => event.stopPropagation()}>
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
              <BrandLogo name={brandName} size="md" />
              <button type="button" aria-label="Close navigation" onClick={() => setIsMobileNavOpen(false)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div onClick={() => setIsMobileNavOpen(false)} className="mt-2"><LiquidNav /></div>
          </aside>
        </div>
      )}

      {/* Left Sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 bg-white border-r border-slate-200/80 flex-col justify-between sticky top-0 h-screen">
        <div>
          <div className="h-16 px-6 flex items-center">
            <BrandLogo name={brandName} size="md" />
          </div>
          <div className="mt-2">
            <LiquidNav />
          </div>
        </div>

        {/* Bottom Profile Pill */}
        <div ref={profileRef} className="relative p-3">
          {isProfileOpen && (
            <div
              role="menu"
              className="absolute left-3 right-3 bottom-full mb-2 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg transition-all"
            >
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm font-medium text-slate-700 outline-none transition-colors hover:bg-slate-50 focus:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOut className="h-4 w-4 text-slate-500" />
                {isLoggingOut ? 'Signing out...' : 'Sign out'}
              </button>
              {logoutError && (
                <p role="alert" className="px-3 pb-2 text-xs text-red-600">
                  {logoutError}
                </p>
              )}
            </div>
          )}
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={isProfileOpen}
            onClick={() => {
              setLogoutError('');
              setIsProfileOpen((open) => !open);
            }}
            className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 transition-all text-left"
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
            <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${isProfileOpen ? '-rotate-90' : ''}`} />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 w-full px-4 pt-20 pb-6 sm:px-6 lg:px-8 lg:pt-6 lg:max-w-[1440px] mx-auto">
        {children}
      </main>
    </div>
  );
};
