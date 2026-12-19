/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ANALYTICAL_DIMENSIONS, INSIGHT_ARTICLES } from './fioraContent.ts';

export type PhysicalPageMode =
  | 'home'
  | 'approach'
  | 'strata'
  | 'iris'
  | 'insights'
  | 'about'
  | 'contact'
  | 'none';

export type PhysicalHierarchyTier = 1 | 2;

export type PhysicalSlabId =
  | 'home-folio'
  // Approach (Active Main Panel + 5 Dimension Support Cards)
  | 'approach-primary'
  | 'approach-ref-observe'
  | 'approach-ref-represent'
  | 'approach-ref-understand'
  | 'approach-ref-explore'
  | 'approach-ref-decide'
  // Strata (Active Main Panel + 4 Institutional Pillar Support Cards)
  | 'strata-primary'
  | 'strata-ref-core'
  | 'strata-ref-balance-sheet'
  | 'strata-ref-liquidity'
  | 'strata-ref-scenarios'
  // Iris (Active Main Panel + 4 Operational Pillar Support Cards)
  | 'iris-primary'
  | 'iris-ref-pipeline'
  | 'iris-ref-zones'
  | 'iris-ref-occupancy'
  | 'iris-ref-events'
  // Insights (Active Main Panel + 3 Real Essay Support Cards)
  | 'insights-primary'
  | 'insights-ref-0'
  | 'insights-ref-1'
  | 'insights-ref-2'
  // About (Active Main Panel + Purpose Support Card)
  | 'about-primary'
  | 'about-ref-purpose'
  // Contact (Action Walkthrough Form + Direct Channels Card)
  | 'contact-primary'
  | 'contact-ref-channels';

export type StrataPillarId =
  | 'strata-customers'
  | 'strata-balance-sheet'
  | 'strata-liquidity'
  | 'strata-scenarios';

export type IrisPillarId =
  | 'iris-cameras'
  | 'iris-zones'
  | 'iris-occupancy'
  | 'iris-events';

export interface PhysicalSlabSpec {
  id: PhysicalSlabId;
  nodeId: string;
  title: string;
  backEyebrow: string;
  accentHex: string;
  /** Structural hierarchy level: 1 = Active Main Sheet, 2 = Support Card */
  tier: PhysicalHierarchyTier;
  /** Logical CSS pixel size of the real HTML face */
  pxWidth: number;
  pxHeight: number;
  /** World units per CSS pixel calibrated for >=14px effective on-screen floor */
  worldPerPx: number;
  /** Physical extruded slab thickness in world units */
  thickness: number;
  /** Rest corner radius in world units */
  cornerRadius: number;
  /** Resting camera distance used for far-panel readability fade (restDist * 1.45) */
  restDist: number;
  /** True for secondary support cards (tier 2) */
  isSecondary?: boolean;
}

/**
 * Minimum viewport dimensions for physical 3D slab pages.
 * Covers desktops, laptops, and portrait/landscape tablets (>= 768x480).
 * Narrow phones (< 768px) or ultra-short panes cleanly use the mobile sheet / Reading view.
 */
export const MIN_PHYSICAL_WIDTH = 768;
export const MIN_PHYSICAL_HEIGHT = 480;

export function supportsPhysicalPages(width: number, height: number): boolean {
  return width >= MIN_PHYSICAL_WIDTH && height >= MIN_PHYSICAL_HEIGHT;
}

export function isCompactPhysicalLayout(width: number, height: number): boolean {
  return width / Math.max(1, height) < 1.15;
}

export const APPROACH_DIM_NODE_IDS = ANALYTICAL_DIMENSIONS.map((d) => `dim-${d.id}`);
export const APPROACH_CONCEPT_NODE_IDS = [
  'concept-systems-thinking',
  'concept-connected-info',
  'concept-relationships',
  'concept-behaviour',
  'concept-simulation',
] as const;

export const INSIGHT_ARTICLE_NODE_IDS = INSIGHT_ARTICLES.map((a) => `article-${a.id}`);

export const STRATA_CHILD_NODE_IDS = [
  'strata-customers',
  'strata-behaviour',
  'strata-products',
  'strata-accounts',
  'strata-relationships',
  'strata-assets',
  'strata-liabilities',
  'strata-balance-sheet',
  'strata-liquidity',
  'strata-credit',
  'strata-risk',
  'strata-scenarios',
  'strata-service-capacity',
] as const;

export const IRIS_CHILD_NODE_IDS = [
  'iris-environments',
  'iris-cameras',
  'iris-objects',
  'iris-detection',
  'iris-tracking',
  'iris-zones',
  'iris-occupancy',
  'iris-movement',
  'iris-events',
  'iris-capacity',
  'iris-patterns',
] as const;

export function isStrataPhysicalNode(nodeId: string): boolean {
  return nodeId === 'strata' || (STRATA_CHILD_NODE_IDS as readonly string[]).includes(nodeId);
}

export function isIrisPhysicalNode(nodeId: string): boolean {
  return nodeId === 'iris' || (IRIS_CHILD_NODE_IDS as readonly string[]).includes(nodeId);
}

export function isApproachPhysicalNode(nodeId: string): boolean {
  return (
    nodeId === 'approach' ||
    APPROACH_DIM_NODE_IDS.includes(nodeId) ||
    (APPROACH_CONCEPT_NODE_IDS as readonly string[]).includes(nodeId)
  );
}

export function isInsightsPhysicalNode(nodeId: string): boolean {
  return nodeId === 'insights' || INSIGHT_ARTICLE_NODE_IDS.includes(nodeId);
}

