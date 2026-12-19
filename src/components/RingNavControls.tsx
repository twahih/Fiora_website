/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  X,
} from 'lucide-react';
import {
  RingDepthLevel,
  RingDestination,
  TOTAL_RING_DESTINATIONS,
  getDepthLevel,
  getDestinationByRingIndex,
  getDestinationNeighbors,
} from '../data/navigationRing.ts';

const HINT_STORAGE_KEY = 'fiora_ring_hint_dismissed';

interface RingNavControlsProps {
  currentRingIndex: number;
  currentDepthIndex: number;
  isDragging?: boolean;
  onNavigateStep: (deltaRing: number) => void;
  onNavigateDepth: (deltaDepth: number) => void;
  onSelectRingIndex: (ringIndex: number) => void;
  onSelectDepthIndex: (depthIndex: number) => void;
}

export const RingNavControls: React.FC<RingNavControlsProps> = ({
  currentRingIndex,
  currentDepthIndex,
  isDragging = false,
  onNavigateStep,
  onNavigateDepth,
  onSelectRingIndex,
  onSelectDepthIndex,
}) => {
  const [showHint, setShowHint] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem(HINT_STORAGE_KEY) !== '1';
    } catch {
      return false;
    }
  });

  const dismissHint = () => {
    setShowHint(false);
    try {
      localStorage.setItem(HINT_STORAGE_KEY, '1');
    } catch {
      // ignore storage error
    }
  };

  const currentDest = getDestinationByRingIndex(currentRingIndex);
  const { prev: prevDest, next: nextDest } = getDestinationNeighbors(currentRingIndex);
  const { current: currentDepth, up: upDepth, down: downDepth } = getDepthLevel(
    currentRingIndex,
    currentDepthIndex
  );

  return (
    <>
      {/* ===================================================================
          1. FIRST VISIT INTERACTION HINT
         =================================================================== */}
      {showHint && !isDragging && (
        <aside
          aria-label="Navigation instructions"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-30 pointer-events-auto bg-[#08111D]/95 backdrop-blur-md border border-[#EEF3F8]/20 px-4 py-2.5 rounded-full shadow-2xl flex items-center gap-3 text-sm text-[#EEF3F8] animate-in fade-in slide-in-from-top-2 duration-300"
        >
          <Compass className="w-4 h-4 text-[#0DD3BC] shrink-0" aria-hidden="true" />
          <span className="font-mono text-[13.5px]">
            Drag, scroll or use{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-white/12 text-[#EEF3F8] font-sans text-xs">
              ← →
            </kbd>{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-white/12 text-[#EEF3F8] font-sans text-xs">
              ↑ ↓
            </kbd>{' '}
            to rotate through FIORA
          </span>
          <button
            type="button"
            onClick={dismissHint}
            aria-label="Dismiss navigation hint"
            className="p-1 rounded-full text-[#A6B9D1] hover:text-[#EEF3F8] hover:bg-white/10 transition-colors shrink-0 ml-1"
          >
            <X className="w-4 h-4" />
          </button>
        </aside>
      )}

      {/* ===================================================================
          2. HORIZONTAL RING NAVIGATION ARROWS (Left = Prev, Right = Next)
         =================================================================== */}
      {/* Left Edge: Previous Destination (e.g. at Universe -> "← Strata") */}
      <div className="fixed left-3 top-1/2 -translate-y-1/2 z-20 pointer-events-auto flex items-center">
        <button
          type="button"
          onClick={() => onNavigateStep(-1)}
          aria-label={`Rotate left to ${prevDest.label}`}
          className="group flex items-center gap-2 pl-2.5 pr-3.5 py-2.5 rounded-full bg-[#08111D]/85 hover:bg-[#0E1A2C] active:scale-95 border border-[#EEF3F8]/16 hover:border-[#EEF3F8]/40 text-[#EEF3F8] backdrop-blur-md shadow-xl transition-all min-h-[44px] min-w-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC]"
        >
          <ChevronLeft className="w-5 h-5 text-[#CBD8E8] group-hover:text-white group-hover:-translate-x-0.5 transition-transform" />
          <span className="font-mono text-[14px] font-medium tracking-wide hidden sm:inline text-[#D0DCEA] group-hover:text-white">
            {prevDest.label}
          </span>
        </button>
      </div>

      {/* Right Edge: Next Destination (e.g. at Universe -> "Iris →") */}
      <div className="fixed right-3 top-1/2 -translate-y-1/2 z-20 pointer-events-auto flex items-center">
        <button
          type="button"
          onClick={() => onNavigateStep(1)}
          aria-label={`Rotate right to ${nextDest.label}`}
          className="group flex items-center gap-2 pl-3.5 pr-2.5 py-2.5 rounded-full bg-[#08111D]/85 hover:bg-[#0E1A2C] active:scale-95 border border-[#EEF3F8]/16 hover:border-[#EEF3F8]/40 text-[#EEF3F8] backdrop-blur-md shadow-xl transition-all min-h-[44px] min-w-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC]"
        >
          <span className="font-mono text-[14px] font-medium tracking-wide hidden sm:inline text-[#D0DCEA] group-hover:text-white">
            {nextDest.label}
          </span>
          <ChevronRight className="w-5 h-5 text-[#CBD8E8] group-hover:text-white group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {/* ===================================================================
          3. VERTICAL DEPTH NAVIGATION CHEVRONS (Up / Down)
         =================================================================== */}
      {/* Up Chevron: Navigate to higher level / overview */}
      {upDepth && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
          <button
            type="button"
            onClick={() => onNavigateDepth(-1)}
            aria-label={`Navigate up to ${upDepth.label}`}
            className="group flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#08111D]/85 hover:bg-[#0E1A2C] active:scale-95 border border-[#EEF3F8]/16 hover:border-[#EEF3F8]/35 text-[#CBD8E8] hover:text-white backdrop-blur-md shadow-lg transition-all min-h-[38px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC]"
          >
            <ChevronUp className="w-4 h-4 text-[#A6B9D1] group-hover:-translate-y-0.5 transition-transform" />
            <span className="font-mono text-[13px] tracking-wide">{upDepth.shortLabel}</span>
          </button>
        </div>
      )}

      {/* Down Chevron: Navigate to deeper level */}
      {downDepth && (
        <div className="fixed bottom-16 sm:bottom-18 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
          <button
            type="button"
            onClick={() => onNavigateDepth(1)}
            aria-label={`Navigate down to ${downDepth.label}`}
            className="group flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#08111D]/85 hover:bg-[#0E1A2C] active:scale-95 border border-[#EEF3F8]/16 hover:border-[#EEF3F8]/35 text-[#CBD8E8] hover:text-white backdrop-blur-md shadow-lg transition-all min-h-[38px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC]"
          >
            <span className="font-mono text-[13px] tracking-wide">{downDepth.shortLabel}</span>
            <ChevronDown className="w-4 h-4 text-[#A6B9D1] group-hover:translate-y-0.5 transition-transform" />
          </button>
        </div>
      )}

      {/* ===================================================================
          4. 360° RING & DEPTH POSITION INDICATOR (Bottom Right or Control Bar)
         =================================================================== */}
      <div className="fixed bottom-3 right-4 z-20 pointer-events-auto flex items-center gap-3 bg-[#08111D]/85 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#EEF3F8]/16 shadow-lg">
        {/* Ring Dot Indicator (7 destinations) */}
        <div
          className="flex items-center gap-1.5"
          role="tablist"
          aria-label="360 degree destination ring map"
        >
          {Array.from({ length: TOTAL_RING_DESTINATIONS }).map((_, idx) => {
            const dest = getDestinationByRingIndex(idx);
            const isCurrent = idx === currentRingIndex;
            return (
              <button
                key={dest.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`Jump to ${dest.label}`}
                onClick={() => onSelectRingIndex(idx)}
                className="group relative p-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white rounded-full"
              >
                <span
                  className={`block rounded-full transition-all ${
                    isCurrent
                      ? 'w-3 h-3 scale-110 shadow-sm'
                      : 'w-2 h-2 bg-[#93A7C1]/40 group-hover:bg-[#EEF3F8]/70 group-hover:scale-125'
                  }`}
                  style={{
                    backgroundColor: isCurrent ? currentDest.accentHex : undefined,
                  }}
                />
                <span className="sr-only">{dest.label}</span>
              </button>
            );
          })}
        </div>

        {/* Separator if multi-depth */}
        {currentDest.depthLevels.length > 1 && (
          <>
            <span className="w-px h-3.5 bg-white/16" aria-hidden="true" />
            {/* Depth Level Indicator */}
            <div
              className="flex items-center gap-1"
              role="tablist"
              aria-label={`${currentDest.label} depth levels`}
            >
              {currentDest.depthLevels.map((lvl) => {
                const isSelected = lvl.depthIndex === currentDepthIndex;
                return (
                  <button
                    key={lvl.nodeId}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`${lvl.label}`}
                    onClick={() => onSelectDepthIndex(lvl.depthIndex)}
                    className="group relative p-0.5 focus-visible:outline-none"
                  >
                    <span
                      className={`block rounded-full transition-all ${
                        isSelected
                          ? 'w-1.5 h-3 bg-white'
                          : 'w-1.5 h-1.5 bg-[#93A7C1]/40 group-hover:bg-[#EEF3F8]/70'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </>
  );
};
