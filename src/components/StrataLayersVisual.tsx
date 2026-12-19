/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { HonestyTag } from './HonestyTag.tsx';
import { Play, RotateCcw } from 'lucide-react';

interface StrataLayersVisualProps {
  compact?: boolean;
}

interface ScenarioConfig {
  id: 'deposit_timing' | 'rate_compression' | 'credit_stress';
  label: string;
  summary: string;
  deltas: {
    customers: string;
    products: string;
    accounts: string;
    balance_sheet: string;
    risk: string;
  };
  effects: {
    customers: string;
    products: string;
    accounts: string;
    balance_sheet: string;
    risk: string;
  };
}

const SCENARIOS: ScenarioConfig[] = [
  {
    id: 'deposit_timing',
    label: 'Deposit Timing Shift',
    summary: 'Retail inflows slip by 10 days across primary salaried segments.',
    deltas: {
      customers: 'Timing -10d',
      products: 'Overdraft +6%',
      accounts: 'Buffer -12%',
      balance_sheet: 'LCR -4.2pt',
      risk: 'Early Alert',
    },
    effects: {
      customers: 'Withdrawal rhythm holds steady while incoming salary deposits shift later.',
      products: 'Short-term credit lines absorb the gap before fees or rate rules trigger.',
      accounts: 'Intra-month cash buffers compress across linked retail and SME accounts.',
      balance_sheet: 'Intraday liquidity headroom tightens weeks ahead of quarterly reporting.',
      risk: 'Treasury receives early buffer warning with full cohort provenance.',
    },
  },
  {
    id: 'rate_compression',
    label: 'Rate Compression',
    summary: 'Benchmark funding drops 125 bps while term deposits reprice unevenly.',
    deltas: {
      customers: 'Migration +9%',
      products: 'NIM -18bps',
      accounts: 'Mix Shift',
      balance_sheet: 'Yield -1.1%',
      risk: 'ALM Review',
    },
    effects: {
      customers: 'Rate-sensitive cohorts migrate balances toward higher-yield fixed terms.',
      products: 'Margin spreads tighten unevenly across legacy vs. newly priced products.',
      accounts: 'Demand deposits reallocate into term buckets with longer lock durations.',
      balance_sheet: 'Net interest trajectory bends downward over the next two quarters.',
      risk: 'Committee evaluates repricing options against churn sensitivity before acting.',
    },
  },
  {
    id: 'credit_stress',
    label: 'Credit Stress Wave',
    summary: 'Correlated revenue slowdown hits linked regional borrower segments.',
    deltas: {
      customers: 'Delinquency +2.4%',
      products: 'Util +11%',
      accounts: 'Inflow -8%',
      balance_sheet: 'Provision +',
      risk: 'Limit Breach',
    },
    effects: {
      customers: 'Borrowers in correlated sectors defer discretionary repayments together.',
      products: 'Revolving credit utilisation climbs faster than historical averages suggest.',
      accounts: 'Operating balances decline across suppliers linked to affected cohorts.',
      balance_sheet: 'Expected loss provisions rise while collateral cushions re-mark lower.',
      risk: 'Cross-portfolio feedback loops pinpoint concentration exposures early.',
    },
  },
];

const LAYERS: {
  id: keyof ScenarioConfig['deltas'];
  label: string;
  detail: string;
  color: string;
}[] = [
  { id: 'customers', label: 'Customers', detail: 'Deposits, borrowing, and segment behaviour', color: '#E59A38' },
  { id: 'products', label: 'Products', detail: 'Pricing, terms, credit lines, and fees', color: '#D6892C' },
  { id: 'accounts', label: 'Accounts', detail: 'Individual balances, timing, and flows', color: '#C47E35' },
  { id: 'balance_sheet', label: 'Balance Sheet', detail: 'Assets, liabilities, and liquidity headroom', color: '#A9BBD3' },
  { id: 'risk', label: 'Risk & Governance', detail: 'Credit exposure, limits, and decisions', color: '#EEF3F8' },
];

const AGENTS = [
  { left: '18%', duration: '4.6s', delay: '0s' },
  { left: '38%', duration: '5.4s', delay: '1.1s' },
  { left: '60%', duration: '4.2s', delay: '0.5s' },
  { left: '80%', duration: '5.8s', delay: '1.8s' },
];