export function isAboutPhysicalNode(nodeId: string): boolean {
  return nodeId === 'about' || nodeId === 'about-purpose';
}

export function isContactPhysicalNode(nodeId: string): boolean {
  return nodeId === 'contact';
}

export function resolvePhysicalMode(nodeId: string): Exclude<PhysicalPageMode, 'none'> | null {
  if (nodeId === 'fiora') return 'home';
  if (isApproachPhysicalNode(nodeId)) return 'approach';
  if (isStrataPhysicalNode(nodeId)) return 'strata';
  if (isIrisPhysicalNode(nodeId)) return 'iris';
  if (isInsightsPhysicalNode(nodeId)) return 'insights';
  if (isAboutPhysicalNode(nodeId)) return 'about';
  if (isContactPhysicalNode(nodeId)) return 'contact';
  return null;
}

export function isAnyPhysicalNode(nodeId: string): boolean {
  return resolvePhysicalMode(nodeId) !== null;
}

export function isDestinationHubNode(nodeId: string): boolean {
  return (
    nodeId === 'fiora' ||
    nodeId === 'approach' ||
    nodeId === 'strata' ||
    nodeId === 'iris' ||
    nodeId === 'insights' ||
    nodeId === 'about' ||
    nodeId === 'contact'
  );
}

export function getParentDestinationId(nodeId: string): string {
  const mode = resolvePhysicalMode(nodeId);
  if (!mode || mode === 'home') return 'fiora';
  return mode;
}

export function resolveStrataPillar(nodeId: string): StrataPillarId | null {
  if (nodeId === 'strata') return null;
  if (
    nodeId === 'strata-customers' ||
    nodeId === 'strata-products' ||
    nodeId === 'strata-accounts' ||
    nodeId === 'strata-relationships' ||
    nodeId === 'strata-service-capacity'
  ) {
    return 'strata-customers';
  }
  if (
    nodeId === 'strata-balance-sheet' ||
    nodeId === 'strata-assets' ||
    nodeId === 'strata-liabilities'
  ) {
    return 'strata-balance-sheet';
  }
  if (nodeId === 'strata-liquidity') {
    return 'strata-liquidity';
  }
  return 'strata-scenarios';
}

export function resolveIrisPillar(nodeId: string): IrisPillarId | null {
  if (nodeId === 'iris') return null;
  if (
    nodeId === 'iris-cameras' ||
    nodeId === 'iris-detection' ||
    nodeId === 'iris-objects' ||
    nodeId === 'iris-tracking'
  ) {
    return 'iris-cameras';
  }
  if (nodeId === 'iris-zones' || nodeId === 'iris-environments') {
    return 'iris-zones';
  }
  if (
    nodeId === 'iris-occupancy' ||
    nodeId === 'iris-movement' ||
    nodeId === 'iris-capacity'
  ) {
    return 'iris-occupancy';
  }
  return 'iris-events';
}

export function resolveApproachDimForNode(nodeId: string): string | null {
  if (APPROACH_DIM_NODE_IDS.includes(nodeId)) return nodeId;
  switch (nodeId) {
    case 'concept-systems-thinking':
      return 'dim-observe';
    case 'concept-connected-info':
      return 'dim-represent';
    case 'concept-relationships':
    case 'concept-behaviour':
      return 'dim-understand';
    case 'concept-simulation':
      return 'dim-explore';
    default:
      return null;
  }
}

