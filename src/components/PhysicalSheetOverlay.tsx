/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Maximize2,
  Play,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  ANALYTICAL_DIMENSIONS,
  BRAND_ASSETS,
  FIORA_BOUNDARIES,
  FIORA_IDENTITY,
  INSIGHT_ARTICLES,
  IRIS_CARD_DIVES,
  PRODUCTS,
  STRATA_CARD_DIVES,
} from '../data/fioraContent.ts';
import {
  ALL_PHYSICAL_SLAB_IDS,
  APPROACH_CONCEPT_NODE_IDS,
  INSIGHT_ARTICLE_NODE_IDS,
  IrisPillarId,
  PHYSICAL_SLAB_SPECS,
  PhysicalPageMode,
  PhysicalSlabId,
  PhysicalSlabSpec,
  StrataPillarId,
  resolveApproachDimForNode,
  resolveIrisPillar,
  resolveStrataPillar,
} from '../data/physicalPages.ts';
import { getNodeById } from '../data/spatialGraph.ts';
import {
  ContactPrefill,
  InsightCategory,
  ProductCardDive,
  ProductId,
  ProductPerspective,
} from '../types/index.ts';
import { HonestyTag } from './HonestyTag.tsx';
import {
  PhysicalContactChannelsCard,
  PhysicalContactFormBody,
} from './PhysicalContactSheet.tsx';
import { SlabCameraProjectionPayload } from './physicalSlabSystem.ts';

export interface PhysicalSheetOverlayRefs {
  viewRef: React.RefObject<HTMLDivElement | null>;
  cameraRef: React.RefObject<HTMLDivElement | null>;
  slabRefs: Record<PhysicalSlabId, React.RefObject<HTMLElement | null>>;
}

interface PhysicalSheetOverlayProps {
  mode: PhysicalPageMode;
  focusedNodeId: string;
  perspective: ProductPerspective;
  contactPrefill?: ContactPrefill;
  refs: PhysicalSheetOverlayRefs;
  onNavigateNode: (
    nodeId: string,
    opts?: {
      openState?: 'contextual' | 'expanded' | 'focus' | null;
      prefill?: ContactPrefill;
    }
  ) => void;
  onStartTour: () => void;
  onSlabHoverChange: (id: PhysicalSlabId | null) => void;
  onSlabFocusChange: (id: PhysicalSlabId | null) => void;
  onChangePerspective: (next: ProductPerspective) => void;
  onWatchVideo: (productId: ProductId) => void;
  onExpandPage: () => void;
  onFocusPage: () => void;
  onCloseToHome: () => void;
}

/**
 * Direct-DOM updater invoked inside the WebGL animation loop.
 * Writes exact CSS3D matrix3d transforms with zero React re-renders.
 */
export function applySlabProjectionToDom(
  refs: PhysicalSheetOverlayRefs,
  payload: SlabCameraProjectionPayload | null
): void {
  const viewEl = refs.viewRef.current;
  const camEl = refs.cameraRef.current;
  if (!viewEl || !camEl) return;

  if (!payload) {
    ALL_PHYSICAL_SLAB_IDS.forEach((id) => {
      const el = refs.slabRefs[id]?.current;
      if (el) {
        el.style.opacity = '0';
        el.style.visibility = 'hidden';
        el.style.pointerEvents = 'none';
      }
    });
    return;
  }

  viewEl.style.transform = payload.viewTransform;
  camEl.style.transform = payload.cameraTransform;

  ALL_PHYSICAL_SLAB_IDS.forEach((id) => {
    const el = refs.slabRefs[id]?.current;
    if (!el) return;
    const p = payload.slabs[id];
    if (!p || !p.visible) {
      el.style.opacity = '0';
      el.style.visibility = 'hidden';
      el.style.pointerEvents = 'none';
      return;
    }
    el.style.visibility = 'visible';
    el.style.opacity = p.frontOpacity.toFixed(3);
    el.style.pointerEvents = p.pointerEnabled ? 'auto' : 'none';
    el.style.transform = p.transform;
  });
}

const INSIGHT_CATEGORIES: InsightCategory[] = ['All', 'Systems', 'Strata', 'Iris'];

const STRATA_PILLARS: {
  slabId: PhysicalSlabId;
  pillarId: StrataPillarId;
  eyebrow: string;
  title: string;
  note: string;
  children: { nodeId: string; label: string }[];
}[] = [
  {
    slabId: 'strata-ref-core',
    pillarId: 'strata-customers',
    eyebrow: '01 · Core Model',
    title: 'Customers & Accounts',
    note: 'Entities, contracts, ontology wiring.',
    children: [
      { nodeId: 'strata-customers', label: 'Customers' },
      { nodeId: 'strata-products', label: 'Products' },
      { nodeId: 'strata-accounts', label: 'Accounts' },
      { nodeId: 'strata-relationships', label: 'Links' },
      { nodeId: 'strata-service-capacity', label: 'Capacity' },
    ],
  },
  {
    slabId: 'strata-ref-balance-sheet',
    pillarId: 'strata-balance-sheet',
    eyebrow: '02 · Capital',
    title: 'Balance Sheet',
    note: 'Live institutional assets & liabilities.',
    children: [
      { nodeId: 'strata-balance-sheet', label: 'Balance Sheet' },
      { nodeId: 'strata-assets', label: 'Assets' },
      { nodeId: 'strata-liabilities', label: 'Liabilities' },
    ],
  },
  {
    slabId: 'strata-ref-liquidity',
    pillarId: 'strata-liquidity',
    eyebrow: '03 · Cashflow',
    title: 'Liquidity',
    note: 'Cash buffers & intraday LCR headroom.',
    children: [{ nodeId: 'strata-liquidity', label: 'Liquidity Buffers' }],
  },
  {
    slabId: 'strata-ref-scenarios',
    pillarId: 'strata-scenarios',
    eyebrow: '04 · Simulation',
    title: 'Risk & Scenario Lab',
    note: 'Behavioural stress & counterfactuals.',
    children: [
      { nodeId: 'strata-scenarios', label: 'Scenario Lab' },
      { nodeId: 'strata-behaviour', label: 'Behaviour' },
      { nodeId: 'strata-credit', label: 'Credit' },
      { nodeId: 'strata-risk', label: 'Risk' },
    ],
  },
];

const IRIS_PILLARS: {
  slabId: PhysicalSlabId;
  pillarId: IrisPillarId;
  eyebrow: string;
  title: string;
  note: string;
  children: { nodeId: string; label: string }[];
}[] = [
  {
    slabId: 'iris-ref-pipeline',
    pillarId: 'iris-cameras',
    eyebrow: '01 · Ingestion',
    title: 'Capture & Tracking',
    note: 'Any camera in; zero video kept.',
    children: [
      { nodeId: 'iris-cameras', label: 'Cameras' },
      { nodeId: 'iris-detection', label: 'Detection' },
      { nodeId: 'iris-objects', label: 'Objects' },
      { nodeId: 'iris-tracking', label: 'Tracking' },
    ],
  },
  {
    slabId: 'iris-ref-zones',
    pillarId: 'iris-zones',
    eyebrow: '02 · Geometry',
    title: 'Spatial Zones',
    note: 'Doorway crossing lines & queue areas.',
    children: [
      { nodeId: 'iris-zones', label: 'Spatial Zones' },
      { nodeId: 'iris-environments', label: 'Environments' },
    ],
  },
  {
    slabId: 'iris-ref-occupancy',
    pillarId: 'iris-occupancy',
    eyebrow: '03 · Capacity',
    title: 'Occupancy & Flow',
    note: 'Live counts, dwell times & pressure.',
    children: [
      { nodeId: 'iris-occupancy', label: 'Occupancy' },
      { nodeId: 'iris-movement', label: 'Movement' },
      { nodeId: 'iris-capacity', label: 'Capacity' },
    ],
  },
  {
    slabId: 'iris-ref-events',
    pillarId: 'iris-events',
    eyebrow: '04 · Signals',
    title: 'Events & Patterns',
    note: 'Threshold alerts & hourly trends.',
    children: [
      { nodeId: 'iris-events', label: 'Events & Alerts' },
      { nodeId: 'iris-patterns', label: 'Patterns' },
    ],
  },
];

