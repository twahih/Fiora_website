/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PhysicalPageMode } from './physicalPages.ts';

export interface RingDepthLevel {
  depthIndex: number;
  nodeId: string;
  route: string;
  label: string;
  shortLabel: string;
}

export interface RingDestination {
  id: string; // destination node ID
  mode: PhysicalPageMode;
  label: string;
  tagline: string;
  accentHex: string;
  ringIndex: number; // 0..6
  /** Angle in radians around Y axis in 360 degree ring */
  azimuthRad: number;
  depthLevels: RingDepthLevel[];
}

/**
 * 360° Endless Navigable Ring
 * Order: Universe (0) -> Iris (1) -> Insights (2) -> About (3) -> Contact (4) -> Approach (5) -> Strata (6) -> (wrap to Universe)
 * Left neighbor of Universe is Strata (index 6); Right neighbor is Iris (index 1).
 */
export const RING_STEP_ANGLE_DEG = 360 / 7; // ~51.42857 deg
export const RING_STEP_ANGLE_RAD = (RING_STEP_ANGLE_DEG * Math.PI) / 180;

export const RING_DESTINATIONS: RingDestination[] = [
  {
    id: 'fiora',
    mode: 'home',
    label: 'Universe',
    tagline: 'Analytics, reimagined',
    accentHex: '#93A7C1',
    ringIndex: 0,
    azimuthRad: 0,
    depthLevels: [
      {
        depthIndex: 0,
        nodeId: 'fiora',
        route: '#/',
        label: 'Universe Overview',
        shortLabel: 'Overview',
      },
    ],
  },
  {
    id: 'iris',
    mode: 'iris',
    label: 'Iris',
    tagline: 'Physical & operational video analytics',
    accentHex: '#0DD3BC',
    ringIndex: 1,
    azimuthRad: 1 * RING_STEP_ANGLE_RAD,
    depthLevels: [
      {
        depthIndex: 0,
        nodeId: 'iris',
        route: '#/iris',
        label: 'Iris Overview',
        shortLabel: 'Overview',
      },
      {
        depthIndex: 1,
        nodeId: 'iris-cameras',
        route: '#/iris/cameras',
        label: 'Capture & Tracking',
        shortLabel: 'Cameras',
      },
      {
        depthIndex: 2,
        nodeId: 'iris-zones',
        route: '#/iris/zones',
        label: 'Spatial Zones',
        shortLabel: 'Zones',
      },
      {
        depthIndex: 3,
        nodeId: 'iris-occupancy',
        route: '#/iris/heatmaps',
        label: 'Occupancy & Flow',
        shortLabel: 'Flow',
      },
      {
        depthIndex: 4,
        nodeId: 'iris-events',
        route: '#/iris/events',
        label: 'Events & Alerts',
        shortLabel: 'Alerts',
      },
    ],
  },
  {
    id: 'insights',
    mode: 'insights',
    label: 'Insights',
    tagline: 'Systems essays & architectural thinking',
    accentHex: '#7CC7E8',
    ringIndex: 2,
    azimuthRad: 2 * RING_STEP_ANGLE_RAD,
    depthLevels: [
      {
        depthIndex: 0,
        nodeId: 'insights',
        route: '#/insights',
        label: 'Insights Index',
        shortLabel: 'Index',
      },
      {
        depthIndex: 1,
        nodeId: 'insights-article-0',
        route: '#/insights/banking-system-as-living-organism',
        label: 'Bank as Living Organism',
        shortLabel: 'Essay 01',
      },
      {
        depthIndex: 2,
        nodeId: 'insights-article-1',
        route: '#/insights/real-time-video-analytics-without-recording',
        label: 'Video Without Recording',
        shortLabel: 'Essay 02',
      },
      {
        depthIndex: 3,
        nodeId: 'insights-article-2',
        route: '#/insights/closing-loop-between-insight-and-operational-action',
        label: 'Closing the Decision Loop',
        shortLabel: 'Essay 03',
      },
    ],
  },
  {
    id: 'about',
    mode: 'about',
    label: 'About',
    tagline: 'Institutional scope & verified boundaries',
    accentHex: '#B5C6DC',
    ringIndex: 3,
    azimuthRad: 3 * RING_STEP_ANGLE_RAD,
    depthLevels: [
      {
        depthIndex: 0,
        nodeId: 'about',
        route: '#/about',
        label: 'About FIORA',
        shortLabel: 'About',
      },
      {
        depthIndex: 1,
        nodeId: 'about-purpose',
        route: '#/about/purpose',
        label: 'Purpose & Boundaries',
        shortLabel: 'Boundaries',
      },
    ],
  },
  {
    id: 'contact',
    mode: 'contact',
    label: 'Contact',
    tagline: '20-minute focused walkthrough',
    accentHex: '#0DD3BC',
    ringIndex: 4,
    azimuthRad: 4 * RING_STEP_ANGLE_RAD,
    depthLevels: [
      {
        depthIndex: 0,
        nodeId: 'contact',
        route: '#/contact',
        label: 'Request Walkthrough',
        shortLabel: 'Walkthrough',
      },
      {
        depthIndex: 1,
        nodeId: 'contact',
        route: '#/contact/channels',
        label: 'Direct Channels',
        shortLabel: 'Channels',
      },
    ],
  },
  {
    id: 'approach',
    mode: 'approach',
    label: 'Approach',
    tagline: 'Five connected dimensions of understanding',
    accentHex: '#B5C6DC',
    ringIndex: 5,
    azimuthRad: 5 * RING_STEP_ANGLE_RAD,
    depthLevels: [
      {
        depthIndex: 0,
        nodeId: 'approach',
        route: '#/approach',
        label: 'Five Dimensions Overview',
        shortLabel: 'Overview',
      },
      {
        depthIndex: 1,
        nodeId: 'dim-observe',
        route: '#/approach/observe',
        label: '01 Observe',
        shortLabel: '01 Observe',
      },
      {
        depthIndex: 2,
        nodeId: 'dim-represent',
        route: '#/approach/represent',
        label: '02 Represent',
        shortLabel: '02 Represent',
      },
      {
        depthIndex: 3,
        nodeId: 'dim-understand',
        route: '#/approach/understand',
        label: '03 Understand',
        shortLabel: '03 Understand',
      },
      {
        depthIndex: 4,
        nodeId: 'dim-explore',
        route: '#/approach/explore',
        label: '04 Explore',
        shortLabel: '04 Explore',
      },
      {
        depthIndex: 5,
        nodeId: 'dim-decide',
        route: '#/approach/decide',
        label: '05 Decide',
        shortLabel: '05 Decide',
      },
    ],
  },
  {
    id: 'strata',
    mode: 'strata',
    label: 'Strata',
    tagline: 'Institutional analytics & bank digital twin',
    accentHex: '#E59A38',
    ringIndex: 6,
    azimuthRad: 6 * RING_STEP_ANGLE_RAD,
    depthLevels: [
      {
        depthIndex: 0,
        nodeId: 'strata',
        route: '#/strata',
        label: 'Strata Overview',
        shortLabel: 'Overview',
      },
      {
        depthIndex: 1,
        nodeId: 'strata-customers',
        route: '#/strata/customers',
        label: 'Core Model',
        shortLabel: 'Core Model',
      },
      {
        depthIndex: 2,
        nodeId: 'strata-balance-sheet',
        route: '#/strata/balance-sheet',
        label: 'Balance Sheet',
        shortLabel: 'Balance Sheet',
      },
      {
        depthIndex: 3,
        nodeId: 'strata-liquidity',
        route: '#/strata/liquidity',
        label: 'Liquidity',
        shortLabel: 'Liquidity',
      },
      {
        depthIndex: 4,
        nodeId: 'strata-scenarios',
        route: '#/strata/scenarios',
        label: 'Risk & Scenario Lab',
        shortLabel: 'Scenario Lab',
      },
    ],
  },
];