// =========================================================================
// PHYSICAL SLAB SPECIFICATIONS (Calibrated for >= 14px Effective Text)
// =========================================================================
export const PHYSICAL_SLAB_SPECS: Record<PhysicalSlabId, PhysicalSlabSpec> = {
  // 1. HOME (Hero Floating Panel facing camera)
  'home-folio': {
    id: 'home-folio',
    nodeId: 'fiora',
    title: 'FIORA',
    backEyebrow: 'ANALYTICS · REIMAGINED',
    accentHex: '#93A7C1',
    tier: 1,
    pxWidth: 492,
    pxHeight: 280,
    worldPerPx: 0.0475,
    thickness: 0.24,
    cornerRadius: 0.34,
    restDist: 44,
  },

  // 2. APPROACH (Active Panel + 5 Dimensions)
  'approach-primary': {
    id: 'approach-primary',
    nodeId: 'approach',
    title: 'APPROACH',
    backEyebrow: 'FIVE CONNECTED DIMENSIONS',
    accentHex: '#B5C6DC',
    tier: 1,
    pxWidth: 500,
    pxHeight: 558,
    worldPerPx: 0.0292,
    thickness: 0.24,
    cornerRadius: 0.28,
    restDist: 25,
  },
  'approach-ref-observe': {
    id: 'approach-ref-observe',
    nodeId: 'dim-observe',
    title: '01 OBSERVE',
    backEyebrow: 'DIMENSION · 01',
    accentHex: '#0DD3BC',
    tier: 2,
    pxWidth: 268,
    pxHeight: 100,
    worldPerPx: 0.0272,
    thickness: 0.13,
    cornerRadius: 0.16,
    restDist: 26,
    isSecondary: true,
  },
  'approach-ref-represent': {
    id: 'approach-ref-represent',
    nodeId: 'dim-represent',
    title: '02 REPRESENT',
    backEyebrow: 'DIMENSION · 02',
    accentHex: '#0DD3BC',
    tier: 2,
    pxWidth: 268,
    pxHeight: 100,
    worldPerPx: 0.0272,
    thickness: 0.13,
    cornerRadius: 0.16,
    restDist: 26,
    isSecondary: true,
  },
  'approach-ref-understand': {
    id: 'approach-ref-understand',
    nodeId: 'dim-understand',
    title: '03 UNDERSTAND',
    backEyebrow: 'DIMENSION · 03',
    accentHex: '#0DD3BC',
    tier: 2,
    pxWidth: 268,
    pxHeight: 100,
    worldPerPx: 0.0272,
    thickness: 0.13,
    cornerRadius: 0.16,
    restDist: 26,
    isSecondary: true,
  },
  'approach-ref-explore': {
    id: 'approach-ref-explore',
    nodeId: 'dim-explore',
    title: '04 EXPLORE',
    backEyebrow: 'DIMENSION · 04',
    accentHex: '#E59A38',
    tier: 2,
    pxWidth: 268,
    pxHeight: 100,
    worldPerPx: 0.0272,
    thickness: 0.13,
    cornerRadius: 0.16,
    restDist: 26,
    isSecondary: true,
  },
  'approach-ref-decide': {
    id: 'approach-ref-decide',
    nodeId: 'dim-decide',
    title: '05 DECIDE',
    backEyebrow: 'DIMENSION · 05',
    accentHex: '#B5C6DC',
    tier: 2,
    pxWidth: 268,
    pxHeight: 100,
    worldPerPx: 0.0272,
    thickness: 0.13,
    cornerRadius: 0.16,
    restDist: 26,
    isSecondary: true,
  },

  // 3. STRATA (Active Panel + 4 Support Cards)
  'strata-primary': {
    id: 'strata-primary',
    nodeId: 'strata',
    title: 'FIORA STRATA',
    backEyebrow: 'INSTITUTIONAL ANALYTICS',
    accentHex: '#E59A38',
    tier: 1,
    pxWidth: 500,
    pxHeight: 540,
    worldPerPx: 0.0272,
    thickness: 0.24,
    cornerRadius: 0.28,
    restDist: 25,
  },
  'strata-ref-core': {
    id: 'strata-ref-core',
    nodeId: 'strata-customers',
    title: 'CORE MODEL',
    backEyebrow: 'STRATA · ENTITIES',
    accentHex: '#E59A38',
    tier: 2,
    pxWidth: 268,
    pxHeight: 122,
    worldPerPx: 0.0272,
    thickness: 0.13,
    cornerRadius: 0.16,
    restDist: 26,
    isSecondary: true,
  },
  'strata-ref-balance-sheet': {
    id: 'strata-ref-balance-sheet',
    nodeId: 'strata-balance-sheet',
    title: 'BALANCE SHEET',
    backEyebrow: 'STRATA · CAPITAL',
    accentHex: '#E59A38',
    tier: 2,
    pxWidth: 268,
    pxHeight: 122,
    worldPerPx: 0.0272,
    thickness: 0.13,
    cornerRadius: 0.16,
    restDist: 26,
    isSecondary: true,
  },
  'strata-ref-liquidity': {
    id: 'strata-ref-liquidity',
    nodeId: 'strata-liquidity',
    title: 'LIQUIDITY',
    backEyebrow: 'STRATA · CASHFLOW',
    accentHex: '#E59A38',
    tier: 2,
    pxWidth: 268,
    pxHeight: 122,
    worldPerPx: 0.0272,
    thickness: 0.13,
    cornerRadius: 0.16,
    restDist: 26,
    isSecondary: true,
  },
  'strata-ref-scenarios': {
    id: 'strata-ref-scenarios',
    nodeId: 'strata-scenarios',
    title: 'RISK & SCENARIO LAB',
    backEyebrow: 'STRATA · SIMULATION',
    accentHex: '#E59A38',
    tier: 2,
    pxWidth: 268,
    pxHeight: 122,
    worldPerPx: 0.0272,
    thickness: 0.13,
    cornerRadius: 0.16,
    restDist: 26,
    isSecondary: true,
  },

  // 4. IRIS (Active Panel + 4 Support Cards)
  'iris-primary': {
    id: 'iris-primary',
    nodeId: 'iris',
    title: 'FIORA IRIS',
    backEyebrow: 'PHYSICAL ANALYTICS',
    accentHex: '#0DD3BC',
    tier: 1,
    pxWidth: 500,
    pxHeight: 540,
    worldPerPx: 0.0272,
    thickness: 0.24,
    cornerRadius: 0.28,
    restDist: 25,
  },
  'iris-ref-pipeline': {
    id: 'iris-ref-pipeline',
    nodeId: 'iris-cameras',
    title: 'CAPTURE & TRACKING',
    backEyebrow: 'IRIS · INGESTION',
    accentHex: '#0DD3BC',
    tier: 2,
    pxWidth: 268,
    pxHeight: 122,
    worldPerPx: 0.0272,
    thickness: 0.13,
    cornerRadius: 0.16,
    restDist: 26,
    isSecondary: true,
  },
  'iris-ref-zones': {
    id: 'iris-ref-zones',
    nodeId: 'iris-zones',
    title: 'SPATIAL ZONES',
    backEyebrow: 'IRIS · GEOMETRY',
    accentHex: '#0DD3BC',
    tier: 2,
    pxWidth: 268,
    pxHeight: 122,
    worldPerPx: 0.0272,
    thickness: 0.13,
    cornerRadius: 0.16,
    restDist: 26,
    isSecondary: true,
  },
  'iris-ref-occupancy': {
    id: 'iris-ref-occupancy',
    nodeId: 'iris-occupancy',
    title: 'OCCUPANCY & FLOW',
    backEyebrow: 'IRIS · CAPACITY',
    accentHex: '#0DD3BC',
    tier: 2,
    pxWidth: 268,
    pxHeight: 122,
    worldPerPx: 0.0272,
    thickness: 0.13,
    cornerRadius: 0.16,
    restDist: 26,
    isSecondary: true,
  },
  'iris-ref-events': {
    id: 'iris-ref-events',
    nodeId: 'iris-events',
    title: 'EVENTS & PATTERNS',
    backEyebrow: 'IRIS · SIGNALS',
    accentHex: '#0DD3BC',
    tier: 2,
    pxWidth: 268,
    pxHeight: 122,
    worldPerPx: 0.0272,
    thickness: 0.13,
    cornerRadius: 0.16,
    restDist: 26,
    isSecondary: true,
  },

  // 5. INSIGHTS (Active Panel + 3 Concise Essays)
  'insights-primary': {
    id: 'insights-primary',
    nodeId: 'insights',
    title: 'INSIGHTS',
    backEyebrow: 'PUBLISHED ANALYTICAL NOTES',
    accentHex: '#7CC7E8',
    tier: 1,
    pxWidth: 500,
    pxHeight: 540,
    worldPerPx: 0.0272,
    thickness: 0.24,
    cornerRadius: 0.28,
    restDist: 25,
  },
  'insights-ref-0': {
    id: 'insights-ref-0',
    nodeId: INSIGHT_ARTICLE_NODE_IDS[0],
    title: 'DASHBOARDS & THE PAST',
    backEyebrow: 'NOTE · SYSTEMS',
    accentHex: '#7CC7E8',
    tier: 2,
    pxWidth: 268,
    pxHeight: 130,
    worldPerPx: 0.0272,
    thickness: 0.13,
    cornerRadius: 0.16,
    restDist: 26,
    isSecondary: true,
  },
  'insights-ref-1': {
    id: 'insights-ref-1',
    nodeId: INSIGHT_ARTICLE_NODE_IDS[1],
    title: 'FROM REPORTS TO SYSTEMS',
    backEyebrow: 'NOTE · STRATA',
    accentHex: '#E59A38',
    tier: 2,
    pxWidth: 268,
    pxHeight: 130,
    worldPerPx: 0.0272,
    thickness: 0.13,
    cornerRadius: 0.16,
    restDist: 26,
    isSecondary: true,
  },
  'insights-ref-2': {
    id: 'insights-ref-2',
    nodeId: INSIGHT_ARTICLE_NODE_IDS[2],
    title: 'SEEING SPACES',
    backEyebrow: 'NOTE · IRIS',
    accentHex: '#0DD3BC',
    tier: 2,
    pxWidth: 268,
    pxHeight: 130,
    worldPerPx: 0.0272,
    thickness: 0.13,
    cornerRadius: 0.16,
    restDist: 26,
    isSecondary: true,
  },

  // 6. ABOUT (Active Panel + Purpose & Focus Support Card)
  'about-primary': {
    id: 'about-primary',
    nodeId: 'about',
    title: 'ABOUT FIORA',
    backEyebrow: 'IDENTITY & POSITIONING',
    accentHex: '#CBD8E8',
    tier: 1,
    pxWidth: 500,
    pxHeight: 540,
    worldPerPx: 0.0272,
    thickness: 0.24,
    cornerRadius: 0.28,
    restDist: 25,
  },
  'about-ref-purpose': {
    id: 'about-ref-purpose',
    nodeId: 'about-purpose',
    title: 'PURPOSE & FOCUS',
    backEyebrow: 'ABOUT · BOUNDARIES',
    accentHex: '#CBD8E8',
    tier: 2,
    pxWidth: 268,
    pxHeight: 148,
    worldPerPx: 0.0272,
    thickness: 0.13,
    cornerRadius: 0.16,
    restDist: 26,
    isSecondary: true,
  },

  // 7. CONTACT (Walkthrough Form + Direct Channels Card)
  'contact-primary': {
    id: 'contact-primary',
    nodeId: 'contact',
    title: 'CONTACT FIORA',
    backEyebrow: 'REQUEST A WALKTHROUGH',
    accentHex: '#0DD3BC',
    tier: 1,
    pxWidth: 500,
    pxHeight: 548,
    worldPerPx: 0.0272,
    thickness: 0.22,
    cornerRadius: 0.26,
    restDist: 25,
  },
  'contact-ref-channels': {
    id: 'contact-ref-channels',
    nodeId: 'contact',
    title: 'DIRECT CHANNELS',
    backEyebrow: 'VERIFIED CONTACT',
    accentHex: '#E59A38',
    tier: 2,
    pxWidth: 268,
    pxHeight: 214,
    worldPerPx: 0.0272,
    thickness: 0.14,
    cornerRadius: 0.18,
    restDist: 26,
    isSecondary: true,
  },
};

