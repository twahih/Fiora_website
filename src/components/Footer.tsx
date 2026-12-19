/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { BRAND_ASSETS, FIORA_IDENTITY } from '../data/fioraContent.ts';
import { SITE_CONFIG } from '../config/siteConfig.ts';
import { RouteId } from '../types/index.ts';
import { ambientAudio } from '../lib/ambientAudio.ts';
import { trackEvent } from '../lib/analytics.ts';

interface FooterProps {
  onNavigate: (route: RouteId) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const [audioOn, setAudioOn] = useState(false);

  const handleToggleAudio = () => {
    const enabled = ambientAudio.toggle();
    setAudioOn(enabled);
    trackEvent('ambient_audio_toggled', { enabled });
  };

  return (
    <footer className="relative z-10 bg-[#070D17] border-t border-[#EEF3F8]/10 text-[#93A7C1] py-14">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#EEF3F8]/10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={BRAND_ASSETS.gridMark}
                alt="FIORA"
                referrerPolicy="no-referrer"
                className="w-6 h-6 object-contain"
              />
              <img
                src={BRAND_ASSETS.wordmarkWhite}
                alt="FIORA"
                referrerPolicy="no-referrer"
                className="h-5 w-auto object-contain"
              />
            </div>
            <p className="text-xs text-[#EEF3F8] font-medium">
              {FIORA_IDENTITY.primaryTagline}
            </p>
            <p className="text-xs text-[#93A7C1] max-w-sm leading-relaxed">
              {FIORA_IDENTITY.supportingIdea}
            </p>

            {/* Optional Ambient Audio Toggle — Off by default */}
            <button
              type="button"
              onClick={handleToggleAudio}
              aria-pressed={audioOn}
              className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#EEF3F8]/14 bg-[#0F1929] hover:bg-[#142238] text-[11px] font-mono text-[#EEF3F8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC]"
            >
              {audioOn ? <Volume2 className="w-3.5 h-3.5 text-[#0DD3BC]" /> : <VolumeX className="w-3.5 h-3.5 text-[#93A7C1]" />}
              <span>Ambient audio: {audioOn ? 'On' : 'Off'}</span>
            </button>
          </div>

          <div className="md:col-span-2 space-y-2.5 text-xs">
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#93A7C1]/80">
              Company
            </div>
            <div className="flex flex-col items-start gap-2">
              <button type="button" onClick={() => onNavigate('approach')} className="hover:text-[#EEF3F8] transition-colors">
                Approach
              </button>
              <button type="button" onClick={() => onNavigate('insights')} className="hover:text-[#EEF3F8] transition-colors">
                Insights
              </button>
              <button type="button" onClick={() => onNavigate('about')} className="hover:text-[#EEF3F8] transition-colors">
                About
              </button>
              <button type="button" onClick={() => onNavigate('contact')} className="hover:text-[#EEF3F8] transition-colors">
                Contact
              </button>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-xs">
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#93A7C1]/80">
              Products
            </div>
            <div className="flex flex-col items-start gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('strata')}
                className="hover:text-[#E59A38] transition-colors flex items-center gap-2"
              >
                <img src={BRAND_ASSETS.strataMark} alt="" referrerPolicy="no-referrer" className="w-3.5 h-3.5 object-contain" />
                <span>FIORA Strata</span>
                <span className="text-[11px] text-[#93A7C1]/70">&middot; Institutional</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('iris')}
                className="hover:text-[#0DD3BC] transition-colors flex items-center gap-2"
              >
                <img src={BRAND_ASSETS.irisTile} alt="" referrerPolicy="no-referrer" className="w-3.5 h-3.5 object-contain rounded-sm" />
                <span>FIORA Iris</span>
                <span className="text-[11px] text-[#93A7C1]/70">&middot; Physical</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-2 space-y-2.5 text-xs font-mono">
            <div className="text-[11px] uppercase tracking-wider text-[#93A7C1]/80">
              Direct
            </div>
            <div className="flex flex-col items-start gap-2">
              <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="hover:text-[#0DD3BC] transition-colors break-all">
                {SITE_CONFIG.contactEmail}
              </a>
              <a href={`tel:${SITE_CONFIG.contactPhone.replace(/\s+/g, '')}`} className="hover:text-[#0DD3BC] transition-colors">
                {SITE_CONFIG.contactPhone}
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#93A7C1]/80 font-mono">
          <span>&copy; {new Date().getFullYear()} FIORA</span>
          <span>Analytics Company &middot; Complex Real-World Systems</span>
        </div>
      </div>
    </footer>
  );
};