export const TOTAL_RING_DESTINATIONS = RING_DESTINATIONS.length; // 7

/** Wraps any integer index safely into [0..6] */
export function wrapRingIndex(idx: number): number {
  const m = idx % TOTAL_RING_DESTINATIONS;
  return m < 0 ? m + TOTAL_RING_DESTINATIONS : m;
}

export function getDestinationByRingIndex(idx: number): RingDestination {
  return RING_DESTINATIONS[wrapRingIndex(idx)];
}

export function getDestinationNeighbors(idx: number): {
  prev: RingDestination;
  next: RingDestination;
} {
  return {
    prev: getDestinationByRingIndex(idx - 1),
    next: getDestinationByRingIndex(idx + 1),
  };
}

/** Given a ring index and depth index, return depth info */
export function getDepthLevel(
  ringIdx: number,
  depthIdx: number
): { current: RingDepthLevel; up: RingDepthLevel | null; down: RingDepthLevel | null } {
  const dest = getDestinationByRingIndex(ringIdx);
  const levels = dest.depthLevels;
  const safeDepth = Math.max(0, Math.min(levels.length - 1, depthIdx));
  const current = levels[safeDepth];

  // Up goes to lower depth (or Universe if at overview)
  let up: RingDepthLevel | null = null;
  if (safeDepth > 0) {
    up = levels[safeDepth - 1];
  } else if (dest.ringIndex !== 0) {
    // Top of non-universe goes to Universe overview
    up = RING_DESTINATIONS[0].depthLevels[0];
  }

  // Down goes to next depth level, or wraps softly to overview
  let down: RingDepthLevel | null = null;
  if (safeDepth < levels.length - 1) {
    down = levels[safeDepth + 1];
  } else if (levels.length > 1) {
    // Soft loop from bottom back to overview
    down = levels[0];
  }

  return { current, up, down };
}