export const ALL_PHYSICAL_SLAB_IDS: PhysicalSlabId[] = Object.keys(
  PHYSICAL_SLAB_SPECS
) as PhysicalSlabId[];

// =========================================================================
// UNIFIED VIEWPORT-AWARE CAMERA PRESETS (48deg Vertical FOV)
// =========================================================================
const TAN_HALF_VFOV = Math.tan((48 * Math.PI) / 360);

export const HOME_CAMERA_PRESET = {
  pos: [0, 12, 92] as [number, number, number],
  target: [0, 1, 0] as [number, number, number],
};

function computeFittedCamera(
  basePos: [number, number, number],
  target: [number, number, number],
  halfSpanW: number,
  halfSpanH: number,
  planeOffsetZ: number,
  viewportW: number,
  viewportH: number,
  preferredScale?: (aspect: number, vh: number) => number
): { pos: [number, number, number]; target: [number, number, number] } {
  const aspect = viewportW / Math.max(1, viewportH);
  const baseDist = Math.hypot(
    basePos[0] - target[0],
    basePos[1] - target[1],
    basePos[2] - target[2]
  );
  const reqH = halfSpanW / Math.max(0.25, TAN_HALF_VFOV * aspect);
  const reqV = halfSpanH / TAN_HALF_VFOV;
  const computedFactor = (Math.max(reqH, reqV) + planeOffsetZ) / baseDist;
  const pref = preferredScale ? preferredScale(aspect, viewportH) : 1.0;
  const distFactor = Math.max(pref, computedFactor);

  return {
    pos: [
      target[0] + (basePos[0] - target[0]) * distFactor,
      target[1] + (basePos[1] - target[1]) * distFactor,
      target[2] + (basePos[2] - target[2]) * distFactor,
    ],
    target: [...target],
  };
}

