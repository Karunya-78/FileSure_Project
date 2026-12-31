import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Menu, X, Compass, Home, Info } from 'lucide-react';
import { formatCount } from '../utils/formatters';

interface NavbarProps {
  totalIndexed: number;
  activeView: 'search' | 'about';
  onSelectHome: () => void;
  onExploreCompanies: () => void;
  onOpenAbout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  totalIndexed,
  activeView,
  onSelectHome,
  onExploreCompanies,
  onOpenAbout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      active: activeView === 'search',
      onClick: () => {
        setMobileMenuOpen(false);
        onSelectHome();
      },
    },
    {
      id: 'explore',
      label: 'Explore Companies',
      icon: Compass,
      active: false,
      onClick: () => {
        setMobileMenuOpen(false);
        onExploreCompanies();
      },
    },
    {
      id: 'about',
      label: 'About',
      icon: Info,
      active: activeView === 'about',
      onClick: () => {
        setMobileMenuOpen(false);
        onOpenAbout();
      },
    },
  ];

  return (
    <div className="sticky top-0 z-40 px-3 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
      <header className="glass-nav pointer-events-auto mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 rounded-2xl px-4 sm:px-6">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={onSelectHome}
          className="flex items-center gap-3 text-left group shrink-0"
          aria-label="FileSure – Intelligent Company Discovery Platform"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#477BFF] via-[#3A68E8] to-[#00D9FF] text-white shadow-[0_0_20px_rgba(71,123,255,0.45)] transition-transform duration-200 group-hover:scale-105">
            <ShieldCheck className="h-5 w-5" strokeWidth={2.2} />
            <span className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/30" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[16px] font-bold tracking-tight text-white">
              File<span className="text-gradient-cyan">Sure</span>
            </span>
            <span className="mt-0.5 text-[10px] font-medium tracking-[0.14em] text-[#9AA9C5] uppercase">
              Intelligence
            </span>
          </span>
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`relative rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                item.active
                  ? 'text-white'
                  : 'text-[#9AA9C5] hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              {item.active && (
                <motion.span
                  layoutId="filesure-nav-pill"
                  className="absolute inset-0 rounded-xl border border-[#477BFF]/35 bg-[#477BFF]/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative z-10">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Right: Dataset Status Indicator + Mobile Menu Toggle */}
        <div className="flex items-center gap-2.5">
          <div
            className="inline-flex items-center gap-2 rounded-full border border-[#00D9FF]/25 bg-[#101A32]/80 px-3 py-1.5 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
            title="Live count of verified company records indexed from CSV"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00D9FF] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#00D9FF]" />
            </span>
            <span className="tabular-nums font-semibold">
              {totalIndexed > 0 ? formatCount(totalIndexed) : '—'}
            </span>
            <span className="hidden sm:inline text-[#9AA9C5]">indexed</span>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex md:hidden h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#9AA9C5] hover:text-white hover:bg-white/10 transition-colors"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </header>

      {/* Mobile Floating Dropdown Nav */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Mobile navigation"
            className="glass-nav pointer-events-auto md:hidden mt-2 mx-auto max-w-7xl rounded-2xl p-2 space-y-1"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    item.active
                      ? 'bg-[#477BFF]/20 text-white border border-[#477BFF]/35'
                      : 'text-[#9AA9C5] hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 text-[#00D9FF]" />
                  {item.label}
                </button>
              );
            })}
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
};
