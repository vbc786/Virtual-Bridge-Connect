import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { RouteView } from '../types';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  activeView: RouteView;
  onNavigate: (view: RouteView) => void;
}

const NAV_LINKS: Array<{ view: RouteView; label: string }> = [
  { view: 'services', label: 'Services' },
  { view: 'stacks', label: 'Tech Stacks' },
  { view: 'mobility', label: 'Mobility & ERP' },
  { view: 'integration', label: 'Integration' },
  { view: 'marketing', label: 'Growth & SEO' },
];

export const Navbar: React.FC<NavbarProps> = ({ activeView, onNavigate }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (view: RouteView) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  const solidHeader = scrolled || activeView !== 'home' || mobileOpen;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-[background-color,border-color] duration-200 no-print ${
        solidHeader
          ? 'bg-[rgba(3,7,6,0.94)] border-b border-[rgba(0,255,102,0.18)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 min-h-[88px] py-3 flex items-center justify-between gap-6">
        {/* Zone 1: Official Circular Logo + Typography */}
        <BrandLogo variant="header" onClick={() => handleLinkClick('home')} />

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const isActive = activeView === link.view;
            return (
              <button
                key={link.view}
                type="button"
                onClick={() => handleLinkClick(link.view)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 transition-colors duration-180 cursor-pointer border-b-2 ${
                  isActive
                    ? 'text-[#00FF66] border-[#00FF66]'
                    : 'text-[#CBD5E1] hover:text-[#F8FAFC] border-transparent'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action CTA */}
        <div className="hidden lg:flex items-center shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('contact')}
            className="vbc-btn-primary px-5 py-2.5 text-sm rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            Contact Us
          </button>
        </div>

        {/* Mobile menu trigger (>= 44px touch target) */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#E2E8F0] hover:text-[#00FF66] border border-[rgba(0,255,102,0.22)] bg-[#080F0C] cursor-pointer"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile slide-down drawer */}
      {mobileOpen && (
        <nav
          className="lg:hidden bg-[#060C0A] border-t border-[rgba(0,255,102,0.16)] px-5 py-4 flex flex-col gap-1"
          aria-label="Mobile navigation"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeView === link.view;
            return (
              <button
                key={link.view}
                type="button"
                onClick={() => handleLinkClick(link.view)}
                className={`w-full text-left py-3 px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#00FF66]/10 text-[#00FF66]'
                    : 'text-[#CBD5E1] hover:text-[#F8FAFC] hover:bg-white/5'
                }`}
              >
                {link.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleLinkClick('contact')}
            className="vbc-btn-primary mt-2 w-full py-3.5 px-4 rounded-lg text-sm text-center cursor-pointer"
          >
            Contact Us
          </button>
        </nav>
      )}
    </header>
  );
};