export function getHomeCameraPreset(
  viewportW: number,
  viewportH: number
): { pos: [number, number, number]; target: [number, number, number] } {
  const aspect = viewportW / Math.max(1, viewportH);
  if (aspect >= 1.45 && viewportH >= 660) {
    return { pos: [...HOME_CAMERA_PRESET.pos], target: [...HOME_CAMERA_PRESET.target] };
  }
  return computeFittedCamera(
    HOME_CAMERA_PRESET.pos,
    HOME_CAMERA_PRESET.target,
    43.5,
    29.0,
    2.0,
    viewportW,
    viewportH,
    () => (aspect < 1.0 ? 1.08 : 1.02)
  );
}

export function getDestinationRingIndex(mode: PhysicalPageMode): number {
  switch (mode) {
    case 'home':
      return 0;
    case 'iris':
      return 1;
    case 'insights':
      return 2;
    case 'about':
      return 3;
    case 'contact':
      return 4;
    case 'approach':
      return 5;
    case 'strata':
      return 6;
    default:
      return 0;
  }
}

export function getRingDestinationCenter(ringIndex: number): [number, number, number] {
  const theta = ((ringIndex * 360) / 7 * Math.PI) / 180;
  return [
    Number((48 * Math.sin(theta)).toFixed(2)),
    2.2,
    Number((48 * Math.cos(theta)).toFixed(2)),
  ];
}

export function getDestinationCameraPreset(
  mode: PhysicalPageMode,
  _nodeId: string,
  viewportW: number,
  viewportH: number
): { pos: [number, number, number]; target: [number, number, number] } {
  const compact = isCompactPhysicalLayout(viewportW, viewportH);

  if (mode === 'home') {
    return getHomeCameraPreset(viewportW, viewportH);
  }

  const ringIdx = getDestinationRingIndex(mode);
  const target = getRingDestinationCenter(ringIdx);
  const theta = ((ringIdx * 360) / 7 * Math.PI) / 180;

  if (compact) {
    return computeFittedCamera(
      [
        Number(((48 - 34.0) * Math.sin(theta)).toFixed(2)),
        4.0,
        Number(((48 - 34.0) * Math.cos(theta)).toFixed(2)),
      ],
      [target[0], -1.2, target[2]],
      9.0,
      14.8,
      3.0,
      viewportW,
      viewportH,
      () => 1.0
    );
  }

  return computeFittedCamera(
    [
      Number(((48 - 27.2) * Math.sin(theta)).toFixed(2)),
      4.2,
      Number(((48 - 27.2) * Math.cos(theta)).toFixed(2)),
    ],
    target,
    14.5,
    10.1,
    3.2,
    viewportW,
    viewportH,
    (aspect, vh) => (vh < 780 && aspect >= 1.5 ? 0.98 : 1.02)
  );
}

// =========================================================================
// POSE COMPUTATION (Orbit-Safe Readability Cone + Docked Support Cards)
// =========================================================================
export interface SlabPose {
  visible: boolean;
  /** World-space position (used directly for Home or fallback) */
  position: [number, number, number];
  /** Optional cluster-orbit pivot + local [right, up, towardsCamera] offset preventing occlusion across +/-55 deg orbit */
  clusterCenter?: [number, number, number];
  localOffset?: [number, number, number];
  /** Subtle Euler XYZ radians relative to camera facing direction (strictly clamped to +/-12 deg yaw, +/-8 deg pitch) */
  relativeYaw: number;
  relativePitch: number;
  /** Scale multiplier (1.0 main / focused, 0.92 unfocused support card) */
  scale: number;
  /** Node where the curved architectural stem terminates */
  anchorNodeId: string;
  /** Opacity / accent emphasis multiplier (0.30 dimmed unfocused cards when docked) */
  emphasis: number;
  /** True when this slab is selected / docked primary focus */
  isSelected?: boolean;
}

export interface SlabSceneState {
  mode: PhysicalPageMode;
  focusedNodeId: string;
  journeyAnchorNodeId?: string;
}

function makeHidden(pos: [number, number, number], anchorNodeId: string): SlabPose {
  return {
    visible: false,
    position: [pos[0], pos[1] - 12, pos[2] - 6],
    relativeYaw: 0,
    relativePitch: 0,
    scale: 0.1,
    anchorNodeId,
    emphasis: 0,
  };
}