/** Clean inline SVG micro-diagrams ("What you see") tailored per card */
const CardMicroDiagram: React.FC<{
  kind: ProductCardDive['diagramKind'];
  shockRatio?: number;
}> = ({ kind, shockRatio = 0.35 }) => {
  if (kind === 'strata-ontology') {
    return (
      <svg viewBox="0 0 380 68" className="w-full h-[64px]" aria-hidden="true">
        <defs>
          <marker id="arrA" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#E59A38" />
          </marker>
        </defs>
        {[
          { x: 10, label: 'Customer', sub: 'Cohort' },
          { x: 106, label: 'Product', sub: 'Rules' },
          { x: 202, label: 'Account', sub: 'Balance' },
          { x: 298, label: 'Treasury', sub: 'Impact' },
        ].map((box, idx) => (
          <g key={box.label}>
            <rect
              x={box.x}
              y={12}
              width="74"
              height="42"
              rx="6"
              fill="#0A1424"
              stroke={idx === 3 ? '#E59A38' : 'rgba(229,154,56,0.45)'}
              strokeWidth="1.2"
            />
            <text x={box.x + 37} y={30} textAnchor="middle" fill="#EEF3F8" fontSize="11" fontWeight="600">
              {box.label}
            </text>
            <text x={box.x + 37} y={44} textAnchor="middle" fill="#93A7C1" fontSize="9.5">
              {box.sub}
            </text>
            {idx < 3 && (
              <line
                x1={box.x + 76}
                y1={33}
                x2={box.x + 92}
                y2={33}
                stroke="#E59A38"
                strokeWidth="1.4"
                markerEnd="url(#arrA)"
              />
            )}
          </g>
        ))}
      </svg>
    );
  }

  if (kind === 'strata-balance-sheet') {
    return (
      <svg viewBox="0 0 380 68" className="w-full h-[64px]" aria-hidden="true">
        <rect x="12" y="10" width="166" height="48" rx="6" fill="#0A1424" stroke="rgba(229,154,56,0.4)" />
        <rect x="20" y="34" width="66" height="14" rx="3" fill="#E59A38" fillOpacity="0.85" />
        <rect x="90" y="34" width="80" height="14" rx="3" fill="#7CC7E8" fillOpacity="0.6" />
        <text x="20" y="25" fill="#EEF3F8" fontSize="10.5" fontWeight="600">Assets (Loans &amp; Cash)</text>

        <rect x="202" y="10" width="166" height="48" rx="6" fill="#0A1424" stroke="rgba(229,154,56,0.4)" />
        <rect x="210" y="34" width="96" height="14" rx="3" fill="#E59A38" fillOpacity="0.65" />
        <rect x="310" y="34" width="50" height="14" rx="3" fill="#0DD3BC" fillOpacity="0.7" />
        <text x="210" y="25" fill="#EEF3F8" fontSize="10.5" fontWeight="600">Deposits + Equity</text>
      </svg>
    );
  }

  if (kind === 'strata-liquidity') {
    return (
      <svg viewBox="0 0 380 68" className="w-full h-[64px]" aria-hidden="true">
        <line x1="14" y1="48" x2="366" y2="48" stroke="#F07178" strokeDasharray="4 4" strokeOpacity="0.75" />
        <text x="364" y="61" textAnchor="end" fill="#F07178" fontSize="9.5">100% floor</text>
        <path
          d="M 16 18 Q 100 20, 175 26 T 275 30 T 362 22"
          fill="none"
          stroke="#0DD3BC"
          strokeWidth="2"
        />
        <path
          d="M 16 20 Q 105 28, 178 39 T 280 42 T 362 35"
          fill="none"
          stroke="#E59A38"
          strokeWidth="2"
          strokeDasharray="5 3"
        />
        <text x="16" y="12" fill="#97F2E8" fontSize="9.5">Baseline buffer</text>
        <text x="148" y="12" fill="#F2CFA0" fontSize="9.5">Delayed inflow</text>
      </svg>
    );
  }

  if (kind === 'strata-scenarios') {
    const endY = Math.round(24 + shockRatio * 34);
    const midY = Math.round(22 + shockRatio * 20);
    return (
      <svg viewBox="0 0 380 68" className="w-full h-[64px]" aria-hidden="true">
        <path d="M 16 20 C 120 20, 220 22, 360 18" fill="none" stroke="#0DD3BC" strokeWidth="2" />
        <path
          d={`M 16 20 C 120 22, 210 ${midY}, 360 ${endY}`}
          fill="none"
          stroke="#E59A38"
          strokeWidth="2.4"
        />
        <circle cx="120" cy="21" r="3.5" fill="#EEF3F8" />
        <circle cx="360" cy={endY} r="4.5" fill="#E59A38" />
        <text x="18" y="12" fill="#97F2E8" fontSize="9.5">Baseline</text>
        <text x="360" y={Math.min(64, endY + 12)} textAnchor="end" fill="#F2CFA0" fontSize="9.5">
          Counterfactual fork
        </text>
      </svg>
    );
  }

  if (kind === 'iris-capture') {
    return (
      <svg viewBox="0 0 380 68" className="w-full h-[64px]" aria-hidden="true">
        <rect x="8" y="14" width="84" height="40" rx="6" fill="#0A1424" stroke="#93A7C1" strokeOpacity="0.45" />
        <text x="50" y="31" textAnchor="middle" fill="#EEF3F8" fontSize="10.5" fontWeight="600">Camera Feed</text>
        <text x="50" y="45" textAnchor="middle" fill="#93A7C1" fontSize="9">RTSP / IP</text>

        <line x1="94" y1="34" x2="122" y2="34" stroke="#0DD3BC" strokeWidth="1.5" />

        <rect x="124" y="14" width="112" height="40" rx="6" fill="#0A1424" stroke="#F07178" strokeDasharray="4 3" />
        <text x="180" y="31" textAnchor="middle" fill="#FCD4D6" fontSize="10" fontWeight="600">Frame Discarded</text>
        <text x="180" y="45" textAnchor="middle" fill="#93A7C1" fontSize="9">0 video stored</text>

        <line x1="238" y1="34" x2="264" y2="34" stroke="#0DD3BC" strokeWidth="1.5" />

        <rect x="266" y="14" width="106" height="40" rx="6" fill="#0A1424" stroke="#0DD3BC" />
        <text x="319" y="31" textAnchor="middle" fill="#97F2E8" fontSize="10.5" fontWeight="600">Signals Stay</text>
        <text x="319" y="45" textAnchor="middle" fill="#EEF3F8" fontSize="9">Counts &amp; dwell</text>
      </svg>
    );
  }

  if (kind === 'iris-zones') {
    return (
      <svg viewBox="0 0 380 68" className="w-full h-[64px]" aria-hidden="true">
        <rect x="14" y="8" width="164" height="52" rx="6" fill="#0A1424" stroke="#0DD3BC" strokeOpacity="0.55" />
        <line x1="30" y1="8" x2="30" y2="60" stroke="#E59A38" strokeWidth="2" strokeDasharray="4 3" />
        <text x="96" y="38" textAnchor="middle" fill="#97F2E8" fontSize="10.5" fontWeight="600">Zone A · Entry &amp; Line</text>
        <rect x="196" y="8" width="170" height="52" rx="6" fill="#0A1424" stroke="#0DD3BC" strokeOpacity="0.4" />
        <circle cx="242" cy="34" r="4" fill="#0DD3BC" />
        <circle cx="268" cy="30" r="4" fill="#0DD3BC" />
        <circle cx="294" cy="38" r="4" fill="#E59A38" />
        <text x="281" y="54" textAnchor="middle" fill="#C5D5E8" fontSize="9.5">Zone B · Waiting</text>
      </svg>
    );
  }

  if (kind === 'iris-occupancy') {
    return (
      <svg viewBox="0 0 380 68" className="w-full h-[64px]" aria-hidden="true">
        {[24, 38, 52, 68, 86, 62, 40, 28, 45, 72].map((pct, i) => {
          const h = Math.round((pct / 100) * 44);
          const hot = pct >= 70;
          return (
            <rect
              key={i}
              x={16 + i * 35}
              y={54 - h}
              width="24"
              height={h}
              rx="4"
              fill={hot ? '#E59A38' : '#0DD3BC'}
              fillOpacity={hot ? 0.9 : 0.72}
            />
          );
        })}
        <text x="16" y="65" fill="#93A7C1" fontSize="9">Live queue pressure across hourly buckets</text>
      </svg>
    );
  }

  // 'iris-events'
  return (
    <svg viewBox="0 0 380 68" className="w-full h-[64px]" aria-hidden="true">
      <line x1="14" y1="22" x2="366" y2="22" stroke="#E59A38" strokeDasharray="4 4" />
      <text x="364" y="16" textAnchor="end" fill="#F2CFA0" fontSize="9.5">Capacity threshold</text>
      <path
        d="M 16 50 L 72 44 L 128 38 L 184 18 L 240 28 L 296 36 L 360 44"
        fill="none"
        stroke="#0DD3BC"
        strokeWidth="2.2"
      />
      <circle cx="184" cy="18" r="5" fill="#E59A38" stroke="#070D17" strokeWidth="1.5" />
      <text x="195" y="15" fill="#F2CFA0" fontSize="9.5" fontWeight="600">Threshold alert</text>
    </svg>
  );
};

