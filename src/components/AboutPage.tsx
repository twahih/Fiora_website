/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowRight } from 'lucide-react';
import { BRAND_ASSETS, FIORA_BOUNDARIES, FIORA_IDENTITY } from '../data/fioraContent.ts';
import { ContactPrefill, ProductPerspective, RouteId } from '../types/index.ts';

interface AboutPageProps {
  onNavigate: (
    route: RouteId,
    opts?: { perspective?: ProductPerspective; prefill?: ContactPrefill }
  ) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="bg-[#0A121F] text-[#EEF3F8] py-20">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-16">
        <div className="max-w-2xl space-y-4">
          <div className="font-mono text-xs text-[#93A7C1] uppercase tracking-wider">
            About FIORA
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#EEF3F8]">
            {FIORA_IDENTITY.primaryTagline}
          </h1>
          <p className="text-lg font-medium text-[#B5C6DC]">
            {FIORA_IDENTITY.supportingIdea}
          </p>
          <p className="text-sm sm:text-base text-[#93A7C1] leading-relaxed">
            {FIORA_IDENTITY.corporateDefinition}
          </p>
        </div>

        {/* Official Parent Lockup on High-Contrast Light Plate */}
        <div className="p-8 rounded-2xl bg-[#F4F7FB] border border-[#EEF3F8]/15 flex flex-col sm:flex-row items-center justify-between gap-8">
          <img
            src={BRAND_ASSETS.gridLogoFull}
            alt="FIORA — Data / Models / Decisions"
            referrerPolicy="no-referrer"
            className="h-14 sm:h-16 w-auto object-contain"
          />
          <div className="flex items-center gap-6 shrink-0 border-t sm:border-t-0 sm:border-l border-[#C8D4E3] pt-5 sm:pt-0 sm:pl-8">
            <button
              type="button"
              onClick={() => onNavigate('strata', { perspective: 'business' })}
              className="flex flex-col items-center gap-1.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B86D0D] rounded-lg p-1"
            >
              <img
                src={BRAND_ASSETS.strataMark}
                alt="FIORA Strata"
                referrerPolicy="no-referrer"
                className="w-8 h-8 object-contain group-hover:scale-105 transition-transform"
              />
              <span className="text-[11px] font-mono text-[#2A3B52]">Strata</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('iris', { perspective: 'business' })}
              className="flex flex-col items-center gap-1.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A8C7D] rounded-lg p-1"
            >
              <img
                src={BRAND_ASSETS.irisTile}
                alt="FIORA Iris"
                referrerPolicy="no-referrer"
                className="w-8 h-8 object-contain rounded-lg group-hover:scale-105 transition-transform"
              />
              <span className="text-[11px] font-mono text-[#2A3B52]">Iris</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-6 border-t border-[#EEF3F8]/10">
          <div className="md:col-span-4 space-y-2">
            <div className="font-mono text-xs text-[#93A7C1] uppercase tracking-wider">
              Company Focus
            </div>
            <h2 className="font-display text-2xl font-bold text-[#EEF3F8]">
              Advancing what analytics can be.
            </h2>
          </div>

          <div className="md:col-span-8 space-y-3">
            {FIORA_BOUNDARIES.map((line, i) => (
              <div
                key={i}
                className="p-4 rounded-xl bg-[#0F1929] border border-[#EEF3F8]/10 text-sm text-[#B5C6DC]"
              >
                {line}
              </div>
            ))}
          </div>
        </div>

        <div className="pt-8 border-t border-[#EEF3F8]/10 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('approach')}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold text-[#EEF3F8] bg-white/8 hover:bg-white/14 border border-[#EEF3F8]/12 inline-flex items-center gap-2"
          >
            Discover the approach <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#EEF3F8] text-[#0A121F] hover:bg-white"
          >
            Talk to FIORA
          </button>
        </div>
      </div>
    </div>
  );
};