export function computeSlabPoses(
  state: SlabSceneState,
  compactLayout = false
): Record<PhysicalSlabId, SlabPose> {
  const poses: Record<PhysicalSlabId, SlabPose> = {
    'home-folio': makeHidden(getRingDestinationCenter(0), 'fiora'),

    'approach-primary': makeHidden(getRingDestinationCenter(5), 'approach'),
    'approach-ref-observe': makeHidden(getRingDestinationCenter(5), 'dim-observe'),
    'approach-ref-represent': makeHidden(getRingDestinationCenter(5), 'dim-represent'),
    'approach-ref-understand': makeHidden(getRingDestinationCenter(5), 'dim-understand'),
    'approach-ref-explore': makeHidden(getRingDestinationCenter(5), 'dim-explore'),
    'approach-ref-decide': makeHidden(getRingDestinationCenter(5), 'dim-decide'),

    'strata-primary': makeHidden(getRingDestinationCenter(6), 'strata'),
    'strata-ref-core': makeHidden(getRingDestinationCenter(6), 'strata-customers'),
    'strata-ref-balance-sheet': makeHidden(getRingDestinationCenter(6), 'strata-balance-sheet'),
    'strata-ref-liquidity': makeHidden(getRingDestinationCenter(6), 'strata-liquidity'),
    'strata-ref-scenarios': makeHidden(getRingDestinationCenter(6), 'strata-scenarios'),

    'iris-primary': makeHidden(getRingDestinationCenter(1), 'iris'),
    'iris-ref-pipeline': makeHidden(getRingDestinationCenter(1), 'iris-cameras'),
    'iris-ref-zones': makeHidden(getRingDestinationCenter(1), 'iris-zones'),
    'iris-ref-occupancy': makeHidden(getRingDestinationCenter(1), 'iris-occupancy'),
    'iris-ref-events': makeHidden(getRingDestinationCenter(1), 'iris-events'),

    'insights-primary': makeHidden(getRingDestinationCenter(2), 'insights'),
    'insights-ref-0': makeHidden(getRingDestinationCenter(2), INSIGHT_ARTICLE_NODE_IDS[0]),
    'insights-ref-1': makeHidden(getRingDestinationCenter(2), INSIGHT_ARTICLE_NODE_IDS[1]),
    'insights-ref-2': makeHidden(getRingDestinationCenter(2), INSIGHT_ARTICLE_NODE_IDS[2]),

    'about-primary': makeHidden(getRingDestinationCenter(3), 'about'),
    'about-ref-purpose': makeHidden(getRingDestinationCenter(3), 'about-purpose'),

    'contact-primary': makeHidden(getRingDestinationCenter(4), 'contact'),
    'contact-ref-channels': makeHidden(getRingDestinationCenter(4), 'contact'),
  };

  if (state.mode === 'home') {
    const center = getRingDestinationCenter(0);
    poses['home-folio'] = {
      visible: true,
      position: center,
      clusterCenter: center,
      localOffset: compactLayout ? [0, -1.0, 3.0] : [-5.0, -0.4, 3.0],
      relativeYaw: compactLayout ? 0 : 0.08,
      relativePitch: compactLayout ? 0 : -0.04,
      scale: compactLayout ? 0.94 : 1.0,
      anchorNodeId: 'fiora',
      emphasis: 1.0,
      isSelected: true,
    };
    return poses;
  }

  // 2. APPROACH — Main Panel + 5 Support Dimension Cards
  if (state.mode === 'approach') {
    const center = getRingDestinationCenter(5);
    const f = state.focusedNodeId;
    const isDetail = f !== 'approach';
    const activeDimId = resolveApproachDimForNode(f);

    poses['approach-primary'] = {
      visible: true,
      position: center,
      clusterCenter: center,
      localOffset: compactLayout ? [0, 3.0, 3.2] : [4.9, 0.2, 2.8],
      relativeYaw: compactLayout ? 0 : -0.06,
      relativePitch: 0,
      scale: 1.0,
      anchorNodeId: isDetail ? f : 'approach',
      emphasis: 1.0,
      isSelected: true,
    };

    const slots: [PhysicalSlabId, string, number, number][] = [
      ['approach-ref-observe', 'dim-observe', 6.8, -0.08],
      ['approach-ref-represent', 'dim-represent', 3.4, -0.04],
      ['approach-ref-understand', 'dim-understand', 0.0, 0.0],
      ['approach-ref-explore', 'dim-explore', -3.4, 0.04],
      ['approach-ref-decide', 'dim-decide', -6.8, 0.08],
    ];
    const compactSlots: [PhysicalSlabId, string, [number, number, number]][] = [
      ['approach-ref-observe', 'dim-observe', [-4.6, -6.6, 2.2]],
      ['approach-ref-represent', 'dim-represent', [0.0, -6.6, 2.2]],
      ['approach-ref-understand', 'dim-understand', [4.6, -6.6, 2.2]],
      ['approach-ref-explore', 'dim-explore', [-2.4, -10.2, 2.2]],
      ['approach-ref-decide', 'dim-decide', [2.4, -10.2, 2.2]],
    ];

    if (compactLayout) {
      compactSlots.forEach(([sid, nid, off]) => {
        const selected = activeDimId === nid;
        poses[sid] = {
          visible: true,
          position: center,
          clusterCenter: center,
          localOffset: off,
          relativeYaw: 0,
          relativePitch: 0.05,
          scale: selected ? 1.0 : 0.92,
          anchorNodeId: nid,
          emphasis: isDetail ? (selected ? 1.0 : 0.30) : 0.92,
          isSelected: selected,
        };
      });
    } else {
      slots.forEach(([sid, nid, dy, rp]) => {
        const selected = activeDimId === nid;
        poses[sid] = {
          visible: true,
          position: center,
          clusterCenter: center,
          localOffset: [-8.0 + (selected ? 0.4 : 0), dy, 2.8],
          relativeYaw: selected ? 0 : 0.10,
          relativePitch: selected ? 0 : rp,
          scale: selected ? 1.0 : 0.96,
          anchorNodeId: nid,
          emphasis: isDetail ? (selected ? 1.0 : 0.30) : 0.92,
          isSelected: selected,
        };
      });
    }
    return poses;
  }

  // 3. STRATA — Main Panel + 4 Support Cards
  if (state.mode === 'strata') {
    const center = getRingDestinationCenter(6);
    const f = state.focusedNodeId;
    const isDetail = f !== 'strata';
    const activePillar = resolveStrataPillar(f);

    poses['strata-primary'] = {
      visible: true,
      position: center,
      clusterCenter: center,
      localOffset: compactLayout ? [0, 3.0, 3.2] : [4.8, 0.2, 2.8],
      relativeYaw: compactLayout ? 0 : -0.06,
      relativePitch: 0,
      scale: 1.0,
      anchorNodeId: state.journeyAnchorNodeId || (isDetail ? f : 'strata'),
      emphasis: 1.0,
      isSelected: true,
    };

    const wideStrata: [PhysicalSlabId, StrataPillarId, number, number][] = [
      ['strata-ref-core', 'strata-customers', 6.4, -0.06],
      ['strata-ref-balance-sheet', 'strata-balance-sheet', 2.15, -0.02],
      ['strata-ref-liquidity', 'strata-liquidity', -2.15, 0.02],
      ['strata-ref-scenarios', 'strata-scenarios', -6.4, 0.06],
    ];
    const compactStrata: [PhysicalSlabId, StrataPillarId, [number, number, number]][] = [
      ['strata-ref-core', 'strata-customers', [-4.0, -6.6, 2.2]],
      ['strata-ref-balance-sheet', 'strata-balance-sheet', [4.0, -6.6, 2.2]],
      ['strata-ref-liquidity', 'strata-liquidity', [-4.0, -10.5, 2.2]],
      ['strata-ref-scenarios', 'strata-scenarios', [4.0, -10.5, 2.2]],
    ];

    if (compactLayout) {
      compactStrata.forEach(([sid, pid, off]) => {
        const selected = activePillar === pid;
        poses[sid] = {
          visible: true,
          position: center,
          clusterCenter: center,
          localOffset: off,
          relativeYaw: 0,
          relativePitch: 0.05,
          scale: selected ? 1.0 : 0.92,
          anchorNodeId: pid,
          emphasis: isDetail ? (selected ? 1.0 : 0.30) : 0.92,
          isSelected: selected,
        };
      });
    } else {
      wideStrata.forEach(([sid, pid, dy, rp]) => {
        const selected = activePillar === pid;
        poses[sid] = {
          visible: true,
          position: center,
          clusterCenter: center,
          localOffset: [-8.0 + (selected ? 0.4 : 0), dy, 2.8],
          relativeYaw: selected ? 0 : 0.10,
          relativePitch: selected ? 0 : rp,
          scale: selected ? 1.0 : 0.92,
          anchorNodeId: pid,
          emphasis: isDetail ? (selected ? 1.0 : 0.30) : 0.92,
          isSelected: selected,
        };
      });
    }
    return poses;
  }

  // 4. IRIS — Mirrored Main Panel + 4 Support Cards
  if (state.mode === 'iris') {
    const center = getRingDestinationCenter(1);
    const f = state.focusedNodeId;
    const isDetail = f !== 'iris';
    const activePillar = resolveIrisPillar(f);

    poses['iris-primary'] = {
      visible: true,
      position: center,
      clusterCenter: center,
      localOffset: compactLayout ? [0, 3.0, 3.2] : [-5.0, 0.2, 2.8],
      relativeYaw: compactLayout ? 0 : 0.06,
      relativePitch: 0,
      scale: 1.0,
      anchorNodeId: state.journeyAnchorNodeId || (isDetail ? f : 'iris'),
      emphasis: 1.0,
      isSelected: true,
    };

    const wideIris: [PhysicalSlabId, IrisPillarId, number, number][] = [
      ['iris-ref-pipeline', 'iris-cameras', 6.4, -0.06],
      ['iris-ref-zones', 'iris-zones', 2.15, -0.02],
      ['iris-ref-occupancy', 'iris-occupancy', -2.15, 0.02],
      ['iris-ref-events', 'iris-events', -6.4, 0.06],
    ];
    const compactIris: [PhysicalSlabId, IrisPillarId, [number, number, number]][] = [
      ['iris-ref-pipeline', 'iris-cameras', [-4.0, -6.6, 2.2]],
      ['iris-ref-zones', 'iris-zones', [4.0, -6.6, 2.2]],
      ['iris-ref-occupancy', 'iris-occupancy', [-4.0, -10.5, 2.2]],
      ['iris-ref-events', 'iris-events', [4.0, -10.5, 2.2]],
    ];

    if (compactLayout) {
      compactIris.forEach(([sid, pid, off]) => {
        const selected = activePillar === pid;
        poses[sid] = {
          visible: true,
          position: center,
          clusterCenter: center,
          localOffset: off,
          relativeYaw: 0,
          relativePitch: 0.05,
          scale: selected ? 1.0 : 0.92,
          anchorNodeId: pid,
          emphasis: isDetail ? (selected ? 1.0 : 0.30) : 0.92,
          isSelected: selected,
        };
      });
    } else {
      wideIris.forEach(([sid, pid, dy, rp]) => {
        const selected = activePillar === pid;
        poses[sid] = {
          visible: true,
          position: center,
          clusterCenter: center,
          localOffset: [8.0 - (selected ? 0.4 : 0), dy, 2.8],
          relativeYaw: selected ? 0 : -0.10,
          relativePitch: selected ? 0 : rp,
          scale: selected ? 1.0 : 0.96,
          anchorNodeId: pid,
          emphasis: isDetail ? (selected ? 1.0 : 0.30) : 0.92,
          isSelected: selected,
        };
      });
    }
    return poses;
  }

  // 5. INSIGHTS — Editorial Library + 3 Concise Essay Cards
  if (state.mode === 'insights') {
    const center = getRingDestinationCenter(2);
    const f = state.focusedNodeId;
    const isDetail = f !== 'insights';

    poses['insights-primary'] = {
      visible: true,
      position: center,
      clusterCenter: center,
      localOffset: compactLayout ? [0, 3.0, 3.2] : [4.4, 0.2, 3.0],
      relativeYaw: compactLayout ? 0 : -0.06,
      relativePitch: 0,
      scale: 1.0,
      anchorNodeId: isDetail ? f : 'insights',
      emphasis: 1.0,
      isSelected: true,
    };

    const wideArts: [PhysicalSlabId, string, number, number][] = [
      ['insights-ref-0', INSIGHT_ARTICLE_NODE_IDS[0], 4.2, -0.05],
      ['insights-ref-1', INSIGHT_ARTICLE_NODE_IDS[1], 0.0, 0.0],
      ['insights-ref-2', INSIGHT_ARTICLE_NODE_IDS[2], -4.2, 0.05],
    ];
    const compactArts: [PhysicalSlabId, string, [number, number, number]][] = [
      ['insights-ref-0', INSIGHT_ARTICLE_NODE_IDS[0], [-4.5, -7.2, 2.2]],
      ['insights-ref-1', INSIGHT_ARTICLE_NODE_IDS[1], [0.0, -7.2, 2.2]],
      ['insights-ref-2', INSIGHT_ARTICLE_NODE_IDS[2], [4.5, -7.2, 2.2]],
    ];

    if (compactLayout) {
      compactArts.forEach(([sid, nid, off]) => {
        const selected = f === nid;
        poses[sid] = {
          visible: true,
          position: center,
          clusterCenter: center,
          localOffset: off,
          relativeYaw: 0,
          relativePitch: 0.05,
          scale: selected ? 1.0 : 0.92,
          anchorNodeId: nid,
          emphasis: isDetail ? (selected ? 1.0 : 0.30) : 0.92,
          isSelected: selected,
        };
      });
    } else {
      wideArts.forEach(([sid, nid, dy, rp]) => {
        const selected = f === nid;
        poses[sid] = {
          visible: true,
          position: center,
          clusterCenter: center,
          localOffset: [-7.2 + (selected ? 0.5 : 0), dy, 2.4 + (selected ? 0.5 : 0)],
          relativeYaw: selected ? 0 : 0.10,
          relativePitch: selected ? 0 : rp,
          scale: selected ? 1.0 : 0.92,
          anchorNodeId: nid,
          emphasis: isDetail ? (selected ? 1.0 : 0.30) : 0.92,
          isSelected: selected,
        };
      });
    }
    return poses;
  }

  // 6. ABOUT — Primary Identity + Purpose Support Card
  if (state.mode === 'about') {
    const center = getRingDestinationCenter(3);
    const isDetail = state.focusedNodeId === 'about-purpose';

    poses['about-primary'] = {
      visible: true,
      position: center,
      clusterCenter: center,
      localOffset: compactLayout ? [0, 2.4, 3.2] : [4.9, 0.2, 2.8],
      relativeYaw: compactLayout ? 0 : -0.06,
      relativePitch: 0,
      scale: 1.0,
      anchorNodeId: isDetail ? 'about-purpose' : 'about',
      emphasis: 1.0,
      isSelected: true,
    };

    poses['about-ref-purpose'] = {
      visible: true,
      position: center,
      clusterCenter: center,
      localOffset: compactLayout ? [0, -7.6, 2.2] : [-7.8 + (isDetail ? 0.4 : 0), 0.2, 2.8],
      relativeYaw: isDetail || compactLayout ? 0 : 0.10,
      relativePitch: 0,
      scale: isDetail ? 1.0 : 0.96,
      anchorNodeId: 'about-purpose',
      emphasis: isDetail ? 1.0 : 0.92,
      isSelected: isDetail,
    };
    return poses;
  }

  // 7. CONTACT — Walkthrough Form + Direct Channels Card
  if (state.mode === 'contact') {
    const center = getRingDestinationCenter(4);
    poses['contact-primary'] = {
      visible: true,
      position: center,
      clusterCenter: center,
      localOffset: compactLayout ? [0, 2.4, 3.2] : [-4.9, 0.2, 2.8],
      relativeYaw: compactLayout ? 0 : 0.05,
      relativePitch: 0,
      scale: 1.0,
      anchorNodeId: 'contact',
      emphasis: 1.0,
      isSelected: true,
    };
    poses['contact-ref-channels'] = {
      visible: true,
      position: center,
      clusterCenter: center,
      localOffset: compactLayout ? [0, -8.4, 2.2] : [7.8, 0.2, 2.8],
      relativeYaw: compactLayout ? 0 : -0.10,
      relativePitch: 0,
      scale: compactLayout ? 0.95 : 0.96,
      anchorNodeId: 'contact',
      emphasis: 0.92,
      isSelected: false,
    };
    return poses;
  }

  return poses;
}