export const PhysicalSheetOverlay: React.FC<PhysicalSheetOverlayProps> = ({
  mode,
  focusedNodeId,
  perspective,
  contactPrefill,
  refs,
  onNavigateNode,
  onStartTour,
  onSlabHoverChange,
  onSlabFocusChange,
  onChangePerspective,
  onWatchVideo,
  onExpandPage,
  onFocusPage,
  onCloseToHome,
}) => {
  const [insightFilter, setInsightFilter] = useState<InsightCategory>('All');
  const [approachLens, setApproachLens] = useState<'strata' | 'iris'>('strata');
  const [scenarioShock, setScenarioShock] = useState<number>(35);

  const hoverTimerRef = useRef<number | null>(null);
  const hoveredIdRef = useRef<PhysicalSlabId | null>(null);

  const strataProduct = PRODUCTS.find((p) => p.id === 'strata')!;
  const irisProduct = PRODUCTS.find((p) => p.id === 'iris')!;

  const simReadout = useMemo(() => {
    const t = scenarioShock / 100;
    return {
      depositFlow: `${(-2.4 * t).toFixed(1)}%`,
      lcrBuffer: `${Math.round(124 - 22 * t)}%`,
      creditProvision: `+${Math.round(4 + 19 * t)} bps`,
    };
  }, [scenarioShock]);

  const bindSlabInteraction = (slabId: PhysicalSlabId) => ({
    onPointerEnter: () => {
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
      }
      hoveredIdRef.current = slabId;
      hoverTimerRef.current = window.setTimeout(() => {
        if (hoveredIdRef.current === slabId) {
          onSlabHoverChange(slabId);
        }
      }, 600);
    },
    onPointerLeave: () => {
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
        hoverTimerRef.current = null;
      }
      if (hoveredIdRef.current === slabId) {
        hoveredIdRef.current = null;
        onSlabHoverChange(null);
      }
    },
    onFocusCapture: () => onSlabFocusChange(slabId),
    onBlurCapture: (e: React.FocusEvent<HTMLElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
        onSlabFocusChange(null);
      }
    },
  });

  const baseSlabStyle = (
    spec: PhysicalSlabSpec,
    bg = 'rgba(11, 19, 32, 0.97)'
  ): React.CSSProperties => ({
    position: 'absolute',
    left: 0,
    top: 0,
    width: `${spec.pxWidth}px`,
    height: `${spec.pxHeight}px`,
    opacity: 0,
    visibility: 'hidden',
    pointerEvents: 'none',
    transformOrigin: '50% 50%',
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
    backgroundColor: bg,
  });

  /** Support Card (Tier 2 — high-legibility >= 15px DOM copy -> >= 14px rendered) */
  const renderSupportCard = (
    spec: PhysicalSlabSpec,
    targetNodeId: string,
    parentNodeId: string,
    opts: {
      eyebrow: string;
      title: string;
      note: string;
      selected: boolean;
      dotColor?: string;
      compact?: boolean;
    }
  ) => (
    <article
      key={spec.id}
      ref={refs.slabRefs[spec.id] as React.RefObject<HTMLElement>}
      aria-label={`${opts.title} support card`}
      aria-current={opts.selected ? 'true' : undefined}
      style={baseSlabStyle(
        spec,
        opts.selected ? 'rgba(16, 29, 48, 0.98)' : 'rgba(10, 18, 31, 0.95)'
      )}
      className={`rounded-[6px] border transition-colors flex flex-col justify-between ${
        opts.compact ? 'px-3.5 py-2' : 'px-3.5 py-2.5'
      } text-[#EEF3F8] text-[17px] select-text`}
      data-slab-accent={spec.accentHex}
      {...bindSlabInteraction(spec.id)}
    >
      <button
        type="button"
        onClick={() =>
          onNavigateNode(opts.selected ? parentNodeId : targetNodeId, {
            openState: 'contextual',
          })
        }
        className="text-left w-full h-full flex flex-col justify-between text-[17px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EEF3F8] rounded"
      >
        <div className="flex items-center justify-between gap-2 w-full">
          <span
            className="font-mono text-[14.5px] tracking-wider uppercase truncate"
            style={{ color: opts.selected ? spec.accentHex : '#A6B9D1' }}
          >
            {opts.eyebrow}
          </span>
          <span className="flex items-center gap-1.5 shrink-0">
            {opts.selected && (
              <span className="font-mono text-[12px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/12 text-[#EEF3F8]">
                Active
              </span>
            )}
            {opts.dotColor && (
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: opts.dotColor }}
                aria-hidden="true"
              />
            )}
          </span>
        </div>

        <div className="space-y-0.5">
          <div
            className={`font-display font-semibold tracking-tight leading-tight text-[18px] ${
              opts.selected ? 'text-white' : 'text-[#EEF3F8]'
            }`}
          >
            {opts.title}
          </div>
          <p className="text-[17px] text-[#CBD8E8] leading-snug line-clamp-2">
            {opts.note}
          </p>
        </div>
      </button>
    </article>
  );

  /** Shared Active Main Panel Header */
  const renderSheetHeader = (
    eyebrow: string,
    accentHex: string,
    statusTag: 'live' | 'active' | 'module',
    opts?: {
      parentNav?: { nodeId: string; label: string };
      hideRead?: boolean;
    }
  ) => (
    <div className="px-5 py-3 border-b border-[#EEF3F8]/10 flex items-center justify-between gap-2 shrink-0 bg-[#08101C]">
      <div className="flex items-center gap-2 min-w-0">
        {opts?.parentNav ? (
          <button
            type="button"
            onClick={() =>
              onNavigateNode(opts.parentNav!.nodeId, { openState: 'contextual' })
            }
            className="font-mono text-[14.5px] tracking-wider uppercase hover:opacity-80 inline-flex items-center gap-1.5 whitespace-nowrap"
            style={{ color: accentHex }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {opts.parentNav.label}
          </button>
        ) : (
          <span
            className="font-mono text-[14.5px] tracking-wider uppercase whitespace-nowrap truncate"
            style={{ color: accentHex }}
          >
            {eyebrow}
          </span>
        )}
        <span className="text-[#566982]" aria-hidden="true">
          /
        </span>
        <HonestyTag status={statusTag} />
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {!opts?.hideRead && (
          <button
            type="button"
            onClick={onFocusPage}
            title="Open full reading mode"
            aria-label="Open full reading mode"
            className="px-2.5 py-1 rounded text-[14.5px] font-medium text-[#D0DCEA] hover:text-[#EEF3F8] hover:bg-white/8 transition-colors inline-flex items-center gap-1.5"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            Read
          </button>
        )}
        <button
          type="button"
          onClick={onCloseToHome}
          aria-label="Return to Universe Home"
          className="p-1.5 rounded text-[#A6B9D1] hover:text-[#EEF3F8] hover:bg-white/8 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  // =========================================================================
  // RESOLVED DATA PER DESTINATION (1 Active Panel per place)
  // =========================================================================
  const homeSpec = PHYSICAL_SLAB_SPECS['home-folio'];

  // Approach
  const isApproachDetail = mode === 'approach' && focusedNodeId !== 'approach';
  const approachDimIdx = ANALYTICAL_DIMENSIONS.findIndex(
    (d) => `dim-${d.id}` === focusedNodeId
  );
  const activeDim =
    approachDimIdx >= 0 ? ANALYTICAL_DIMENSIONS[approachDimIdx] : undefined;
  const isConceptNode = (APPROACH_CONCEPT_NODE_IDS as readonly string[]).includes(
    focusedNodeId
  );
  const activeConceptNode = isConceptNode ? getNodeById(focusedNodeId) : undefined;
  const linkedDimId = resolveApproachDimForNode(focusedNodeId);

  // Strata
  const isStrataDetail = mode === 'strata' && focusedNodeId !== 'strata';
  const activeStrataPillarId = resolveStrataPillar(focusedNodeId);
  const activeStrataPillarIdx = STRATA_PILLARS.findIndex(
    (p) => p.pillarId === activeStrataPillarId
  );
  const activeStrataPillar =
    activeStrataPillarIdx >= 0 ? STRATA_PILLARS[activeStrataPillarIdx] : STRATA_PILLARS[0];
  const strataDetailNode = getNodeById(focusedNodeId) || getNodeById('strata')!;
  const activeStrataDive = activeStrataPillarId
    ? STRATA_CARD_DIVES[activeStrataPillarId]
    : undefined;

  // Iris
  const isIrisDetail = mode === 'iris' && focusedNodeId !== 'iris';
  const activeIrisPillarId = resolveIrisPillar(focusedNodeId);
  const activeIrisPillarIdx = IRIS_PILLARS.findIndex(
    (p) => p.pillarId === activeIrisPillarId
  );
  const activeIrisPillar =
    activeIrisPillarIdx >= 0 ? IRIS_PILLARS[activeIrisPillarIdx] : IRIS_PILLARS[0];
  const irisDetailNode = getNodeById(focusedNodeId) || getNodeById('iris')!;
  const activeIrisDive = activeIrisPillarId
    ? IRIS_CARD_DIVES[activeIrisPillarId]
    : undefined;

  // Insights
  const isInsightsDetail = mode === 'insights' && focusedNodeId !== 'insights';
  const activeArticleIdx = INSIGHT_ARTICLE_NODE_IDS.indexOf(focusedNodeId);
  const activeArticle =
    activeArticleIdx >= 0 ? INSIGHT_ARTICLES[activeArticleIdx] : undefined;
  const filteredInsights =
    insightFilter === 'All'
      ? INSIGHT_ARTICLES
      : INSIGHT_ARTICLES.filter((a) => a.category === insightFilter);

  // About
  const isAboutDetail = mode === 'about' && focusedNodeId === 'about-purpose';

  return (
    <div
      aria-hidden={mode === 'none'}
      className="fixed inset-0 z-10 overflow-hidden pointer-events-none"
    >
      <div
        ref={refs.viewRef}
        style={{ position: 'absolute', inset: 0, transformOrigin: '0 0', pointerEvents: 'none' }}
      >
        <div
          ref={refs.cameraRef}
          style={{
            position: 'absolute',
            inset: 0,
            transformStyle: 'preserve-3d',
            pointerEvents: 'none',
          }}
        >
          {/* ===============================================================
              1. HOME HERO FLOATING PANEL (Exact A1 Copy)
             =============================================================== */}
          <main
            id={mode === 'home' ? 'main-content' : undefined}
            ref={refs.slabRefs['home-folio'] as React.RefObject<HTMLElement>}
            aria-label="FIORA introduction folio"
            style={baseSlabStyle(homeSpec, 'rgba(11, 19, 32, 0.96)')}
            className="rounded-[6px] border border-[#93A7C1]/30 px-5 py-3.5 flex flex-col justify-between text-[#EEF3F8] select-text"
            {...bindSlabInteraction('home-folio')}
          >
            <div className="space-y-1">
              <p className="font-mono text-[16.5px] tracking-[0.1em] uppercase text-[#A6B9D1]">
                FIORA · Analytics company
              </p>
              <h1 className="font-display text-[29px] font-bold tracking-tight leading-[1.06] text-[#EEF3F8]">
                {FIORA_IDENTITY.primaryTagline}
              </h1>
              <p className="text-[17.5px] text-[#D5E2F1] leading-[1.3]">
                We turn complex systems into living pictures you can explore, test and decide on.
              </p>
            </div>

            {/* 2 Product One-Liners */}
            <div className="space-y-1 pt-2 border-t border-[#EEF3F8]/10">
              <button
                type="button"
                onClick={() => onNavigateNode('strata', { openState: 'contextual' })}
                className="w-full text-left text-[16.5px] leading-snug text-[#D0DCEA] hover:text-white flex items-center justify-between gap-2 group"
              >
                <span>
                  <strong className="text-[#E59A38] font-semibold">Strata:</strong> see a bank as
                  a living system
                </span>
                <ArrowRight className="w-4 h-4 text-[#E59A38] shrink-0 opacity-75 group-hover:opacity-100" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateNode('iris', { openState: 'contextual' })}
                className="w-full text-left text-[16.5px] leading-snug text-[#D0DCEA] hover:text-white flex items-center justify-between gap-2 group"
              >
                <span>
                  <strong className="text-[#0DD3BC] font-semibold">Iris:</strong> see a physical
                  space as it really operates
                </span>
                <ArrowRight className="w-4 h-4 text-[#0DD3BC] shrink-0 opacity-75 group-hover:opacity-100" />
              </button>
            </div>

            {/* Single Primary CTA + Calm Secondary Link */}
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#EEF3F8]/10">
              <button
                type="button"
                onClick={onStartTour}
                className="px-4 py-1.5 rounded-[6px] text-[16.5px] font-semibold bg-[#EEF3F8] text-[#0A121F] hover:bg-white transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                Explore the universe <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateNode('contact', { openState: 'contextual' })}
                className="px-3 py-1.5 rounded-[6px] text-[16.5px] font-medium text-[#CBD8E8] hover:text-white hover:bg-white/8 transition-colors whitespace-nowrap"
              >
                Talk to FIORA
              </button>
            </div>
          </main>

          {/* ===============================================================
              2. APPROACH (5 Dimension Support Cards + 1 Active Main Panel)
             =============================================================== */}
          {ANALYTICAL_DIMENSIONS.map((dim) => {
            const sid = `approach-ref-${dim.id}` as PhysicalSlabId;
            const nid = `dim-${dim.id}`;
            const isSelected = linkedDimId === nid;
            return renderSupportCard(PHYSICAL_SLAB_SPECS[sid], nid, 'approach', {
              eyebrow: `${dim.index} · Dimension`,
              title: dim.title,
              note: dim.summary,
              selected: isSelected,
              dotColor: PHYSICAL_SLAB_SPECS[sid].accentHex,
              compact: true,
            });
          })}

          <main
            id={mode === 'approach' ? 'main-content' : undefined}
            ref={refs.slabRefs['approach-primary'] as React.RefObject<HTMLElement>}
            aria-label={activeDim?.title || activeConceptNode?.label || 'FIORA Approach'}
            style={baseSlabStyle(PHYSICAL_SLAB_SPECS['approach-primary'])}
            className="rounded-[6px] border border-[#B5C6DC]/38 flex flex-col text-[#EEF3F8] overflow-hidden select-text"
            {...bindSlabInteraction('approach-primary')}
          >
            {renderSheetHeader(
              isApproachDetail ? 'Approach' : 'Approach · 5 Dimensions',
              '#B5C6DC',
              activeDim ? activeDim.status : activeConceptNode?.statusTag || 'module',
              isApproachDetail
                ? { parentNav: { nodeId: 'approach', label: 'Approach overview' } }
                : undefined
            )}

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {activeDim ? (
                <>
                  <header className="space-y-1.5">
                    <h1 className="font-display text-[26px] font-bold tracking-tight leading-tight">
                      {activeDim.index} · {activeDim.title}
                    </h1>
                    <p className="text-[15.5px] text-[#D0DCEA] leading-relaxed">
                      {activeDim.summary}
                    </p>
                  </header>

                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EEF3F8]/10">
                    <span className="text-[14px] text-[#A6B9D1]">Domain expression</span>
                    <div className="inline-flex p-0.5 rounded-[5px] bg-[#070D17] border border-[#EEF3F8]/14">
                      {(['strata', 'iris'] as const).map((lens) => (
                        <button
                          key={lens}
                          type="button"
                          onClick={() => setApproachLens(lens)}
                          className={`px-3 py-1 rounded-[4px] text-[14px] font-medium capitalize transition-colors ${
                            approachLens === lens
                              ? lens === 'strata'
                                ? 'bg-[#E59A38] text-[#1A1004] font-semibold'
                                : 'bg-[#0DD3BC] text-[#06181A] font-semibold'
                              : 'text-[#A6B9D1] hover:text-[#EEF3F8]'
                          }`}
                        >
                          {lens}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div
                    className="p-4 rounded-lg border text-[15px] leading-relaxed text-[#EEF3F8]"
                    style={{
                      backgroundColor:
                        approachLens === 'strata'
                          ? 'rgba(229,154,56,0.09)'
                          : 'rgba(13,211,188,0.09)',
                      borderColor:
                        approachLens === 'strata'
                          ? 'rgba(229,154,56,0.38)'
                          : 'rgba(13,211,188,0.38)',
                    }}
                  >
                    <div
                      className="font-mono text-[13px] uppercase tracking-wider mb-1"
                      style={{ color: approachLens === 'strata' ? '#E59A38' : '#0DD3BC' }}
                    >
                      {approachLens === 'strata' ? 'FIORA Strata' : 'FIORA Iris'}
                    </div>
                    {approachLens === 'strata' ? activeDim.strataNote : activeDim.irisNote}
                  </div>
                </>
              ) : activeConceptNode ? (
                <>
                  <header className="space-y-2">
                    <h1 className="font-display text-[26px] font-bold tracking-tight leading-tight">
                      {activeConceptNode.label}
                    </h1>
                    <p className="text-[15.5px] text-[#EEF3F8] leading-relaxed">
                      {activeConceptNode.summary}
                    </p>
                    <p className="text-[15px] text-[#B5C6DC] leading-relaxed">
                      {activeConceptNode.whyItMatters}
                    </p>
                  </header>
                </>
              ) : (
                <>
                  <header className="space-y-2">
                    <h1 className="font-display text-[24px] font-bold tracking-tight leading-[1.14] text-[#EEF3F8]">
                      {FIORA_IDENTITY.beyondDashboards}
                    </h1>
                    <p className="text-[15.5px] text-[#C5D5E8] leading-relaxed">
                      {FIORA_IDENTITY.beyondDashboardsNote}
                    </p>
                  </header>

                  <div className="space-y-2 border-t border-[#EEF3F8]/10 pt-3">
                    <div className="font-mono text-[13px] uppercase tracking-wider text-[#A6B9D1]">
                      Core Concepts
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {APPROACH_CONCEPT_NODE_IDS.map((cid) => {
                        const cn = getNodeById(cid);
                        if (!cn) return null;
                        return (
                          <button
                            key={cid}
                            type="button"
                            onClick={() => onNavigateNode(cid, { openState: 'contextual' })}
                            className="px-3 py-1.5 rounded-[5px] border bg-[#070D17]/80 border-[#EEF3F8]/16 text-[#D0DCEA] hover:border-[#EEF3F8]/40 text-[14px] transition-colors"
                          >
                            {cn.shortLabel || cn.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="px-5 py-3 border-t border-[#EEF3F8]/10 bg-[#08101C] flex items-center justify-between gap-2 shrink-0">
              {activeDim ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={approachDimIdx <= 0}
                    onClick={() =>
                      onNavigateNode(`dim-${ANALYTICAL_DIMENSIONS[approachDimIdx - 1].id}`, {
                        openState: 'contextual',
                      })
                    }
                    className="px-3 py-1.5 rounded-[5px] border border-[#EEF3F8]/16 text-[14px] text-[#CBD8E8] disabled:opacity-35 hover:bg-white/8 inline-flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Prev
                  </button>
                  <button
                    type="button"
                    disabled={approachDimIdx >= ANALYTICAL_DIMENSIONS.length - 1}
                    onClick={() =>
                      onNavigateNode(`dim-${ANALYTICAL_DIMENSIONS[approachDimIdx + 1].id}`, {
                        openState: 'contextual',
                      })
                    }
                    className="px-3 py-1.5 rounded-[5px] border border-[#EEF3F8]/16 text-[14px] text-[#CBD8E8] disabled:opacity-35 hover:bg-white/8 inline-flex items-center gap-1"
                  >
                    Next <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigateNode('dim-observe', { openState: 'contextual' })}
                  className="px-4 py-1.5 rounded-[5px] text-[14.5px] font-semibold bg-[#EEF3F8] text-[#0A121F] hover:bg-white inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  Start at 01 Observe <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={onExpandPage}
                className="px-3.5 py-1.5 rounded-[5px] text-[14px] font-medium text-[#D0DCEA] border border-[#EEF3F8]/16 hover:bg-white/8 whitespace-nowrap"
              >
                Open 5 labs
              </button>
            </div>
          </main>

          {/* ===============================================================
              3. STRATA (4 Support Cards + 1 Seamless Active Main Panel)
             =============================================================== */}
          {STRATA_PILLARS.map((pillar) =>
            renderSupportCard(
              PHYSICAL_SLAB_SPECS[pillar.slabId],
              pillar.pillarId,
              'strata',
              {
                eyebrow: pillar.eyebrow,
                title: pillar.title,
                note: pillar.note,
                selected: activeStrataPillarId === pillar.pillarId,
                dotColor: '#E59A38',
              }
            )
          )}

          <main
            id={mode === 'strata' ? 'main-content' : undefined}
            ref={refs.slabRefs['strata-primary'] as React.RefObject<HTMLElement>}
            aria-label={isStrataDetail ? `${strataDetailNode.label} — FIORA Strata` : 'FIORA Strata'}
            style={baseSlabStyle(PHYSICAL_SLAB_SPECS['strata-primary'])}
            className="rounded-[6px] border border-[#E59A38]/42 flex flex-col text-[#EEF3F8] overflow-hidden select-text"
            {...bindSlabInteraction('strata-primary')}
          >
            {renderSheetHeader(
              isStrataDetail ? `Strata › ${activeStrataPillar.title}` : 'Strata · Live Twin',
              '#E59A38',
              isStrataDetail ? strataDetailNode.statusTag : 'live',
              isStrataDetail
                ? { parentNav: { nodeId: 'strata', label: 'Strata overview' } }
                : undefined
            )}

            <div className="flex-1 overflow-y-auto px-5 py-3.5 space-y-3">
              {isStrataDetail && activeStrataDive ? (
                <>
                  {activeStrataPillar.children.length > 1 && (
                    <div className="flex flex-wrap gap-1.5 pb-2 border-b border-[#EEF3F8]/10">
                      {activeStrataPillar.children.map((ch) => {
                        const active = focusedNodeId === ch.nodeId;
                        return (
                          <button
                            key={ch.nodeId}
                            type="button"
                            onClick={() => onNavigateNode(ch.nodeId, { openState: 'contextual' })}
                            className={`px-2.5 py-1 rounded-[4px] border text-[14.5px] transition-colors ${
                              active
                                ? 'bg-[#E59A38] text-[#1A1004] border-[#E59A38] font-semibold'
                                : 'bg-[#070D17]/80 border-[#E59A38]/30 text-[#F2CFA0] hover:bg-[#E59A38]/12'
                            }`}
                          >
                            {ch.label}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <header className="space-y-1">
                    <h1 className="font-display text-[24px] font-bold tracking-tight leading-tight">
                      {strataDetailNode.label}
                    </h1>
                    <p className="text-[15px] text-[#EEF3F8] leading-snug">
                      {activeStrataDive.problemHeadline}
                    </p>
                  </header>

                  {/* How FIORA solves it (switches cleanly with Business / Technology lens) */}
                  <div className="p-3 rounded-[6px] bg-[#070D17]/85 border border-[#E59A38]/28 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[12.5px] uppercase tracking-wider text-[#E59A38]">
                        {perspective === 'technology' ? 'Architecture' : 'How FIORA solves it'}
                      </span>
                      <div className="inline-flex rounded bg-[#0B1424] border border-[#EEF3F8]/14 p-0.5">
                        {(['business', 'technology'] as const).map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => onChangePerspective(p)}
                            className={`px-2.5 py-0.5 rounded text-[14.5px] capitalize ${
                              perspective === p
                                ? 'bg-[#EEF3F8] text-[#0A121F] font-semibold'
                                : 'text-[#A6B9D1]'
                            }`}
                          >
                            {p === 'technology' ? 'Tech' : 'Biz'}
                          </button>
                        ))}
                      </div>
                    </div>
                    <p className="text-[15px] text-[#D0DCEA] leading-snug">
                      {perspective === 'technology'
                        ? activeStrataDive.techArchitectureNote
                        : activeStrataDive.howFioraSolves}
                    </p>
                  </div>

                  {/* What you see SVG diagram + Illustrative callout / Scenario Lab slider */}
                  <div className="p-3 rounded-[6px] bg-[#070D17] border border-[#EEF3F8]/12 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[13px] font-mono">
                      <span className="text-[#CBD8E8]">{activeStrataDive.whatYouSeeTitle}</span>
                      <span className="text-[#E59A38]">Illustrative</span>
                    </div>

                    <CardMicroDiagram
                      kind={activeStrataDive.diagramKind}
                      shockRatio={scenarioShock / 100}
                    />

                    {activeStrataPillarId === 'strata-scenarios' ? (
                      <div className="pt-1 space-y-2 border-t border-[#EEF3F8]/10">
                        <div className="flex items-center justify-between text-[13.5px]">
                          <label htmlFor="strata-panel-shock" className="text-[#CBD8E8] font-medium">
                            Test deposit outflow shock
                          </label>
                          <span className="font-mono text-[#E59A38]">
                            Illustrative · {scenarioShock}%
                          </span>
                        </div>
                        <input
                          id="strata-panel-shock"
                          type="range"
                          min={0}
                          max={100}
                          value={scenarioShock}
                          onChange={(e) => setScenarioShock(Number(e.target.value))}
                          className="w-full accent-[#E59A38] cursor-pointer"
                        />
                        <div className="grid grid-cols-3 gap-1.5 text-[13.5px]">
                          <div className="px-2 py-1 rounded bg-[#0C1728]">
                            <div className="text-[#9BB0CB] text-[12px]">Deposit Flow</div>
                            <div className="font-mono font-semibold text-[#EEF3F8]">
                              {simReadout.depositFlow}
                            </div>
                          </div>
                          <div className="px-2 py-1 rounded bg-[#0C1728]">
                            <div className="text-[#9BB0CB] text-[12px]">LCR Buffer</div>
                            <div className="font-mono font-semibold text-[#E59A38]">
                              {simReadout.lcrBuffer}
                            </div>
                          </div>
                          <div className="px-2 py-1 rounded bg-[#0C1728]">
                            <div className="text-[#9BB0CB] text-[12px]">Credit Prov.</div>
                            <div className="font-mono font-semibold text-[#EEF3F8]">
                              {simReadout.creditProvision}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2 text-[13.5px] pt-1 border-t border-[#EEF3F8]/10 font-mono text-[#F2CFA0]">
                        <span>{activeStrataDive.illustrativeBaseline}</span>
                        <span>→ {activeStrataDive.illustrativeShift}</span>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <header className="space-y-1.5">
                    <h1 className="font-display text-[28px] font-bold tracking-tight leading-tight">
                      FIORA Strata
                    </h1>
                    <p className="text-[16px] text-[#EEF3F8] font-medium leading-[1.38]">
                      {strataProduct.headline}
                    </p>
                  </header>

                  {/* 3-Column Problem -> Approach -> Result Strip */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="p-2.5 rounded-[5px] bg-[#070D17]/80 border border-[#EEF3F8]/10 space-y-1">
                      <div className="font-mono text-[12.5px] uppercase text-[#9BB0CB]">Problem</div>
                      <p className="text-[14.8px] text-[#D0DCEA] leading-snug">
                        Siloed ratios lag behind portfolio shifts.
                      </p>
                    </div>
                    <div className="p-2.5 rounded-[5px] bg-[#070D17]/80 border border-[#E59A38]/32 space-y-1">
                      <div className="font-mono text-[12.5px] uppercase text-[#E59A38]">Approach</div>
                      <p className="text-[14.8px] text-[#EEF3F8] leading-snug">
                        Live customer-to-balance-sheet twin.
                      </p>
                    </div>
                    <div className="p-2.5 rounded-[5px] bg-[#070D17]/80 border border-[#EEF3F8]/10 space-y-1">
                      <div className="font-mono text-[12.5px] uppercase text-[#9BB0CB]">Result</div>
                      <p className="text-[14.8px] text-[#D0DCEA] leading-snug">
                        Test liquidity &amp; risk before rollout.
                      </p>
                    </div>
                  </div>

                  {/* Audience Lens */}
                  <div className="space-y-2 pt-1 border-t border-[#EEF3F8]/10">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[15px] text-[#A6B9D1]">Audience lens</span>
                      <div
                        role="tablist"
                        aria-label="FIORA Strata audience perspective"
                        className="inline-flex p-0.5 rounded-[5px] bg-[#070D17] border border-[#EEF3F8]/14"
                      >
                        {(['business', 'technology'] as const).map((p) => (
                          <button
                            key={p}
                            type="button"
                            role="tab"
                            aria-selected={perspective === p}
                            onClick={() => onChangePerspective(p)}
                            className={`px-3 py-1 rounded-[4px] text-[15px] font-medium capitalize transition-colors ${
                              perspective === p
                                ? 'bg-[#EEF3F8] text-[#0A121F] font-semibold'
                                : 'text-[#A6B9D1] hover:text-[#EEF3F8]'
                            }`}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>

                    <p className="text-[15.5px] text-[#C5D5E8] leading-relaxed">
                      {perspective === 'technology'
                        ? strataProduct.technologyPerspective.processingSummary
                        : strataProduct.businessPerspective.problemAddressed}
                    </p>
                  </div>
                </>
              )}
            </div>

            <div className="px-5 py-3 border-t border-[#EEF3F8]/10 bg-[#08101C] flex items-center justify-between gap-2 shrink-0">
              {isStrataDetail ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={activeStrataPillarIdx <= 0}
                    onClick={() =>
                      onNavigateNode(STRATA_PILLARS[activeStrataPillarIdx - 1].pillarId, {
                        openState: 'contextual',
                      })
                    }
                    className="px-2.5 py-1.5 rounded-[5px] border border-[#EEF3F8]/16 text-[14.8px] text-[#CBD8E8] disabled:opacity-35 hover:bg-white/8 inline-flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Prev
                  </button>
                  <button
                    type="button"
                    disabled={activeStrataPillarIdx >= STRATA_PILLARS.length - 1}
                    onClick={() =>
                      onNavigateNode(STRATA_PILLARS[activeStrataPillarIdx + 1].pillarId, {
                        openState: 'contextual',
                      })
                    }
                    className="px-2.5 py-1.5 rounded-[5px] border border-[#EEF3F8]/16 text-[14.8px] text-[#CBD8E8] disabled:opacity-35 hover:bg-white/8 inline-flex items-center gap-1"
                  >
                    Next <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onExpandPage}
                  className="px-4 py-1.5 rounded-[5px] text-[15px] font-semibold bg-[#E59A38] text-[#1A1004] hover:bg-[#EDA94D] inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  Open Scenario Lab <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onWatchVideo('strata')}
                  className="px-3 py-1.5 rounded-[5px] text-[14.8px] text-[#F2CFA0] border border-[#E59A38]/35 hover:bg-[#E59A38]/12 inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" /> Film
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onNavigateNode('contact', {
                      openState: 'contextual',
                      prefill: { product: 'strata', environment: strataProduct.audiences[0] },
                    })
                  }
                  className="text-[14.8px] text-[#CBD8E8] hover:text-[#EEF3F8] whitespace-nowrap"
                >
                  Discuss
                </button>
              </div>
            </div>
          </main>

          {/* ===============================================================
              4. IRIS (4 Support Cards + 1 Seamless Active Main Panel)
             =============================================================== */}
          {IRIS_PILLARS.map((pillar) =>
            renderSupportCard(
              PHYSICAL_SLAB_SPECS[pillar.slabId],
              pillar.pillarId,
              'iris',
              {
                eyebrow: pillar.eyebrow,
                title: pillar.title,
                note: pillar.note,
                selected: activeIrisPillarId === pillar.pillarId,
                dotColor: '#0DD3BC',
              }
            )
          )}

          <main
            id={mode === 'iris' ? 'main-content' : undefined}
            ref={refs.slabRefs['iris-primary'] as React.RefObject<HTMLElement>}
            aria-label={isIrisDetail ? `${irisDetailNode.label} — FIORA Iris` : 'FIORA Iris'}
            style={baseSlabStyle(PHYSICAL_SLAB_SPECS['iris-primary'])}
            className="rounded-[6px] border border-[#0DD3BC]/42 flex flex-col text-[#EEF3F8] overflow-hidden select-text"
            {...bindSlabInteraction('iris-primary')}
          >
            {renderSheetHeader(
              isIrisDetail ? `Iris › ${activeIrisPillar.title}` : 'Iris · Live Spaces',
              '#0DD3BC',
              isIrisDetail ? irisDetailNode.statusTag : 'live',
              isIrisDetail
                ? { parentNav: { nodeId: 'iris', label: 'Iris overview' } }
                : undefined
            )}

            <div className="flex-1 overflow-y-auto px-5 py-3.5 space-y-3">
              {isIrisDetail && activeIrisDive ? (
                <>
                  {activeIrisPillar.children.length > 1 && (
                    <div className="flex flex-wrap gap-1.5 pb-2 border-b border-[#EEF3F8]/10">
                      {activeIrisPillar.children.map((ch) => {
                        const active = focusedNodeId === ch.nodeId;
                        return (
                          <button
                            key={ch.nodeId}
                            type="button"
                            onClick={() => onNavigateNode(ch.nodeId, { openState: 'contextual' })}
                            className={`px-2.5 py-1 rounded-[4px] border text-[13.5px] transition-colors ${
                              active
                                ? 'bg-[#0DD3BC] text-[#06181A] border-[#0DD3BC] font-semibold'
                                : 'bg-[#070D17]/80 border-[#0DD3BC]/30 text-[#97F2E8] hover:bg-[#0DD3BC]/12'
                            }`}
                          >
                            {ch.label}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <header className="space-y-1">
                    <h1 className="font-display text-[24px] font-bold tracking-tight leading-tight">
                      {irisDetailNode.label}
                    </h1>
                    <p className="text-[15px] text-[#EEF3F8] leading-snug">
                      {activeIrisDive.problemHeadline}
                    </p>
                  </header>

                  <div className="p-3 rounded-[6px] bg-[#070D17]/85 border border-[#0DD3BC]/28 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[12.5px] uppercase tracking-wider text-[#0DD3BC]">
                        {perspective === 'technology' ? 'Architecture' : 'How FIORA solves it'}
                      </span>
                      <div className="inline-flex rounded bg-[#0B1424] border border-[#EEF3F8]/14 p-0.5">
                        {(['business', 'technology'] as const).map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => onChangePerspective(p)}
                            className={`px-2 py-0.5 rounded text-[12.5px] capitalize ${
                              perspective === p
                                ? 'bg-[#EEF3F8] text-[#0A121F] font-semibold'
                                : 'text-[#A6B9D1]'
                            }`}
                          >
                            {p === 'technology' ? 'Tech' : 'Biz'}
                          </button>
                        ))}
                      </div>
                    </div>
                    <p className="text-[14.5px] text-[#D0DCEA] leading-snug">
                      {perspective === 'technology'
                        ? activeIrisDive.techArchitectureNote
                        : activeIrisDive.howFioraSolves}
                    </p>
                  </div>

                  <div className="p-3 rounded-[6px] bg-[#070D17] border border-[#EEF3F8]/12 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[13px] font-mono">
                      <span className="text-[#CBD8E8]">{activeIrisDive.whatYouSeeTitle}</span>
                      <span className="text-[#0DD3BC]">Illustrative</span>
                    </div>

                    <CardMicroDiagram kind={activeIrisDive.diagramKind} />

                    <div className="flex items-center justify-between gap-2 text-[13.5px] pt-1 border-t border-[#EEF3F8]/10 font-mono text-[#97F2E8]">
                      <span>{activeIrisDive.illustrativeBaseline}</span>
                      <span>· {activeIrisDive.illustrativeShift}</span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <header className="space-y-1.5">
                    <h1 className="font-display text-[28px] font-bold tracking-tight leading-tight">
                      FIORA Iris
                    </h1>
                    <p className="text-[16px] text-[#EEF3F8] font-medium leading-[1.38]">
                      {irisProduct.headline}
                    </p>
                    <p className="font-mono text-[14.5px] text-[#0DD3BC] inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      USB · IP · NVR · RTSP · CVBS — does not store video
                    </p>
                  </header>

                  {/* 3-Column Problem -> Approach -> Result Strip */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="p-2.5 rounded-[5px] bg-[#070D17]/80 border border-[#EEF3F8]/10 space-y-1">
                      <div className="font-mono text-[12.5px] uppercase text-[#9BB0CB]">Problem</div>
                      <p className="text-[14.8px] text-[#D0DCEA] leading-snug">
                        Passive CCTV leaves queues unmeasured.
                      </p>
                    </div>
                    <div className="p-2.5 rounded-[5px] bg-[#070D17]/80 border border-[#0DD3BC]/32 space-y-1">
                      <div className="font-mono text-[12.5px] uppercase text-[#0DD3BC]">Approach</div>
                      <p className="text-[14.8px] text-[#EEF3F8] leading-snug">
                        Live zones &amp; dwell; raw frames discarded.
                      </p>
                    </div>
                    <div className="p-2.5 rounded-[5px] bg-[#070D17]/80 border border-[#EEF3F8]/10 space-y-1">
                      <div className="font-mono text-[12.5px] uppercase text-[#9BB0CB]">Result</div>
                      <p className="text-[14.8px] text-[#D0DCEA] leading-snug">
                        Instant flow alerts across every site.
                      </p>
                    </div>
                  </div>

                  {/* Audience Lens */}
                  <div className="space-y-2 pt-1 border-t border-[#EEF3F8]/10">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[15px] text-[#A6B9D1]">Audience lens</span>
                      <div
                        role="tablist"
                        aria-label="FIORA Iris audience perspective"
                        className="inline-flex p-0.5 rounded-[5px] bg-[#070D17] border border-[#EEF3F8]/14"
                      >
                        {(['business', 'technology'] as const).map((p) => (
                          <button
                            key={p}
                            type="button"
                            role="tab"
                            aria-selected={perspective === p}
                            onClick={() => onChangePerspective(p)}
                            className={`px-3 py-1 rounded-[4px] text-[15px] font-medium capitalize transition-colors ${
                              perspective === p
                                ? 'bg-[#EEF3F8] text-[#0A121F] font-semibold'
                                : 'text-[#A6B9D1] hover:text-[#EEF3F8]'
                            }`}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>

                    <p className="text-[15.5px] text-[#C5D5E8] leading-relaxed">
                      {perspective === 'technology'
                        ? irisProduct.technologyPerspective.processingSummary
                        : irisProduct.businessPerspective.problemAddressed}
                    </p>
                  </div>
                </>
              )}
            </div>

            <div className="px-5 py-3 border-t border-[#EEF3F8]/10 bg-[#08101C] flex items-center justify-between gap-2 shrink-0">
              {isIrisDetail ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={activeIrisPillarIdx <= 0}
                    onClick={() =>
                      onNavigateNode(IRIS_PILLARS[activeIrisPillarIdx - 1].pillarId, {
                        openState: 'contextual',
                      })
                    }
                    className="px-2.5 py-1.5 rounded-[5px] border border-[#EEF3F8]/16 text-[14.8px] text-[#CBD8E8] disabled:opacity-35 hover:bg-white/8 inline-flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Prev
                  </button>
                  <button
                    type="button"
                    disabled={activeIrisPillarIdx >= IRIS_PILLARS.length - 1}
                    onClick={() =>
                      onNavigateNode(IRIS_PILLARS[activeIrisPillarIdx + 1].pillarId, {
                        openState: 'contextual',
                      })
                    }
                    className="px-2.5 py-1.5 rounded-[5px] border border-[#EEF3F8]/16 text-[14.8px] text-[#CBD8E8] disabled:opacity-35 hover:bg-white/8 inline-flex items-center gap-1"
                  >
                    Next <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onExpandPage}
                  className="px-4 py-1.5 rounded-[5px] text-[15px] font-semibold bg-[#0DD3BC] text-[#06181A] hover:bg-[#24E3CE] inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  Open Split Lab <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onWatchVideo('iris')}
                  className="px-3 py-1.5 rounded-[5px] text-[14.8px] text-[#97F2E8] border border-[#0DD3BC]/35 hover:bg-[#0DD3BC]/12 inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" /> Film
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onNavigateNode('contact', {
                      openState: 'contextual',
                      prefill: { product: 'iris', environment: irisProduct.audiences[0] },
                    })
                  }
                  className="text-[14.8px] text-[#CBD8E8] hover:text-[#EEF3F8] whitespace-nowrap"
                >
                  Discuss
                </button>
              </div>
            </div>
          </main>

          {/* ===============================================================
              5. INSIGHTS (3 Essay Cards + 1 Active Main Reader Panel)
             =============================================================== */}
          {INSIGHT_ARTICLES.map((art, i) => {
            const sid = `insights-ref-${i}` as PhysicalSlabId;
            const nid = INSIGHT_ARTICLE_NODE_IDS[i];
            const isSelected = focusedNodeId === nid;
            return renderSupportCard(PHYSICAL_SLAB_SPECS[sid], nid, 'insights', {
              eyebrow: `${art.category} · ${art.readTime}`,
              title: art.title,
              note: art.summary,
              selected: isSelected,
              dotColor: PHYSICAL_SLAB_SPECS[sid].accentHex,
            });
          })}

          <main
            id={mode === 'insights' ? 'main-content' : undefined}
            ref={refs.slabRefs['insights-primary'] as React.RefObject<HTMLElement>}
            aria-label={activeArticle ? activeArticle.title : 'FIORA Insights'}
            style={baseSlabStyle(PHYSICAL_SLAB_SPECS['insights-primary'])}
            className="rounded-[6px] border border-[#7CC7E8]/38 flex flex-col text-[#EEF3F8] overflow-hidden select-text"
            {...bindSlabInteraction('insights-primary')}
          >
            {renderSheetHeader(
              activeArticle ? `Insights › ${activeArticle.category}` : 'Insights · Analytical Notes',
              '#7CC7E8',
              'live',
              isInsightsDetail
                ? { parentNav: { nodeId: 'insights', label: 'All insights' } }
                : undefined
            )}

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {activeArticle ? (
                <>
                  <header className="space-y-2 border-b border-[#EEF3F8]/10 pb-3">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[13.5px] text-[#A6B9D1]">
                      <span className="text-[#7CC7E8] uppercase">{activeArticle.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {activeArticle.readTime}
                      </span>
                    </div>
                    <h1 className="font-display text-[23px] font-bold tracking-tight leading-snug">
                      {activeArticle.title}
                    </h1>
                    <p className="text-[15px] text-[#C5D5E8] leading-relaxed">
                      {activeArticle.summary}
                    </p>
                  </header>

                  <div className="space-y-3">
                    {activeArticle.sections.map((sec) => (
                      <section key={sec.heading} className="space-y-1">
                        <h2 className="text-[16px] font-semibold text-[#EEF3F8]">
                          {sec.heading}
                        </h2>
                        <p className="text-[15px] text-[#B5C6DC] leading-relaxed">
                          {sec.body}
                        </p>
                      </section>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <header className="space-y-1.5">
                    <h1 className="font-display text-[26px] font-bold tracking-tight leading-tight">
                      Analytical notes.
                    </h1>
                    <p className="text-[15px] text-[#C5D5E8] leading-relaxed">
                      Three concise notes on living system models, institutional structure, and privacy-first vision.
                    </p>
                  </header>

                  <div className="flex flex-wrap gap-1.5 pb-2 border-b border-[#EEF3F8]/10">
                    {INSIGHT_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setInsightFilter(cat)}
                        className={`px-3 py-1 rounded-[4px] border text-[13.5px] transition-colors ${
                          insightFilter === cat
                            ? 'bg-[#EEF3F8] text-[#0A121F] border-[#EEF3F8] font-semibold'
                            : 'bg-[#070D17] text-[#A6B9D1] border-[#EEF3F8]/14 hover:text-[#EEF3F8]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-2">
                    {filteredInsights.map((art) => {
                      const nid = `article-${art.id}`;
                      const catColor =
                        art.category === 'Strata'
                          ? '#E59A38'
                          : art.category === 'Iris'
                          ? '#0DD3BC'
                          : '#7CC7E8';
                      return (
                        <button
                          key={art.id}
                          type="button"
                          onClick={() => onNavigateNode(nid, { openState: 'contextual' })}
                          className="w-full text-left px-3.5 py-2.5 rounded-[5px] bg-[#070D17]/85 border border-[#EEF3F8]/12 hover:border-[#EEF3F8]/38 transition-colors flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <span
                              style={{ color: catColor }}
                              className="font-mono text-[13px] uppercase block"
                            >
                              {art.category} · {art.readTime}
                            </span>
                            <div className="text-[15.5px] font-semibold text-[#EEF3F8] truncate">
                              {art.title}
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-[#A6B9D1] shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            <div className="px-5 py-3 border-t border-[#EEF3F8]/10 bg-[#08101C] flex items-center justify-between gap-2 shrink-0">
              {activeArticle ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={activeArticleIdx <= 0}
                    onClick={() =>
                      onNavigateNode(INSIGHT_ARTICLE_NODE_IDS[activeArticleIdx - 1], {
                        openState: 'contextual',
                      })
                    }
                    className="px-3 py-1.5 rounded-[5px] border border-[#EEF3F8]/16 text-[14px] text-[#CBD8E8] disabled:opacity-35 hover:bg-white/8 inline-flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Prev
                  </button>
                  <button
                    type="button"
                    disabled={
                      activeArticleIdx < 0 ||
                      activeArticleIdx >= INSIGHT_ARTICLE_NODE_IDS.length - 1
                    }
                    onClick={() =>
                      onNavigateNode(INSIGHT_ARTICLE_NODE_IDS[activeArticleIdx + 1], {
                        openState: 'contextual',
                      })
                    }
                    className="px-3 py-1.5 rounded-[5px] border border-[#EEF3F8]/16 text-[14px] text-[#CBD8E8] disabled:opacity-35 hover:bg-white/8 inline-flex items-center gap-1"
                  >
                    Next <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onExpandPage}
                  className="px-4 py-1.5 rounded-[5px] text-[14.5px] font-semibold bg-[#7CC7E8] text-[#061521] hover:bg-[#95D6F2] inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  Open full index <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={onFocusPage}
                className="px-3 py-1.5 rounded-[5px] text-[14px] text-[#CBD8E8] border border-[#EEF3F8]/16 hover:bg-white/8 whitespace-nowrap"
              >
                Full reader
              </button>
            </div>
          </main>

          {/* ===============================================================
              6. ABOUT (Purpose Support Card + 1 Active Company Panel)
             =============================================================== */}
          {renderSupportCard(
            PHYSICAL_SLAB_SPECS['about-ref-purpose'],
            'about-purpose',
            'about',
            {
              eyebrow: '01 · Boundaries',
              title: 'Purpose & Focus',
              note: 'Clear focus: FIORA Strata & Iris.',
              selected: isAboutDetail,
              dotColor: '#CBD8E8',
            }
          )}

          <main
            id={mode === 'about' ? 'main-content' : undefined}
            ref={refs.slabRefs['about-primary'] as React.RefObject<HTMLElement>}
            aria-label={isAboutDetail ? 'FIORA Purpose & Boundaries' : 'About FIORA'}
            style={baseSlabStyle(PHYSICAL_SLAB_SPECS['about-primary'])}
            className="rounded-[6px] border border-[#CBD8E8]/38 flex flex-col text-[#EEF3F8] overflow-hidden select-text"
            {...bindSlabInteraction('about-primary')}
          >
            {renderSheetHeader(
              isAboutDetail ? 'About › Boundaries' : 'About · FIORA',
              '#CBD8E8',
              'live',
              isAboutDetail ? { parentNav: { nodeId: 'about', label: 'About FIORA' } } : undefined
            )}

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {isAboutDetail ? (
                <>
                  <header className="space-y-1">
                    <h1 className="font-display text-[25px] font-bold tracking-tight leading-tight">
                      Clear scope and discipline.
                    </h1>
                  </header>
                  <ul className="space-y-2">
                    {FIORA_BOUNDARIES.map((line) => (
                      <li
                        key={line}
                        className="p-3 rounded-[6px] bg-[#070D17]/85 border border-[#EEF3F8]/12 text-[15px] text-[#D0DCEA] leading-snug"
                      >
                        {line}
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <>
                  <header className="space-y-1.5">
                    <h1 className="font-display text-[26px] font-bold tracking-tight leading-tight">
                      {FIORA_IDENTITY.primaryTagline}
                    </h1>
                    <p className="text-[16px] font-medium text-[#CBD8E8]">
                      {FIORA_IDENTITY.supportingIdea}
                    </p>
                    <p className="text-[15px] text-[#B5C6DC] leading-relaxed">
                      {FIORA_IDENTITY.corporateDefinition}
                    </p>
                  </header>

                  <div className="p-4 rounded-lg bg-[#F4F7FB] border border-[#EEF3F8]/16 flex items-center justify-between gap-4">
                    <img
                      src={BRAND_ASSETS.gridLogoFull}
                      alt="FIORA — Data / Models / Decisions"
                      referrerPolicy="no-referrer"
                      className="h-9 w-auto object-contain"
                    />
                    <div className="flex items-center gap-3 shrink-0 border-l border-[#C8D4E3] pl-3">
                      <button
                        type="button"
                        onClick={() => onNavigateNode('strata', { openState: 'contextual' })}
                        className="flex flex-col items-center gap-0.5"
                      >
                        <img
                          src={BRAND_ASSETS.strataMark}
                          alt="FIORA Strata"
                          referrerPolicy="no-referrer"
                          className="w-6 h-6 object-contain"
                        />
                        <span className="text-[12px] font-mono text-[#1D2D44]">Strata</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigateNode('iris', { openState: 'contextual' })}
                        className="flex flex-col items-center gap-0.5"
                      >
                        <img
                          src={BRAND_ASSETS.irisTile}
                          alt="FIORA Iris"
                          referrerPolicy="no-referrer"
                          className="w-6 h-6 object-contain rounded"
                        />
                        <span className="text-[12px] font-mono text-[#1D2D44]">Iris</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="px-5 py-3 border-t border-[#EEF3F8]/10 bg-[#08101C] flex items-center justify-between gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigateNode('approach', { openState: 'contextual' })}
                className="px-4 py-1.5 rounded-[5px] text-[14.5px] font-semibold bg-[#EEF3F8] text-[#0A121F] hover:bg-white inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                Explore approach <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateNode('contact', { openState: 'contextual' })}
                className="text-[14.5px] text-[#0DD3BC] hover:underline whitespace-nowrap"
              >
                Talk to FIORA
              </button>
            </div>
          </main>

          {/* ===============================================================
              7. CONTACT (Walkthrough Form + Direct Channels Support Card)
             =============================================================== */}
          <aside
            ref={refs.slabRefs['contact-ref-channels'] as React.RefObject<HTMLElement>}
            aria-label="Verified direct contact channels"
            style={baseSlabStyle(
              PHYSICAL_SLAB_SPECS['contact-ref-channels'],
              'rgba(10, 18, 31, 0.96)'
            )}
            className="rounded-[6px] border border-[#E59A38]/32 p-3.5 text-[#EEF3F8] select-text"
            {...bindSlabInteraction('contact-ref-channels')}
          >
            <PhysicalContactChannelsCard />
          </aside>

          <main
            id={mode === 'contact' ? 'main-content' : undefined}
            ref={refs.slabRefs['contact-primary'] as React.RefObject<HTMLElement>}
            aria-label="Contact FIORA"
            style={baseSlabStyle(PHYSICAL_SLAB_SPECS['contact-primary'])}
            className="rounded-[6px] border border-[#0DD3BC]/36 flex flex-col text-[#EEF3F8] overflow-hidden select-text"
            {...bindSlabInteraction('contact-primary')}
          >
            {renderSheetHeader('Contact · Walkthrough', '#0DD3BC', 'live', {
              hideRead: true,
            })}

            <div className="flex-1 overflow-y-auto px-5 py-4">
              <PhysicalContactFormBody prefill={contactPrefill} />
            </div>

            <div className="px-5 py-2.5 border-t border-[#EEF3F8]/10 bg-[#08101C] flex items-center justify-between gap-2 text-[14px] shrink-0">
              <span className="text-[#9BB0CB]">Strata · Iris · Discovery</span>
              <button
                type="button"
                onClick={onFocusPage}
                className="text-[#CBD8E8] hover:text-[#EEF3F8]"
              >
                Full-screen form
              </button>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