export const StrataLayersVisual: React.FC<StrataLayersVisualProps> = ({ compact = false }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [peel, setPeel] = useState<number>(compact ? 0.72 : 0.56);
  const [activeScenarioId, setActiveScenarioId] = useState<ScenarioConfig['id'] | null>(null);
  const [activeLayerIdx, setActiveLayerIdx] = useState<number>(0);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [hovered, setHovered] = useState<boolean>(false);

  const activeScenario = SCENARIOS.find((s) => s.id === activeScenarioId) || null;

  useEffect(() => {
    if (compact) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const handleScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh * 0.85)));
      setPeel(0.32 + progress * 0.68);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [compact]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 4.5, ry: nx * 5.5 });
  };

  // Wider vertical separation & gentler 42deg angle so every layer reads cleanly in 3D depth
  const gapPx = (compact ? 26 : 36) + peel * (compact ? 24 : 34);
  const currentLayer = LAYERS[activeLayerIdx];

  return (
    <div
      ref={containerRef}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false);
        setTilt({ rx: 0, ry: 0 });
      }}
      onPointerMove={handlePointerMove}
      style={{
        transform: `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: hovered ? 'transform 140ms ease-out, border-color 300ms ease, box-shadow 300ms ease' : 'transform 500ms cubic-bezier(0.16, 1, 0.3, 1), border-color 300ms ease, box-shadow 300ms ease',
        boxShadow:
          hovered || activeScenario
            ? '0 24px 70px -28px rgba(229, 154, 56, 0.35)'
            : '0 20px 60px -32px rgba(0, 0, 0, 0.65)',
        borderColor:
          hovered || activeScenario
            ? 'rgba(229, 154, 56, 0.45)'
            : 'rgba(238, 243, 248, 0.12)',
      }}
      className="rounded-2xl border bg-[#0A121F]/90 backdrop-blur-md overflow-hidden flex flex-col"
    >
      {/* Top Bar */}
      <div className="px-5 py-3 border-b border-[#EEF3F8]/10 bg-[#0F1929]/90 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <HonestyTag status="module" />
          <span className="text-xs text-[#93A7C1]">
            Institutional layer simulation
          </span>
        </div>

        <button
          type="button"
          onClick={() => setActiveScenarioId((prev) => (prev ? null : 'deposit_timing'))}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E59A38] ${
            activeScenario
              ? 'bg-[#E59A38]/20 text-[#E59A38] border border-[#E59A38]/55'
              : 'bg-[#E59A38] text-[#1A1004] hover:bg-[#EDA94D]'
          }`}
          aria-pressed={Boolean(activeScenario)}
        >
          {activeScenario ? (
            <>
              <RotateCcw className="w-3.5 h-3.5" />
              Reset baseline
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              Run a scenario
            </>
          )}
        </button>
      </div>

      {/* Scenario Selector Strip (full mode) */}
      {!compact && (
        <div className="px-5 py-2.5 border-b border-[#EEF3F8]/10 bg-[#0A121F] flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#93A7C1] mr-1">
            Scenarios:
          </span>
          {SCENARIOS.map((sc) => {
            const selected = activeScenarioId === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveScenarioId(selected ? null : sc.id)}
                className={`px-3 py-1 rounded-md text-xs font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E59A38] ${
                  selected
                    ? 'bg-[#E59A38]/16 border-[#E59A38]/60 text-[#E59A38]'
                    : 'bg-[#0F1929] border-[#EEF3F8]/10 text-[#93A7C1] hover:text-[#EEF3F8]'
                }`}
              >
                {sc.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Layered Translucent Planes Stage */}
      <div className={`relative w-full overflow-hidden flex items-center justify-center ${compact ? 'h-[320px]' : 'h-[430px] sm:h-[470px]'}`}>
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 52%, rgba(229,154,56,0.16) 0%, rgba(10,18,31,0) 68%)',
          }}
        />
        <div className="bg-observatory-grid absolute inset-0 opacity-60 pointer-events-none" />

        {/* Vertical Agent Transfer Beams & Moving Agents Between Planes */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="relative w-[86%] max-w-lg h-full">
            {AGENTS.map((agent, i) => (
              <div
                key={i}
                className="absolute top-[10%] bottom-[10%] w-px"
                style={{
                  left: agent.left,
                  background: activeScenario
                    ? 'linear-gradient(to top, rgba(229,154,56,0.6), rgba(229,154,56,0.12))'
                    : 'linear-gradient(to top, rgba(229,154,56,0.28), rgba(238,243,248,0.05))',
                }}
              >
                <span
                  className="block w-2 h-2 -ml-[3.5px] rounded-full"
                  style={{
                    position: 'absolute',
                    top: '50%',
                    backgroundColor: activeScenario ? '#F5B55C' : '#E59A38',
                    boxShadow: activeScenario
                      ? '0 0 12px rgba(229,154,56,1)'
                      : '0 0 8px rgba(229,154,56,0.75)',
                    animationName: 'strata-agent-rise',
                    animationDuration: activeScenario ? '1.9s' : agent.duration,
                    animationDelay: agent.delay,
                    animationTimingFunction: 'linear',
                    animationIterationCount: 'infinite',
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        <div
          className="relative w-[88%] max-w-lg flex items-center justify-center"
          style={{
            height: `${Math.max(240, LAYERS.length * gapPx + 50)}px`,
            perspective: '1050px',
          }}
        >
          {LAYERS.map((layer, idx) => {
            const centerOffset = idx - (LAYERS.length - 1) / 2;
            const translateY = centerOffset * gapPx;
            const isSelected = activeLayerIdx === idx;
            const shockGlow = Boolean(activeScenario);

            return (
              <button
                key={layer.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveLayerIdx(idx)}
                style={{
                  transform: `translateY(${translateY}px) rotateX(40deg) rotateZ(-5deg) scale(${isSelected ? 1.02 : 1})`,
                  transition: 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1), border-color 320ms ease, background-color 320ms ease, box-shadow 320ms ease',
                  transitionDelay: shockGlow ? `${idx * 95}ms` : '0ms',
                  zIndex: isSelected ? 20 : LAYERS.length - idx,
                  borderColor: shockGlow
                    ? '#E59A38'
                    : isSelected
                    ? layer.color
                    : 'rgba(229, 154, 56, 0.28)',
                  backgroundColor: shockGlow
                    ? 'rgba(229, 154, 56, 0.18)'
                    : isSelected
                    ? 'rgba(20, 34, 56, 0.94)'
                    : 'rgba(15, 25, 41, 0.78)',
                  boxShadow: shockGlow
                    ? '0 8px 24px -6px rgba(229, 154, 56, 0.38)'
                    : isSelected
                    ? '0 10px 28px -8px rgba(0, 0, 0, 0.65)'
                    : '0 6px 16px -8px rgba(0, 0, 0, 0.5)',
                }}
                className="absolute w-full h-[54px] sm:h-[62px] rounded-xl border backdrop-blur-md text-left px-5 flex items-center justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E59A38]"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[11px] tabular-nums text-[#E59A38]">
                    0{idx + 1}
                  </span>
                  <span className="text-sm font-semibold text-[#EEF3F8]">
                    {layer.label}
                  </span>
                </div>
                <span className="font-mono text-[10px] sm:text-[11px] tabular-nums text-[#EEF3F8]">
                  {activeScenario ? activeScenario.deltas[layer.id] : 'Baseline'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Readout & Accessible Peel Slider */}
      <div className="px-5 py-4 border-t border-[#EEF3F8]/10 bg-[#0F1929]/90 space-y-2.5">
        {activeScenario && (
          <div className="font-mono text-[11px] text-[#E59A38]">
            {activeScenario.label}:{' '}
            <span className="text-[#B5C6DC] font-sans">{activeScenario.summary}</span>
          </div>
        )}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div>
            <span className="font-semibold text-[#EEF3F8]">
              {currentLayer.label}:
            </span>{' '}
            <span className="text-[#93A7C1]">
              {activeScenario
                ? activeScenario.effects[currentLayer.id]
                : currentLayer.detail}
            </span>
          </div>

          {!compact && (
            <label className="flex items-center gap-2 text-[11px] font-mono text-[#93A7C1] shrink-0">
              <span>Peel</span>
              <input
                type="range"
                min={0.2}
                max={1}
                step={0.05}
                value={peel}
                onChange={(e) => setPeel(parseFloat(e.target.value))}
                aria-label="Separate institutional layers"
                className="w-24 accent-[#E59A38]"
              />
            </label>
          )}
        </div>
      </div>
    </div>
  );
};
