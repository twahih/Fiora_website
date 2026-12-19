/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  EyeOff,
  GitBranch,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { HonestyTag } from './HonestyTag.tsx';

export type DimensionMode = 'strata' | 'iris';

export type DimensionId =
  | 'observe'
  | 'represent'
  | 'understand'
  | 'explore'
  | 'decide';

interface DimensionVisualProps {
  dimensionId: DimensionId;
  mode: DimensionMode;
  onModeChange?: (mode: DimensionMode) => void;
  compact?: boolean;
}

const ModeSwitcher: React.FC<{
  mode: DimensionMode;
  onChange?: (m: DimensionMode) => void;
  statusNote: string;
}> = ({ mode, onChange, statusNote }) => (
  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EEF3F8]/10">
    <div className="flex items-center gap-2">
      <HonestyTag status="module" />
      <span className="font-mono text-[10px] uppercase tracking-wider text-[#93A7C1]">
        {statusNote}
      </span>
    </div>
    {onChange && (
      <div
        role="group"
        aria-label="Switch product lens"
        className="inline-flex p-0.5 rounded-lg bg-[#070D17] border border-[#EEF3F8]/12"
      >
        <button
          type="button"
          onClick={() => onChange('strata')}
          aria-pressed={mode === 'strata'}
          className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E59A38] ${
            mode === 'strata'
              ? 'bg-[#E59A38] text-[#1A1004] font-semibold'
              : 'text-[#93A7C1] hover:text-[#EEF3F8]'
          }`}
        >
          Strata
        </button>
        <button
          type="button"
          onClick={() => onChange('iris')}
          aria-pressed={mode === 'iris'}
          className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC] ${
            mode === 'iris'
              ? 'bg-[#0DD3BC] text-[#06181A] font-semibold'
              : 'text-[#93A7C1] hover:text-[#EEF3F8]'
          }`}
        >
          Iris
        </button>
      </div>
    )}
  </div>
);

/* ============================================================================
 * 01 — OBSERVE: Live Signal Acquisition & Privacy / Validation Gate
 * ========================================================================== */
