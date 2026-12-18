import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  Link2,
  BarChart2,
  Globe,
} from 'lucide-react';
import { motion } from 'framer-motion';

export interface NavItem {
  label: string;
  to: string;
  icon: React.ElementType;
}

export interface LiquidNavItem {
  id: string;
  label: string;
  href: string;
}

const DEFAULT_NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: Home },
  { label: 'Links', to: '/links', icon: Link2 },
  { label: 'Analytics', to: '/analytics', icon: BarChart2 },
  { label: 'Custom Domains', to: '/domains', icon: Globe },
];

interface LiquidNavProps {
  items?: NavItem[] | LiquidNavItem[];
  activeId?: string;
  onSelect?: (item: LiquidNavItem) => void;
}

export const LiquidNav: React.FC<LiquidNavProps> = ({ items = DEFAULT_NAV_ITEMS, activeId, onSelect }) => {
  if (onSelect && items.length && 'id' in items[0]) {
    const landingItems = items as LiquidNavItem[];
    return (
      <nav className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
        {landingItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item)}
            className={`relative rounded-lg px-3 py-1.5 text-sm font-medium ${activeId === item.id ? 'text-blue-600' : 'text-slate-600 hover:text-slate-900'}`}
          >
            {activeId === item.id && (
              <motion.span layoutId="landing-liquid-pill" className="absolute inset-0 rounded-lg bg-blue-50" transition={{ type: 'spring', stiffness: 380, damping: 30, mass: 0.8 }} />
            )}
            <span className="relative z-10">{item.label}</span>
          </button>
        ))}
      </nav>
    );
  }

  const appItems = items as NavItem[];
  return (
    <nav className="flex flex-col gap-1 px-3">
      {appItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-blue-50/90 text-blue-600 font-semibold shadow-[inset_0_0_0_1px_rgba(37,99,235,0.12)]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <>
                    <motion.span
                      layoutId="liquid-nav-pill"
                      className="absolute inset-0 rounded-xl bg-blue-50/90"
                      transition={{ type: 'spring', stiffness: 380, damping: 30, mass: 0.8 }}
                    />
                    <motion.span
                      layoutId="liquid-nav-accent"
                      className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-blue-600"
                      transition={{ type: 'spring', stiffness: 380, damping: 30, mass: 0.8 }}
                    />
                  </>
                )}
                <motion.div
                  className="relative z-10 flex items-center gap-3"
                  whileHover={{ scale: 1.025 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                >
                  <Icon
                    className={`w-[18px] h-[18px] transition-colors ${
                      isActive
                        ? 'text-blue-600 stroke-[2.2]'
                        : 'text-slate-500 group-hover:text-slate-800 stroke-[1.8]'
                    }`}
                  />
                  <span>{item.label}</span>
                </motion.div>
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
};