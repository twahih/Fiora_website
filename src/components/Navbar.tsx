/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BRAND_ASSETS } from '../data/fioraContent.ts';
import { ContactPrefill, RouteId } from '../types/index.ts';
import { trackEvent } from '../lib/analytics.ts';

interface NavbarProps {
  currentRoute: RouteId;
  onNavigate: (route: RouteId, opts?: { prefill?: ContactPrefill }) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentRoute, onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: RouteId; label: string }[] = [
    { id: 'approach', label: 'Approach' },
    { id: 'strata', label: 'Strata' },
    { id: 'iris', label: 'Iris' },
    { id: 'insights', label: 'Insights' },
    { id: 'about', label: 'About' },
  ];

  const handleNav = (route: RouteId, prefill?: ContactPrefill) => {
    setMobileMenuOpen(false);
    if (route === 'contact') {
      trackEvent('cta_clicked', { label: 'Talk to FIORA', location: 'header' });
    }
    onNavigate(route, prefill ? { prefill } : undefined);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0A121F]/90 backdrop-blur-md border-b border-[#EEF3F8]/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: FIORA Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC] rounded py-1"
          aria-label="FIORA Home"
        >
          <img
            src={BRAND_ASSETS.wordmarkWhite}
            alt="FIORA"
            referrerPolicy="no-referrer"
            className="h-6 w-auto object-contain"
          />
        </button>

        {/* Zone 2: Minimal Single-Line Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-xs font-medium tracking-wide"
        >
          {navItems.map((item) => {
            const active = currentRoute === item.id;
            const underlineColor =
              item.id === 'strata'
                ? 'border-[#E59A38]'
                : item.id === 'iris'
                ? 'border-[#0DD3BC]'
                : 'border-[#EEF3F8]';
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleNav(item.id)}
                className={`whitespace-nowrap shrink-0 transition-colors py-1 border-b focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC] rounded-sm ${
                  active
                    ? `text-[#EEF3F8] ${underlineColor}`
                    : 'text-[#93A7C1] border-transparent hover:text-[#EEF3F8] hover:border-[#EEF3F8]/30'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Quiet Persistent Action */}
        <div className="hidden md:flex items-center shrink-0">
          <button
            type="button"
            onClick={() =>
              handleNav('contact', {
                product:
                  currentRoute === 'strata'
                    ? 'strata'
                    : currentRoute === 'iris'
                    ? 'iris'
                    : 'not_sure',
              })
            }
            className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC] ${
              currentRoute === 'contact'
                ? 'bg-[#EEF3F8] text-[#0A121F] border-[#EEF3F8]'
                : 'bg-[#EEF3F8]/8 text-[#EEF3F8] border-[#EEF3F8]/18 hover:bg-[#EEF3F8]/14'
            }`}
          >
            Talk to FIORA
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-[#93A7C1] hover:text-[#EEF3F8] rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC]"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[#EEF3F8]/10 bg-[#0F1929] px-5 py-4 space-y-1.5">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`block w-full text-left px-3 py-2.5 text-sm rounded-lg ${
              currentRoute === 'home' ? 'text-[#EEF3F8] bg-white/8' : 'text-[#93A7C1]'
            }`}
          >
            FIORA
          </button>
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`block w-full text-left px-3 py-2.5 text-sm rounded-lg ${
                currentRoute === item.id ? 'text-[#EEF3F8] bg-white/8' : 'text-[#93A7C1]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() =>
              handleNav('contact', {
                product:
                  currentRoute === 'strata'
                    ? 'strata'
                    : currentRoute === 'iris'
                    ? 'iris'
                    : 'not_sure',
              })
            }
            className="block w-full text-left px-3 py-2.5 text-sm font-medium rounded-lg text-[#0DD3BC] bg-[#0DD3BC]/10 mt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC]"
          >
            Talk to FIORA
          </button>
        </div>
      )}
    </header>
  );
};
