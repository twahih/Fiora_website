/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ArrowRight, PlayCircle } from 'lucide-react';
import { ANALYTICAL_DIMENSIONS, FIORA_IDENTITY } from '../data/fioraContent.ts';
import { ContactPrefill, ProductPerspective, RouteId } from '../types/index.ts';
import { HonestyTag } from './HonestyTag.tsx';
import {
  DimensionId,
  DimensionMode,
  DimensionVisual,
} from './DimensionLabVisuals.tsx';

interface ApproachPageProps {
  onNavigate: (
    route: RouteId,
    opts?: { perspective?: ProductPerspective; prefill?: ContactPrefill }
  ) => void;
}

export const ApproachPage: React.FC<ApproachPageProps> = ({ onNavigate }) => {
  const [globalMode, setGlobalMode] = useState<DimensionMode>('strata');
  const [perDimMode, setPerDimMode] = useState<Partial<Record<DimensionId, DimensionMode>>>({});
  const [activeId, setActiveId] = useState<DimensionId>('observe');

  const getDimMode = (id: DimensionId): DimensionMode => perDimMode[id] || globalMode;

  const handleGlobalMode = (next: DimensionMode) => {
    setGlobalMode(next);
    setPerDimMode({});
  };

  const handleDimMode = (id: DimensionId, next: DimensionMode) => {
    setPerDimMode((prev) => ({ ...prev, [id]: next }));
  };

  const jumpToDimension = (id: DimensionId) => {
    setActiveId(id);
    const el = document.getElementById(`dim-${id}`);
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <div className="relative bg-[#0A121F] text-[#EEF3F8] py-16 sm:py-20 overflow-hidden">
      {/* Subtle atmospheric glow orbs */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#E59A38]/8 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-24 w-[28rem] h-[28rem] rounded-full bg-[#0DD3BC]/8 blur-3xl" />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 space-y-14">
        {/* Hero Heading + Global Lens Switch */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs text-[#93A7C1] uppercase tracking-wider">
                Approach · Interactive Systems Spine
              </span>
              <HonestyTag status="module" />
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#EEF3F8] text-balance leading-[1.06]">
              {FIORA_IDENTITY.beyondDashboards}
            </h1>
            <p className="text-sm sm:text-base text-[#B5C6DC] leading-relaxed max-w-2xl">
              {FIORA_IDENTITY.beyondDashboardsNote}
            </p>
          </div>

          <div className="shrink-0 space-y-2">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#93A7C1]">
              Switch all interactive visuals
            </div>
            <div
              role="group"
              aria-label="Global product lens for all five dimensions"
              className="inline-flex p-1 rounded-xl bg-[#0F1929] border border-[#EEF3F8]/14"
            >
              <button
                type="button"
                onClick={() => handleGlobalMode('strata')}
                aria-pressed={globalMode === 'strata'}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E59A38] ${
                  globalMode === 'strata'
                    ? 'bg-[#E59A38] text-[#1A1004]'
                    : 'text-[#93A7C1] hover:text-[#EEF3F8]'
                }`}
              >
                FIORA Strata
              </button>
              <button
                type="button"
                onClick={() => handleGlobalMode('iris')}
                aria-pressed={globalMode === 'iris'}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC] ${
                  globalMode === 'iris'
                    ? 'bg-[#0DD3BC] text-[#06181A]'
                    : 'text-[#93A7C1] hover:text-[#EEF3F8]'
                }`}
              >
                FIORA Iris
              </button>
            </div>
          </div>
        </div>

        {/* Interactive 5-Step Animated Pipeline Navigation Bar */}
        <div className="relative rounded-2xl bg-[#0F1929]/80 backdrop-blur-md border border-[#EEF3F8]/12 p-3 sm:p-4">
          <div className="hidden lg:block absolute left-10 right-10 top-1/2 -translate-y-1/2 h-px bg-gradient-to-r from-[#0DD3BC]/40 via-[#EEF3F8]/20 to-[#E59A38]/40 pointer-events-none" />
          <div className="relative grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {ANALYTICAL_DIMENSIONS.map((dim) => {
              const id = dim.id as DimensionId;
              const isActive = activeId === id;
              return (
                <button
                  key={dim.id}
                  type="button"
                  onClick={() => jumpToDimension(id)}
                  className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-1.5 backdrop-blur-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC] ${
                    isActive
                      ? 'bg-[#172842] border-[#EEF3F8]/40 shadow-[0_8px_28px_rgba(3,7,14,0.45)]'
                      : 'bg-[#0A121F]/90 border-[#EEF3F8]/10 hover:border-[#EEF3F8]/28'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-mono text-[11px] text-[#93A7C1] tabular-nums">
                      {dim.index}
                    </span>
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        dim.status === 'live'
                          ? 'bg-[#0DD3BC]'
                          : dim.status === 'active'
                          ? 'bg-[#E59A38]'
                          : 'bg-[#93A7C1]'
                      }`}
                    />
                  </div>
                  <div className="text-sm font-semibold text-[#EEF3F8] flex items-center justify-between gap-1">
                    {dim.title}
                    <PlayCircle className="w-3.5 h-3.5 text-[#93A7C1]/70 shrink-0" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Five Expanded Interactive Visual Bands */}
        <div className="space-y-10">
          {ANALYTICAL_DIMENSIONS.map((dim) => {
            const id = dim.id as DimensionId;
            const currentMode = getDimMode(id);
            const isStrata = currentMode === 'strata';
            return (
              <section
                key={dim.id}
                id={`dim-${dim.id}`}
                onMouseEnter={() => setActiveId(id)}
                className="scroll-mt-24 rounded-3xl bg-[#0C1626]/82 backdrop-blur-md border border-[#EEF3F8]/12 p-5 sm:p-8 transition-colors hover:border-[#EEF3F8]/24"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* Left: Editorial Spine + Clickable Strata / Iris lens cards */}
                  <div className="lg:col-span-5 space-y-5">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-xs text-[#93A7C1] tabular-nums">
                          {dim.index}
                        </span>
                        <HonestyTag status={dim.status} />
                      </div>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#EEF3F8]">
                        {dim.title}
                      </h2>
                      <p className="text-sm text-[#B5C6DC] leading-relaxed">
                        {dim.summary}
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <button
                        type="button"
                        onClick={() => handleDimMode(id, 'strata')}
                        aria-pressed={isStrata}
                        className={`w-full text-left p-4 rounded-2xl border transition-all space-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E59A38] ${
                          isStrata
                            ? 'bg-[#E59A38]/12 border-[#E59A38]/55 shadow-[0_0_24px_rgba(229,154,56,0.12)]'
                            : 'bg-[#0A121F]/70 border-[#EEF3F8]/10 hover:border-[#E59A38]/35'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[#E59A38]">
                            FIORA Strata
                          </span>
                          <span className="font-mono text-[10px] text-[#93A7C1]">
                            {isStrata ? 'Active visual' : 'Preview visual'}
                          </span>
                        </div>
                        <p className="text-xs text-[#D0DCEA] leading-relaxed">
                          {dim.strataNote}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDimMode(id, 'iris')}
                        aria-pressed={!isStrata}
                        className={`w-full text-left p-4 rounded-2xl border transition-all space-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC] ${
                          !isStrata
                            ? 'bg-[#0DD3BC]/12 border-[#0DD3BC]/55 shadow-[0_0_24px_rgba(13,211,188,0.12)]'
                            : 'bg-[#0A121F]/70 border-[#EEF3F8]/10 hover:border-[#0DD3BC]/35'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[#0DD3BC]">
                            FIORA Iris
                          </span>
                          <span className="font-mono text-[10px] text-[#93A7C1]">
                            {!isStrata ? 'Active visual' : 'Preview visual'}
                          </span>
                        </div>
                        <p className="text-xs text-[#D0DCEA] leading-relaxed">
                          {dim.irisNote}
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* Right: Live Interactive Visual Lab */}
                  <div className="lg:col-span-7 rounded-2xl bg-[#0A121F]/90 border border-[#EEF3F8]/12 p-4 sm:p-5">
                    <DimensionVisual
                      dimensionId={id}
                      mode={currentMode}
                      onModeChange={(next) => handleDimMode(id, next)}
                    />
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        {/* Bottom Conversion Strip */}
        <div className="rounded-3xl bg-[#0F1929]/85 border border-[#EEF3F8]/12 p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <div className="font-mono text-xs uppercase tracking-wider text-[#93A7C1]">
              Explore both systems
            </div>
            <h2 className="font-display text-2xl font-bold text-[#EEF3F8]">
              One analytical spine across ledgers and live spaces.
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('strata', { perspective: 'business' })}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#E59A38] text-[#1A1004] hover:bg-[#EDA94D] inline-flex items-center gap-2 transition-colors"
            >
              Explore Strata <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('iris', { perspective: 'business' })}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#0DD3BC] text-[#06181A] hover:bg-[#24E3CE] inline-flex items-center gap-2 transition-colors"
            >
              Explore Iris <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact', { prefill: { product: 'not_sure' } })}
              className="px-4 py-2.5 rounded-xl text-xs font-medium text-[#EEF3F8] border border-[#EEF3F8]/18 hover:bg-white/8 transition-colors"
            >
              Discuss an application
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
