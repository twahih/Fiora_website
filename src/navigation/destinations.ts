/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DestinationRingItem {
  id: string;
  label: string;
  route: string;
}

export interface DepthLevel {
  id: string;
  label: string;
  route: string;
  depthIndex: number;
}

/**
 * RING array of 7 destinations in exact required order:
 * Universe (0), Iris (1), Insights (2), About (3), Contact (4), Approach (5), Strata (6).
 * Moving left from Universe (prevSlot) lands on Iris (index 1).
 * Moving right from Universe (nextSlot) lands on Strata (index 6).
 */
export const RING: DestinationRingItem[] = [
  { id: 'universe', label: 'Universe', route: '#/' },
  { id: 'iris', label: 'Iris', route: '#/iris' },
  { id: 'insights', label: 'Insights', route: '#/insights' },
  { id: 'about', label: 'About', route: '#/about' },
  { id: 'contact', label: 'Contact', route: '#/contact' },
  { id: 'approach', label: 'Approach', route: '#/approach' },
  { id: 'strata', label: 'Strata', route: '#/strata' },
];

export const DEPTH: Record<string, DepthLevel[]> = {
  universe: [
    { id: 'overview', label: 'Universe Overview', route: '#/', depthIndex: 0 },
  ],
  iris: [
    { id: 'overview', label: 'Iris Overview', route: '#/iris', depthIndex: 0 },
    { id: 'live-view', label: 'Capture & Tracking', route: '#/iris/cameras', depthIndex: 1 },
    { id: 'people-zones', label: 'Spatial Zones', route: '#/iris/zones', depthIndex: 2 },
    { id: 'dwell-flow', label: 'Occupancy & Flow', route: '#/iris/heatmaps', depthIndex: 3 },
    { id: 'heatmaps-alerts', label: 'Events & Alerts', route: '#/iris/events', depthIndex: 4 },
  ],
  insights: [
    { id: 'overview', label: 'Insights Index', route: '#/insights', depthIndex: 0 },
    { id: 'essay-1', label: 'Bank as Living Organism', route: '#/insights/banking-system-as-living-organism', depthIndex: 1 },
    { id: 'essay-2', label: 'Video Without Recording', route: '#/insights/real-time-video-analytics-without-recording', depthIndex: 2 },
    { id: 'essay-3', label: 'Closing the Decision Loop', route: '#/insights/closing-loop-between-insight-and-operational-action', depthIndex: 3 },
  ],
  about: [
    { id: 'overview', label: 'About FIORA', route: '#/about', depthIndex: 0 },
    { id: 'boundaries', label: 'Purpose & Boundaries', route: '#/about/purpose', depthIndex: 1 },
  ],
  contact: [
    { id: 'overview', label: 'Request Walkthrough', route: '#/contact', depthIndex: 0 },
    { id: 'channels', label: 'Direct Channels', route: '#/contact/channels', depthIndex: 1 },
  ],
  approach: [
    { id: 'overview', label: 'Five Dimensions Overview', route: '#/approach', depthIndex: 0 },
    { id: 'observe', label: '01 Observe', route: '#/approach/observe', depthIndex: 1 },
    { id: 'represent', label: '02 Represent', route: '#/approach/represent', depthIndex: 2 },
    { id: 'understand', label: '03 Understand', route: '#/approach/understand', depthIndex: 3 },
    { id: 'explore', label: '04 Explore', route: '#/approach/explore', depthIndex: 4 },
    { id: 'decide', label: '05 Decide', route: '#/approach/decide', depthIndex: 5 },
  ],
  strata: [
    { id: 'overview', label: 'Strata Overview', route: '#/strata', depthIndex: 0 },
    { id: 'core-model', label: 'Core Model', route: '#/strata/customers', depthIndex: 1 },
    { id: 'balance-sheet', label: 'Balance Sheet', route: '#/strata/balance-sheet', depthIndex: 2 },
    { id: 'liquidity', label: 'Liquidity', route: '#/strata/liquidity', depthIndex: 3 },
    { id: 'risk-scenario-lab', label: 'Risk & Scenario Lab', route: '#/strata/scenarios', depthIndex: 4 },
  ],
};
