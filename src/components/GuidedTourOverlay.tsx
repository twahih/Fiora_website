/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { GuidedTourStep } from '../types/index.ts';

interface GuidedTourOverlayProps {
  stepIndex: number;
  steps: GuidedTourStep[];
  onSelectStep: (nextIndex: number) => void;
  onExit: () => void;
  onExploreStrata?: () => void;
}

export const GuidedTourOverlay: React.FC<GuidedTourOverlayProps> = ({
  stepIndex,
  steps,
  onSelectStep,
  onExit,
  onExploreStrata,
}) => {
  const safeIndex = Math.max(0, Math.min(steps.length - 1, stepIndex));
  const step = steps[safeIndex];
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === steps.length - 1;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        onExit();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (!isLast) onSelectStep(safeIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (!isFirst) onSelectStep(safeIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isFirst, isLast, onExit, onSelectStep, safeIndex]);

  if (!step) return null;

  return (
    <aside
      role="region"
      aria-label={`Guided universe tour: step ${step.index} of ${steps.length} — ${step.title}`}
      className="fixed bottom-16 left-4 right-4 sm:left-7 sm:right-auto sm:w-[440px] z-30 rounded-2xl border shadow-[0_28px_72px_rgba(3,7,14,0.82)] text-[#EEF3F8] p-5 space-y-3.5"
      style={{
        backgroundColor: 'rgba(10, 18, 31, 0.96)',
        borderColor: `${step.accentHex}55`,
      }}
    >
      {/* Top row: Step number + D1 visual primitive badge + Skip */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-white/8 tabular-nums"
            style={{ color: step.accentHex }}
          >
            {step.index} / 0{steps.length}
          </span>
          <span className="font-mono text-xs uppercase tracking-wider text-[#B5C6DC]">
            {step.primitiveLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={onExit}
          aria-label="Skip guided tour"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#A6B9D1] hover:text-[#EEF3F8] px-2 py-1 rounded-lg hover:bg-white/8 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC]"
        >
          <span>Skip</span>
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Step heading + 2 crisp lines */}
      <div className="space-y-2">
        <h2 className="font-display text-2xl font-bold tracking-tight leading-tight text-[#EEF3F8]">
          {step.title}
        </h2>
        <p className="text-[15px] text-[#D0DCEA] leading-relaxed">{step.line1}</p>
        <p className="text-[15px] text-[#B5C6DC] leading-relaxed">{step.line2}</p>
      </div>

      {/* What you can do hint */}
      <div
        className="p-3 rounded-xl border text-[14px] leading-snug text-[#EEF3F8]"
        style={{
          backgroundColor: 'rgba(7, 13, 23, 0.85)',
          borderColor: `${step.accentHex}38`,
        }}
      >
        {step.whatYouCanDo}
      </div>

      {/* Progress dots + Navigation */}
      <div className="pt-1 flex items-center justify-between gap-3">
        <div
          className="flex items-center gap-1.5"
          role="tablist"
          aria-label="Guided tour steps"
        >
          {steps.map((s, idx) => {
            const active = idx === safeIndex;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Step ${s.index}: ${s.title}`}
                onClick={() => onSelectStep(idx)}
                className="p-1.5 -m-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC]"
              >
                <span
                  className="block h-2 rounded-full transition-all"
                  style={{
                    width: active ? '22px' : '8px',
                    backgroundColor: active ? step.accentHex : 'rgba(181, 198, 220, 0.35)',
                  }}
                />
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => onSelectStep(safeIndex - 1)}
            className="px-3 py-2 rounded-xl border border-[#EEF3F8]/16 text-xs font-medium text-[#CBD8E8] hover:bg-white/8 disabled:opacity-35 inline-flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>

          {isLast ? (
            <button
              type="button"
              onClick={() => {
                onExit();
                onExploreStrata?.();
              }}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0DD3BC] text-[#06181A] hover:bg-[#24E3CE] inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EEF3F8]"
            >
              Open Strata
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelectStep(safeIndex + 1)}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#EEF3F8] text-[#0A121F] hover:bg-white inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC]"
            >
              Next
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