/** Lookup destination and depth by node ID */
export function resolveRingPositionByNodeId(nodeId: string): {
  destination: RingDestination;
  depthIndex: number;
  depthLevel: RingDepthLevel;
} {
  for (const dest of RING_DESTINATIONS) {
    const dIdx = dest.depthLevels.findIndex((l) => l.nodeId === nodeId);
    if (dIdx >= 0) {
      return {
        destination: dest,
        depthIndex: dIdx,
        depthLevel: dest.depthLevels[dIdx],
      };
    }
  }

  // Match by prefix or fallback
  if (nodeId.startsWith('strata')) {
    const dest = RING_DESTINATIONS[6];
    return { destination: dest, depthIndex: 0, depthLevel: dest.depthLevels[0] };
  }
  if (nodeId.startsWith('iris')) {
    const dest = RING_DESTINATIONS[1];
    return { destination: dest, depthIndex: 0, depthLevel: dest.depthLevels[0] };
  }
  if (nodeId.startsWith('approach') || nodeId.startsWith('dim-') || nodeId.startsWith('concept-')) {
    const dest = RING_DESTINATIONS[5];
    return { destination: dest, depthIndex: 0, depthLevel: dest.depthLevels[0] };
  }
  if (nodeId.startsWith('insights')) {
    const dest = RING_DESTINATIONS[2];
    return { destination: dest, depthIndex: 0, depthLevel: dest.depthLevels[0] };
  }
  if (nodeId.startsWith('about')) {
    const dest = RING_DESTINATIONS[3];
    return { destination: dest, depthIndex: 0, depthLevel: dest.depthLevels[0] };
  }
  if (nodeId.startsWith('contact')) {
    const dest = RING_DESTINATIONS[4];
    return { destination: dest, depthIndex: 0, depthLevel: dest.depthLevels[0] };
  }

  return {
    destination: RING_DESTINATIONS[0],
    depthIndex: 0,
    depthLevel: RING_DESTINATIONS[0].depthLevels[0],
  };
}

/** Computes shortest angle difference (target - current) in radians, respecting wrap-around */
export function shortestAngleDeltaRad(fromRad: number, toRad: number): number {
  let delta = (toRad - fromRad) % (Math.PI * 2);
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

/** Computes shortest step delta (target - current) in ring index [-3..+3] */
export function shortestRingStepDelta(fromIdx: number, toIdx: number): number {
  let diff = wrapRingIndex(toIdx) - wrapRingIndex(fromIdx);
  if (diff > 3) diff -= 7;
  if (diff < -3) diff += 7;
  return diff;
}