const ObserveVisual: React.FC<{
  mode: DimensionMode;
  onModeChange?: (m: DimensionMode) => void;
  compact?: boolean;
}> = ({ mode, onModeChange, compact }) => {
  const isStrata = mode === 'strata';
  const sources = isStrata
    ? [
        { id: 'ledgers', label: 'Core Ledgers', rate: '42/s', desc: 'Balances & journal entries' },
        { id: 'tx', label: 'Transactions', rate: '180/s', desc: 'Payments & settlement events' },
        { id: 'rules', label: 'Product Rules', rate: '14/s', desc: 'Pricing, rates & contracts' },
        { id: 'history', label: 'History', rate: '95/s', desc: 'Multi-year cohort snapshots' },
      ]
    : [
        { id: 'rtsp', label: 'RTSP Stream', rate: '30 fps', desc: 'Existing corridor cameras' },
        { id: 'ip', label: 'IP Camera', rate: '25 fps', desc: 'Main doorway entry feed' },
        { id: 'nvr', label: 'Local NVR', rate: '15 fps', desc: 'Waiting-zone overview' },
        { id: 'usb', label: 'USB / CVBS', rate: '30 fps', desc: 'Legacy site endpoint' },
      ];

  const [enabled, setEnabled] = useState<Record<string, boolean>>({});
  const [running, setRunning] = useState<boolean>(true);
  const [tick, setTick] = useState<number>(0);

  useEffect(() => {
    if (!running) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const id = window.setInterval(() => setTick((t) => t + 1), 950);
    return () => window.clearInterval(id);
  }, [running]);

  const isOn = (id: string) => enabled[id] !== false;
  const activeCount = sources.filter((s) => isOn(s.id)).length;
  const accent = isStrata ? '#E59A38' : '#0DD3BC';

  return (
    <div className="space-y-4">
      <ModeSwitcher
        mode={mode}
        onChange={onModeChange}
        statusNote={isStrata ? 'Illustrative ingestion pipeline' : 'Illustrative camera-to-signal gate'}
      />

      <div className={`grid grid-cols-1 ${compact ? 'md:grid-cols-12' : 'sm:grid-cols-12'} gap-4 items-center`}>
        {/* Source toggles */}
        <div className="sm:col-span-4 space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#93A7C1]">
            Toggle live inputs ({activeCount}/{sources.length})
          </div>
          {sources.map((src) => {
            const on = isOn(src.id);
            return (
              <button
                key={src.id}
                type="button"
                onClick={() => setEnabled((prev) => ({ ...prev, [src.id]: !on }))}
                aria-pressed={on}
                className={`w-full text-left px-3 py-2 rounded-xl border transition-all flex items-center justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC] ${
                  on
                    ? isStrata
                      ? 'bg-[#E59A38]/12 border-[#E59A38]/45 text-[#EEF3F8]'
                      : 'bg-[#0DD3BC]/12 border-[#0DD3BC]/45 text-[#EEF3F8]'
                    : 'bg-[#070D17]/70 border-[#EEF3F8]/10 text-[#6F829D]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium truncate">{src.label}</div>
                  {!compact && (
                    <div className="text-[10px] text-[#93A7C1] truncate">{src.desc}</div>
                  )}
                </div>
                <span className="font-mono text-[10px] tabular-nums shrink-0" style={{ color: on ? accent : '#6F829D' }}>
                  {on ? src.rate : 'OFF'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Animated Signal Flow Diagram */}
        <div className="sm:col-span-8 rounded-xl bg-[#070D17]/85 border border-[#EEF3F8]/10 p-3 sm:p-4 space-y-3">
          <svg
            viewBox="0 0 420 205"
            className="w-full h-auto block"
            role="img"
            aria-label={
              isStrata
                ? 'Animated signal flow from ledgers, transactions, and rules into validated institutional state'
                : 'Animated camera streams passing through a zero-footage gate where video frames discard and structured signals pass forward'
            }
          >
            {/* Input paths & animated packets */}
            {sources.map((src, idx) => {
              const on = isOn(src.id);
              const yStart = 28 + idx * 48;
              const yMid = 102;
              const d = `M 24 ${yStart} C 110 ${yStart}, 125 ${yMid}, 205 ${yMid}`;
              return (
                <g key={src.id}>
                  <path
                    d={d}
                    fill="none"
                    stroke={on ? accent : '#334155'}
                    strokeOpacity={on ? 0.45 : 0.25}
                    strokeWidth={on ? 1.8 : 1}
                    strokeDasharray={on ? '6 6' : '3 5'}
                    style={
                      on && running
                        ? { animation: `fiora-dash-flow ${1.4 + idx * 0.25}s linear infinite` }
                        : undefined
                    }
                  />
                  <circle
                    cx={24}
                    cy={yStart}
                    r={5}
                    fill={on ? accent : '#334155'}
                  />
                  {on && running && (
                    <circle
                      r={4}
                      fill={accent}
                      style={{
                        offsetPath: `path('${d}')`,
                        animation: `fiora-packet-move ${1.8 + idx * 0.35}s linear infinite`,
                        animationDelay: `${idx * 0.32}s`,
                      }}
                    />
                  )}
                </g>
              );
            })}

            {/* Central Gate */}
            <g transform="translate(205, 102)">
              {running && activeCount > 0 && (
                <circle
                  r={30}
                  fill="none"
                  stroke={accent}
                  strokeOpacity={0.5}
                  strokeWidth={1.2}
                  style={{
                    transformBox: 'fill-box',
                    transformOrigin: 'center',
                    animation: 'fiora-pulse-ring 2.2s ease-out infinite',
                  }}
                />
              )}
              <rect
                x={-36}
                y={-34}
                width={72}
                height={68}
                rx={12}
                fill="#0F1929"
                stroke={accent}
                strokeOpacity={0.8}
                strokeWidth={1.5}
              />
              <text
                y={-6}
                textAnchor="middle"
                fill={accent}
                fontSize={9}
                fontFamily="JetBrains Mono, monospace"
                fontWeight="600"
              >
                {isStrata ? 'VALIDATE' : 'PRIVACY'}
              </text>
              <text
                y={9}
                textAnchor="middle"
                fill="#EEF3F8"
                fontSize={8.5}
                fontFamily="JetBrains Mono, monospace"
              >
                {isStrata ? 'SCHEMA' : 'GATE'}
              </text>
              <text
                y={24}
                textAnchor="middle"
                fill="#93A7C1"
                fontSize={7.5}
                fontFamily="JetBrains Mono, monospace"
              >
                {activeCount} active
              </text>
            </g>

            {/* Iris: Discarded raw video frame branch */}
            {!isStrata && (
              <g>
                <path
                  d="M 205 136 L 205 178 L 285 178"
                  fill="none"
                  stroke="#93A7C1"
                  strokeOpacity={0.45}
                  strokeWidth={1.2}
                  strokeDasharray="4 4"
                />
                <rect
                  x={286}
                  y={162}
                  width={118}
                  height={32}
                  rx={6}
                  fill="#0A121F"
                  stroke="#93A7C1"
                  strokeOpacity={0.35}
                />
                <text
                  x={345}
                  y={176}
                  textAnchor="middle"
                  fill="#93A7C1"
                  fontSize={8}
                  fontFamily="JetBrains Mono, monospace"
                >
                  RAW VIDEO FRAMES
                </text>
                <text
                  x={345}
                  y={187}
                  textAnchor="middle"
                  fill="#E59A38"
                  fontSize={7.5}
                  fontFamily="JetBrains Mono, monospace"
                >
                  Discarded immediately
                </text>
              </g>
            )}

            {/* Output Structured Signal Path */}
            <path
              d="M 241 102 L 298 102"
              fill="none"
              stroke={activeCount > 0 ? accent : '#334155'}
              strokeWidth={2}
              strokeDasharray={activeCount > 0 ? '6 6' : undefined}
              style={
                activeCount > 0 && running
                  ? { animation: 'fiora-dash-flow 1.2s linear infinite' }
                  : undefined
              }
            />

            {/* Validated Output Card */}
            <g transform="translate(300, 56)">
              <rect
                width={106}
                height={92}
                rx={10}
                fill="#0F1929"
                stroke={accent}
                strokeOpacity={activeCount > 0 ? 0.6 : 0.2}
              />
              <text
                x={12}
                y={22}
                fill={accent}
                fontSize={8.5}
                fontFamily="JetBrains Mono, monospace"
                fontWeight="600"
              >
                {isStrata ? 'VALIDATED STATE' : 'STRUCTURED DATA'}
              </text>
              <text
                x={12}
                y={42}
                fill="#EEF3F8"
                fontSize={16}
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                {isStrata
                  ? `${activeCount * 12 + (tick % 7)}k`
                  : `${activeCount * 8 + (tick % 5)}`}
              </text>
              <text
                x={12}
                y={56}
                fill="#93A7C1"
                fontSize={8}
                fontFamily="JetBrains Mono, monospace"
              >
                {isStrata ? 'records verified' : 'live detections'}
              </text>
              <text
                x={12}
                y={76}
                fill="#B5C6DC"
                fontSize={7.8}
                fontFamily="JetBrains Mono, monospace"
              >
                {isStrata ? 'Zero schema drift' : 'Zero footage saved'}
              </text>
            </g>
          </svg>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
            <span className="inline-flex items-center gap-1.5 text-[#93A7C1]">
              {isStrata ? (
                <ShieldCheck className="w-3.5 h-3.5 text-[#E59A38]" />
              ) : (
                <EyeOff className="w-3.5 h-3.5 text-[#0DD3BC]" />
              )}
              {isStrata
                ? 'Harmonised institutional records'
                : 'Picture dropped · metrics preserved'}
            </span>
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#EEF3F8]/14 text-[#EEF3F8] hover:bg-white/6 transition-colors"
            >
              {running ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              {running ? 'Pause flow' : 'Resume flow'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 02 — REPRESENT: Blueprint Ontology Graph / Spatial Zone Geometry
 * ========================================================================== */
const RepresentVisual: React.FC<{
  mode: DimensionMode;
  onModeChange?: (m: DimensionMode) => void;
  compact?: boolean;
}> = ({ mode, onModeChange }) => {
  const isStrata = mode === 'strata';
  const [selectedEntity, setSelectedEntity] = useState<string>('customer');
  const [selectedZone, setSelectedZone] = useState<string>('waiting');

  const entities = [
    { id: 'customer', label: 'Customer', x: 74, y: 56, desc: 'Retail, SME, and corporate cohorts with behavioural timing.', links: ['account', 'product'] },
    { id: 'account', label: 'Account', x: 210, y: 40, desc: 'Deposits, credit lines, and intra-month cash balances.', links: ['customer', 'balance', 'product'] },
    { id: 'product', label: 'Product', x: 140, y: 142, desc: 'Pricing rules, maturity schedules, and fee triggers.', links: ['customer', 'account', 'risk'] },
    { id: 'balance', label: 'Balance Sheet', x: 340, y: 74, desc: 'Net liquidity corridors and capital headroom.', links: ['account', 'risk'] },
    { id: 'risk', label: 'Risk Policy', x: 300, y: 158, desc: 'Credit limits, LCR buffers, and governance thresholds.', links: ['product', 'balance'] },
  ];

  const activeEnt = entities.find((e) => e.id === selectedEntity) || entities[0];

  const zones = [
    { id: 'entry', label: 'Entry Line', metric: 'Crossing vector', desc: 'Virtual doorway line counting arrivals and departures with direction.' },
    { id: 'waiting', label: 'Waiting Zone', metric: 'Polygon occupancy', desc: 'Tracks how many visitors pause here and computes live dwell duration.' },
    { id: 'service', label: 'Service Desks', metric: 'Turnover rate', desc: 'Measures throughput speed and identifies bottlenecks before queues spill.' },
  ];
  const activeZoneObj = zones.find((z) => z.id === selectedZone) || zones[1];

  return (
    <div className="space-y-4">
      <ModeSwitcher
        mode={mode}
        onChange={onModeChange}
        statusNote={isStrata ? 'Click an entity to inspect links' : 'Click a zone on the floorplan'}
      />

      {isStrata ? (
        <div className="space-y-3">
          <div className="rounded-xl bg-[#070D17]/85 border border-[#EEF3F8]/10 p-3">
            <svg viewBox="0 0 420 202" className="w-full h-auto block" role="img" aria-label="Interactive institutional ontology graph">
              {entities.map((ent) =>
                ent.links.map((tid) => {
                  if (ent.id > tid) return null;
                  const target = entities.find((e) => e.id === tid);
                  if (!target) return null;
                  const lit = ent.id === selectedEntity || target.id === selectedEntity;
                  return (
                    <line
                      key={`${ent.id}-${tid}`}
                      x1={ent.x}
                      y1={ent.y}
                      x2={target.x}
                      y2={target.y}
                      stroke={lit ? '#E59A38' : '#93A7C1'}
                      strokeOpacity={lit ? 0.9 : 0.25}
                      strokeWidth={lit ? 2.2 : 1.1}
                      strokeDasharray={lit ? '6 5' : undefined}
                      style={lit ? { animation: 'fiora-dash-flow 1.8s linear infinite' } : undefined}
                    />
                  );
                })
              )}

              {entities.map((ent) => {
                const isSel = ent.id === selectedEntity;
                const isLinked = activeEnt.links.includes(ent.id);
                return (
                  <g
                    key={ent.id}
                    onClick={() => setSelectedEntity(ent.id)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect ${ent.label}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedEntity(ent.id);
                      }
                    }}
                  >
                    {isSel && (
                      <rect
                        x={ent.x - 54}
                        y={ent.y - 22}
                        width={108}
                        height={44}
                        rx={12}
                        fill="#E59A38"
                        fillOpacity={0.14}
                        stroke="#E59A38"
                        strokeOpacity={0.6}
                      />
                    )}
                    <rect
                      x={ent.x - 48}
                      y={ent.y - 16}
                      width={96}
                      height={32}
                      rx={8}
                      fill={isSel ? '#E59A38' : isLinked ? '#172842' : '#0F1929'}
                      stroke={isSel ? '#EEF3F8' : isLinked ? '#E59A38' : 'rgba(238,243,248,0.22)'}
                      strokeWidth={1.2}
                    />
                    <text
                      x={ent.x}
                      y={ent.y + 4}
                      textAnchor="middle"
                      fill={isSel ? '#1A1004' : '#EEF3F8'}
                      fontSize={10.5}
                      fontWeight={isSel ? '700' : '500'}
                      fontFamily="Plus Jakarta Sans, sans-serif"
                    >
                      {ent.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#070D17]/75 border border-[#E59A38]/28 text-xs">
            <div>
              <span className="font-mono text-[#E59A38] mr-2">{activeEnt.label}</span>
              <span className="text-[#B5C6DC]">{activeEnt.desc}</span>
            </div>
            <span className="font-mono text-[10px] text-[#93A7C1]">
              {activeEnt.links.length} direct relations
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-xl bg-[#070D17]/85 border border-[#EEF3F8]/10 p-3">
            <svg viewBox="0 0 420 202" className="w-full h-auto block" role="img" aria-label="Interactive spatial zone geometry blueprint">
              {/* Floor grid */}
              <rect x="14" y="14" width="392" height="174" rx="10" fill="#0A121F" stroke="rgba(238,243,248,0.14)" />
              {/* Waiting Zone */}
              <g
                onClick={() => setSelectedZone('waiting')}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label="Inspect Waiting Zone"
                onKeyDown={(e) => e.key === 'Enter' && setSelectedZone('waiting')}
              >
                <polygon
                  points="135,34 295,34 275,164 115,164"
                  fill="#0DD3BC"
                  fillOpacity={selectedZone === 'waiting' ? 0.22 : 0.08}
                  stroke="#0DD3BC"
                  strokeWidth={selectedZone === 'waiting' ? 2.2 : 1.2}
                />
                <text x="206" y="54" textAnchor="middle" fill="#0DD3BC" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                  WAITING ZONE
                </text>
              </g>

              {/* Service Desks Zone */}
              <g
                onClick={() => setSelectedZone('service')}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label="Inspect Service Desks"
                onKeyDown={(e) => e.key === 'Enter' && setSelectedZone('service')}
              >
                <rect
                  x="312"
                  y="38"
                  width="76"
                  height="126"
                  rx="8"
                  fill="#E59A38"
                  fillOpacity={selectedZone === 'service' ? 0.22 : 0.08}
                  stroke="#E59A38"
                  strokeWidth={selectedZone === 'service' ? 2.2 : 1.2}
                />
                <text x="350" y="60" textAnchor="middle" fill="#E59A38" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
                  SERVICE
                </text>
                <text x="350" y="72" textAnchor="middle" fill="#E59A38" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
                  DESKS
                </text>
                <rect x="332" y="88" width="36" height="10" rx="2" fill="#E59A38" fillOpacity={0.5} />
                <rect x="332" y="108" width="36" height="10" rx="2" fill="#E59A38" fillOpacity={0.5} />
                <rect x="332" y="128" width="36" height="10" rx="2" fill="#E59A38" fillOpacity={0.5} />
              </g>

              {/* Entry Line */}
              <g
                onClick={() => setSelectedZone('entry')}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label="Inspect Entry Line"
                onKeyDown={(e) => e.key === 'Enter' && setSelectedZone('entry')}
              >
                <line
                  x1="68"
                  y1="30"
                  x2="68"
                  y2="170"
                  stroke="#EEF3F8"
                  strokeWidth={selectedZone === 'entry' ? 3 : 2}
                  strokeDasharray="6 5"
                />
                <text x="68" y="25" textAnchor="middle" fill="#EEF3F8" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
                  ENTRY LINE
                </text>
              </g>

              {/* Moving anonymous visitor paths */}
              {['M 24 88 L 190 92 L 325 93', 'M 24 128 L 210 120 L 325 114', 'M 24 62 L 165 78 L 245 142'].map((path, idx) => (
                <g key={path}>
                  <path
                    d={path}
                    fill="none"
                    stroke="#0DD3BC"
                    strokeOpacity={0.35}
                    strokeWidth={1.2}
                    strokeDasharray="4 4"
                    style={{ animation: `fiora-dash-flow ${2.2 + idx * 0.4}s linear infinite` }}
                  />
                  <circle
                    r={4}
                    fill="#0DD3BC"
                    style={{
                      offsetPath: `path('${path}')`,
                      animation: `fiora-packet-move ${3.4 + idx * 0.7}s linear infinite`,
                      animationDelay: `${idx * 0.9}s`,
                    }}
                  />
                </g>
              ))}
            </svg>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#070D17]/75 border border-[#0DD3BC]/28 text-xs">
            <div>
              <span className="font-mono text-[#0DD3BC] mr-2">{activeZoneObj.label}</span>
              <span className="text-[#B5C6DC]">{activeZoneObj.desc}</span>
            </div>
            <span className="font-mono text-[10px] text-[#93A7C1]">{activeZoneObj.metric}</span>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 03 — UNDERSTAND: Causal Ripple Chain / Peak Queue Pattern Detection
 * ========================================================================== */
const UnderstandVisual: React.FC<{
  mode: DimensionMode;
  onModeChange?: (m: DimensionMode) => void;
  compact?: boolean;
}> = ({ mode, onModeChange }) => {
  const isStrata = mode === 'strata';
  const [pulseStep, setPulseStep] = useState<number>(3);
  const [hour, setHour] = useState<number>(14);

  const chain = [
    { id: 0, label: 'Customer Behaviour', delta: 'Inflows -10d', note: 'Repayments arrive later than scheduled averages.' },
    { id: 1, label: 'Product Pricing', delta: 'Overdraft +6%', note: 'Short-term utilisation rises beneath monthly totals.' },
    { id: 2, label: 'Liquidity Buffer', delta: 'Headroom -12%', note: 'Intra-month cash buffers narrow rapidly.' },
    { id: 3, label: 'Credit Risk', delta: 'Early signal', note: 'Stress appears weeks ahead of lagging ratios.' },
  ];

  const replayCascade = () => {
    setPulseStep(0);
    [1, 2, 3].forEach((step) => {
      window.setTimeout(() => setPulseStep(step), step * 480);
    });
  };

  // Hourly pattern data illustrating average vs actual peak spike
  const hourly = [
    { h: 8, avg: 22, live: 18 },
    { h: 9, avg: 30, live: 28 },
    { h: 10, avg: 38, live: 34 },
    { h: 11, avg: 44, live: 52 },
    { h: 12, avg: 48, live: 76 },
    { h: 13, avg: 50, live: 82 },
    { h: 14, avg: 49, live: 88 },
    { h: 15, avg: 45, live: 68 },
    { h: 16, avg: 39, live: 44 },
    { h: 17, avg: 32, live: 31 },
  ];
  const currentHour = hourly.find((d) => d.h === hour) || hourly[6];
  const overThreshold = currentHour.live >= 70;

  return (
    <div className="space-y-4">
      <ModeSwitcher
        mode={mode}
        onChange={onModeChange}
        statusNote={isStrata ? 'Trace causal ripple chain' : 'Scrub hourly peak vs. average'}
      />

      {isStrata ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            {chain.map((step, idx) => {
              const lit = idx <= pulseStep;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setPulseStep(idx)}
                  className={`p-3 rounded-xl border text-left transition-all duration-300 space-y-1.5 ${
                    lit
                      ? 'bg-[#E59A38]/14 border-[#E59A38]/60 shadow-[0_0_24px_rgba(229,154,56,0.16)]'
                      : 'bg-[#070D17]/75 border-[#EEF3F8]/10 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="text-[#93A7C1]">0{idx + 1}</span>
                    <span className={lit ? 'text-[#E59A38]' : 'text-[#6F829D]'}>{step.delta}</span>
                  </div>
                  <div className="text-xs font-semibold text-[#EEF3F8] leading-snug">
                    {step.label}
                  </div>
                  <p className="text-[10.5px] text-[#B5C6DC] leading-snug">{step.note}</p>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#93A7C1] inline-flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-[#E59A38]" />
              {chain[pulseStep]?.label}: ripple visible before lagging quarter-end ratios.
            </span>
            <button
              type="button"
              onClick={replayCascade}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#E59A38]/16 border border-[#E59A38]/40 text-[#E59A38] text-[11px] font-mono hover:bg-[#E59A38]/25 transition-colors"
            >
              <Play className="w-3 h-3" />
              Replay ripple
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-xl bg-[#070D17]/85 border border-[#EEF3F8]/10 p-4 space-y-3">
            <div className="relative h-32 flex items-end gap-1.5 pt-4">
              {/* Threshold line at 70% */}
              <div
                className="absolute inset-x-0 border-t border-dashed border-[#E59A38]/75 flex justify-end"
                style={{ bottom: '70%' }}
              >
                <span className="font-mono text-[9px] text-[#E59A38] -mt-3.5 bg-[#070D17] px-1">
                  Dwell alert threshold
                </span>
              </div>
              {hourly.map((d) => {
                const isSelected = d.h === hour;
                const peak = d.live >= 70;
                return (
                  <button
                    key={d.h}
                    type="button"
                    onClick={() => setHour(d.h)}
                    aria-label={`Inspect ${d.h}:00 occupancy`}
                    className="flex-1 h-full flex flex-col justify-end items-center gap-1 group focus-visible:outline-none"
                  >
                    <div className="w-full relative flex items-end justify-center h-full">
                      {/* Average ghost bar */}
                      <div
                        className="absolute w-full rounded-t bg-[#93A7C1]/25"
                        style={{ height: `${d.avg}%` }}
                      />
                      {/* Actual live pattern bar */}
                      <div
                        className={`relative w-[78%] rounded-t transition-all duration-300 ${
                          peak
                            ? isSelected
                              ? 'bg-[#E59A38]'
                              : 'bg-[#E59A38]/70'
                            : isSelected
                            ? 'bg-[#0DD3BC]'
                            : 'bg-[#0DD3BC]/60 group-hover:bg-[#0DD3BC]'
                        }`}
                        style={{ height: `${d.live}%` }}
                      />
                    </div>
                    <span className={`font-mono text-[9px] tabular-nums ${isSelected ? 'text-[#EEF3F8]' : 'text-[#93A7C1]'}`}>
                      {d.h}h
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EEF3F8]/10 text-xs">
              <div className="flex items-center gap-3 font-mono text-[11px]">
                <span className="text-[#EEF3F8]">{currentHour.h}:00</span>
                <span className="text-[#93A7C1]">Avg {currentHour.avg}%</span>
                <span className={overThreshold ? 'text-[#E59A38]' : 'text-[#0DD3BC]'}>
                  Live {currentHour.live}%
                </span>
              </div>
              <span className="text-[11px] text-[#B5C6DC]">
                {overThreshold
                  ? 'Queue spike hidden by daily average'
                  : 'Flow sits comfortably inside zone capacity'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <label htmlFor="understand-hour-slider" className="font-mono text-[10px] text-[#93A7C1] whitespace-nowrap">
              Time of day
            </label>
            <input
              id="understand-hour-slider"
              type="range"
              min={8}
              max={17}
              value={hour}
              onChange={(e) => setHour(Number(e.target.value))}
              className="w-full accent-[#0DD3BC] cursor-pointer"
            />
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 04 — EXPLORE: Dual Counterfactual Scenario Lab
 * ========================================================================== */
const ExploreVisual: React.FC<{
  mode: DimensionMode;
  onModeChange?: (m: DimensionMode) => void;
  compact?: boolean;
}> = ({ mode, onModeChange }) => {
  const isStrata = mode === 'strata';
  const [leverA, setLeverA] = useState<number>(35);
  const [leverB, setLeverB] = useState<number>(20);

  const accent = isStrata ? '#E59A38' : '#0DD3BC';

  const { baselinePts, scenarioPts, deltaLabel, statusLine } = useMemo(() => {
    const base = [24, 30, 35, 38, 41, 44, 46, 48];
    const pressure = isStrata
      ? (leverA - 20) * 0.42 + leverB * 0.35
      : (leverA - 25) * 0.55 - leverB * 0.42;

    const scen = base.map((v, i) => {
      const ramp = i / (base.length - 1);
      return Math.max(8, Math.min(92, v + pressure * ramp * ramp * 1.15));
    });

    const endDiff = Math.round(scen[scen.length - 1] - base[base.length - 1]);
    return {
      baselinePts: base,
      scenarioPts: scen,
      deltaLabel: `${endDiff >= 0 ? '+' : ''}${endDiff} pts`,
      statusLine: isStrata
        ? endDiff > 12
          ? 'Buffer headroom tightens early — consider pre-positioning liquidity.'
          : endDiff < -6
          ? 'Resilience expands above baseline projection.'
          : 'Institution tracks close to expected baseline corridor.'
        : endDiff > 12
        ? 'Queue dwell exceeds comfort limit — opening one extra desk offsets peak.'
        : endDiff < -6
        ? 'Extra staffing clears arrivals smoothly across all sites.'
        : 'Layout handles projected arrivals within steady dwell range.',
    };
  }, [isStrata, leverA, leverB]);

  const toPolyline = (pts: number[]) =>
    pts
      .map((v, idx) => {
        const x = 24 + idx * 54;
        const y = 148 - (v / 100) * 124;
        return `${x},${y.toFixed(1)}`;
      })
      .join(' ');

  const areaPath = useMemo(() => {
    const top = scenarioPts
      .map((v, i) => `${i === 0 ? 'M' : 'L'} ${24 + i * 54} ${(148 - (v / 100) * 124).toFixed(1)}`)
      .join(' ');
    const bot = [...baselinePts]
      .reverse()
      .map((v, i) => {
        const idx = baselinePts.length - 1 - i;
        return `L ${24 + idx * 54} ${(148 - (v / 100) * 124).toFixed(1)}`;
      })
      .join(' ');
    return `${top} ${bot} Z`;
  }, [baselinePts, scenarioPts]);

  return (
    <div className="space-y-4">
      <ModeSwitcher
        mode={mode}
        onChange={onModeChange}
        statusNote="Adjust levers to branch counterfactual path"
      />

      <div className="rounded-xl bg-[#070D17]/85 border border-[#EEF3F8]/10 p-3 sm:p-4">
        <svg viewBox="0 0 426 164" className="w-full h-auto block" role="img" aria-label="Counterfactual scenario branching chart">
          {[32, 68, 104, 140].map((y) => (
            <line key={y} x1="20" y1={y} x2="410" y2={y} stroke="rgba(238,243,248,0.07)" />
          ))}
          <path d={areaPath} fill={accent} fillOpacity={0.14} />
          <polyline
            fill="none"
            stroke="#93A7C1"
            strokeWidth={1.6}
            strokeDasharray="4 4"
            points={toPolyline(baselinePts)}
          />
          <polyline
            fill="none"
            stroke={accent}
            strokeWidth={2.5}
            points={toPolyline(scenarioPts)}
          />
          {scenarioPts.map((v, i) => (
            <circle
              key={i}
              cx={24 + i * 54}
              cy={148 - (v / 100) * 124}
              r={i === scenarioPts.length - 1 ? 4.5 : 2.5}
              fill={accent}
            />
          ))}
          <text x="24" y="18" fill="#93A7C1" fontSize="9" fontFamily="JetBrains Mono, monospace">
            BASELINE (dashed) vs COUNTERFACTUAL ({deltaLabel})
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3 rounded-xl bg-[#070D17]/75 border border-[#EEF3F8]/10 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <label htmlFor={`explore-a-${mode}`} className="text-[#EEF3F8] font-medium flex items-center gap-1.5">
              <Sliders className="w-3 h-3" style={{ color: accent }} />
              {isStrata ? 'Deposit timing slip' : 'Peak arrival surge'}
            </label>
            <span className="font-mono tabular-nums" style={{ color: accent }}>{leverA}%</span>
          </div>
          <input
            id={`explore-a-${mode}`}
            type="range"
            min={0}
            max={100}
            value={leverA}
            onChange={(e) => setLeverA(Number(e.target.value))}
            className="w-full cursor-pointer"
            style={{ accentColor: accent }}
          />
        </div>

        <div className="p-3 rounded-xl bg-[#070D17]/75 border border-[#EEF3F8]/10 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <label htmlFor={`explore-b-${mode}`} className="text-[#EEF3F8] font-medium flex items-center gap-1.5">
              <GitBranch className="w-3 h-3" style={{ color: accent }} />
              {isStrata ? 'Rate stress shift' : 'Active service desks'}
            </label>
            <span className="font-mono tabular-nums" style={{ color: accent }}>{leverB}%</span>
          </div>
          <input
            id={`explore-b-${mode}`}
            type="range"
            min={0}
            max={100}
            value={leverB}
            onChange={(e) => setLeverB(Number(e.target.value))}
            className="w-full cursor-pointer"
            style={{ accentColor: accent }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-[#B5C6DC]">{statusLine}</span>
        <button
          type="button"
          onClick={() => {
            setLeverA(35);
            setLeverB(20);
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#EEF3F8]/14 text-[11px] font-mono text-[#93A7C1] hover:text-[#EEF3F8]"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>
    </div>
  );
};

/* ============================================================================
 * 05 — DECIDE: Traceable Briefing Lineage / Zero-Footage Live Wall Alerts
 * ========================================================================== */
const DecideVisual: React.FC<{
  mode: DimensionMode;
  onModeChange?: (m: DimensionMode) => void;
  compact?: boolean;
}> = ({ mode, onModeChange }) => {
  const isStrata = mode === 'strata';
  const [selectedFinding, setSelectedFinding] = useState<number>(0);
  const [alertTriggered, setAlertTriggered] = useState<boolean>(false);

  const findings = [
    {
      title: 'Pre-position short-term liquidity ahead of peak cohort gap',
      lineage: ['Core Deposit Ledger', 'Rule: LCR-14d', 'Scenario: Timing -10d', 'ALCO Briefing'],
    },
    {
      title: 'Hold retail fee schedule until repayment variance normalises',
      lineage: ['Repayment Cohort Feed', 'Behavioural Model', 'Comparison vs Base', 'Pricing Memo'],
    },
  ];
  const activeFinding = findings[selectedFinding];

  const sites = [
    { name: 'North Lobby', occ: 42, dwell: '02:14', status: 'Steady' },
    { name: 'Central Branch', occ: alertTriggered ? 94 : 68, dwell: alertTriggered ? '06:42' : '03:08', status: alertTriggered ? 'Alert' : 'Steady' },
    { name: 'East Gate', occ: 51, dwell: '01:49', status: 'Steady' },
    { name: 'West Terminal', occ: 38, dwell: '01:22', status: 'Steady' },
  ];

  return (
    <div className="space-y-4">
      <ModeSwitcher
        mode={mode}
        onChange={onModeChange}
        statusNote={isStrata ? 'Click a finding to highlight lineage' : 'Simulated zero-footage live wall'}
      />

      {isStrata ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-2">
            {findings.map((f, idx) => {
              const active = idx === selectedFinding;
              return (
                <button
                  key={f.title}
                  type="button"
                  onClick={() => setSelectedFinding(idx)}
                  className={`text-left p-3.5 rounded-xl border transition-all flex items-start gap-2.5 ${
                    active
                      ? 'bg-[#E59A38]/12 border-[#E59A38]/55 text-[#EEF3F8]'
                      : 'bg-[#070D17]/75 border-[#EEF3F8]/10 text-[#93A7C1] hover:text-[#EEF3F8]'
                  }`}
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${active ? 'text-[#E59A38]' : 'text-[#6F829D]'}`}
                  />
                  <span className="text-xs font-medium leading-snug">{f.title}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl bg-[#070D17]/85 border border-[#EEF3F8]/10 p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#93A7C1] mb-2.5 flex items-center gap-1.5">
              <Layers className="w-3 h-3 text-[#E59A38]" />
              Traceable Rule &amp; Data Lineage
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {activeFinding.lineage.map((node, idx) => (
                <React.Fragment key={node}>
                  <span className="px-2.5 py-1.5 rounded-lg bg-[#0F1929] border border-[#E59A38]/40 text-[11px] font-mono text-[#EEF3F8]">
                    {node}
                  </span>
                  {idx < activeFinding.lineage.length - 1 && (
                    <span className="font-mono text-[#E59A38] text-xs">→</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            {sites.map((site) => {
              const isAlert = site.status === 'Alert';
              return (
                <div
                  key={site.name}
                  className={`p-3.5 rounded-xl border transition-all space-y-2 ${
                    isAlert
                      ? 'bg-[#E59A38]/14 border-[#E59A38]/70 shadow-[0_0_24px_rgba(229,154,56,0.22)]'
                      : 'bg-[#070D17]/80 border-[#EEF3F8]/12'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#EEF3F8] truncate">
                      {site.name}
                    </span>
                    <span
                      className={`font-mono text-[9.5px] uppercase px-1.5 py-0.5 rounded ${
                        isAlert
                          ? 'bg-[#E59A38] text-[#1A1004] font-bold'
                          : 'bg-[#0DD3BC]/15 text-[#0DD3BC]'
                      }`}
                    >
                      {site.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[#B5C6DC]">
                    <span>Load {site.occ}%</span>
                    <span>Dwell {site.dwell}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#0F1929] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${isAlert ? 'bg-[#E59A38]' : 'bg-[#0DD3BC]'}`}
                      style={{ width: `${site.occ}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#93A7C1]">
              <EyeOff className="w-3.5 h-3.5 text-[#0DD3BC]" />
              Zero video footage retained on wall
            </span>
            <button
              type="button"
              onClick={() => setAlertTriggered((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-mono border transition-colors ${
                alertTriggered
                  ? 'bg-[#0DD3BC]/16 border-[#0DD3BC]/45 text-[#0DD3BC]'
                  : 'bg-[#E59A38]/16 border-[#E59A38]/45 text-[#E59A38]'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              {alertTriggered ? 'Clear simulated alert' : 'Simulate threshold alert'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * PUBLIC SWITCHER COMPONENT
 * ========================================================================== */
export const DimensionVisual: React.FC<DimensionVisualProps> = ({
  dimensionId,
  mode,
  onModeChange,
  compact = false,
}) => {
  switch (dimensionId) {
    case 'observe':
      return <ObserveVisual mode={mode} onModeChange={onModeChange} compact={compact} />;
    case 'represent':
      return <RepresentVisual mode={mode} onModeChange={onModeChange} compact={compact} />;
    case 'understand':
      return <UnderstandVisual mode={mode} onModeChange={onModeChange} compact={compact} />;
    case 'explore':
      return <ExploreVisual mode={mode} onModeChange={onModeChange} compact={compact} />;
    case 'decide':
      return <DecideVisual mode={mode} onModeChange={onModeChange} compact={compact} />;
  }
};
