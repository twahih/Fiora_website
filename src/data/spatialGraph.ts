/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ANALYTICAL_DIMENSIONS,
  FIORA_IDENTITY,
  INSIGHT_ARTICLES,
  PRODUCTS,
} from './fioraContent.ts';
import {
  AnalyticalDimensionId,
  CapabilityStatus,
  ProductId,
  ProductPerspective,
  RouteId,
} from '../types/index.ts';

export type SpatialNodeType =
  | 'company'
  | 'dimension'
  | 'product'
  | 'concept'
  | 'content'
  | 'contact';

export type SpatialRegion =
  | 'origin'
  | 'approach'
  | 'strata'
  | 'iris'
  | 'insights'
  | 'about'
  | 'contact';

export type SpatialAvailability = 'live' | 'developing' | 'conceptual';

export interface SpatialNode {
  id: string;
  label: string;
  shortLabel?: string;
  type: SpatialNodeType;
  region: SpatialRegion;
  position: [number, number, number];
  parentId?: string;
  /** Camera offset distance when travelling to this node */
  focusDistance: number;
  /** Optional custom camera offset direction [dx, dy, dz] (normalized later) */
  cameraDir?: [number, number, number];
  summary: string;
  whyItMatters: string;
  availability: SpatialAvailability;
  statusTag: CapabilityStatus;
  /** Opens a rich embedded drawer module inside the spatial experience */
  panelKind?:
    | 'origin'
    | 'approach'
    | 'dimension'
    | 'product'
    | 'insights'
    | 'article'
    | 'about'
    | 'contact';
  dimensionId?: AnalyticalDimensionId;
  productId?: ProductId;
  articleId?: string;
  routeAlias?: RouteId;
  highlights?: string[];
  accentHex: string;
}

export interface SpatialEdge {
  id: string;
  source: string;
  target: string;
  relationshipType:
    | 'hierarchy'
    | 'flow'
    | 'dependency'
    | 'cross-domain'
    | 'methodology';
  strength: number;
  label: string;
}

export interface RegionMeta {
  id: SpatialRegion;
  label: string;
  center: [number, number, number];
  accentHex: string;
  tagline: string;
}

export const REGION_META: Record<SpatialRegion, RegionMeta> = {
  origin: {
    id: 'origin',
    label: 'FIORA',
    center: [0, 0, 0],
    accentHex: '#EEF3F8',
    tagline: 'Analytics, reimagined.',
  },
  approach: {
    id: 'approach',
    label: 'Approach',
    center: [0, 22, -6],
    accentHex: '#A7BBD4',
    tagline: 'Five connected analytical dimensions.',
  },
  strata: {
    id: 'strata',
    label: 'Strata',
    center: [-36, 3, 2],
    accentHex: '#E59A38',
    tagline: 'Institutional & financial systems.',
  },
  iris: {
    id: 'iris',
    label: 'Iris',
    center: [36, 3, 2],
    accentHex: '#0DD3BC',
    tagline: 'Physical & operational spaces.',
  },
  insights: {
    id: 'insights',
    label: 'Insights',
    center: [0, -16, -26],
    accentHex: '#7CC7E8',
    tagline: 'Published notes & perspectives.',
  },
  about: {
    id: 'about',
    label: 'About',
    center: [-20, -16, 12],
    accentHex: '#CBD8E8',
    tagline: 'Identity, purpose & boundaries.',
  },
  contact: {
    id: 'contact',
    label: 'Contact',
    center: [20, -16, 12],
    accentHex: '#0DD3BC',
    tagline: 'Request a 20-minute walkthrough.',
  },
};

function statusToAvailability(status: CapabilityStatus): SpatialAvailability {
  if (status === 'live') return 'live';
  if (status === 'active') return 'developing';
  return 'conceptual';
}

const strataProduct = PRODUCTS.find((p) => p.id === 'strata')!;
const irisProduct = PRODUCTS.find((p) => p.id === 'iris')!;

export const SPATIAL_NODES: SpatialNode[] = [
  // =========================================================================
  // ORIGIN — FIORA
  // =========================================================================
  {
    id: 'fiora',
    label: 'FIORA',
    type: 'company',
    region: 'origin',
    position: [0, 0, 0],
    focusDistance: 36,
    cameraDir: [0.12, 0.28, 1],
    summary: FIORA_IDENTITY.supportingIdea,
    whyItMatters: FIORA_IDENTITY.corporateDefinition,
    availability: 'live',
    statusTag: 'live',
    panelKind: 'origin',
    routeAlias: 'home',
    highlights: [
      'Two principal products: FIORA Strata and FIORA Iris',
      'Five connected dimensions: Observe, Represent, Understand, Explore, Decide',
      'One persistent analytical philosophy across digital ledgers and physical spaces',
    ],
    accentHex: '#EEF3F8',
  },

  // =========================================================================
  // APPROACH REGION (+Y crown hemisphere)
  // =========================================================================
  {
    id: 'approach',
    label: 'Approach',
    type: 'dimension',
    region: 'approach',
    position: [0, 22, -6],
    parentId: 'fiora',
    focusDistance: 26,
    cameraDir: [0.22, 0.32, 1],
    summary: 'How FIORA moves beyond isolated numbers into living systemic understanding.',
    whyItMatters: FIORA_IDENTITY.beyondDashboards,
    availability: 'conceptual',
    statusTag: 'module',
    panelKind: 'approach',
    routeAlias: 'approach',
    highlights: [
      'Interactive Strata & Iris visual labs for all five dimensions',
      'Links raw observation to accountable, traceable decisions',
      'Applies uniformly to financial balance sheets and live physical spaces',
    ],
    accentHex: '#C5D5E8',
  },
  ...ANALYTICAL_DIMENSIONS.map((dim, i): SpatialNode => {
    const angle = (i / ANALYTICAL_DIMENSIONS.length) * Math.PI * 2 - Math.PI / 2;
    const r = 11.5;
    return {
      id: `dim-${dim.id}`,
      label: `${dim.index} ${dim.title}`,
      shortLabel: dim.title,
      type: 'dimension',
      region: 'approach',
      position: [
        Math.cos(angle) * r,
        28 + Math.sin(angle * 2) * 1.8,
        -6 + Math.sin(angle) * r,
      ],
      parentId: 'approach',
      focusDistance: 15,
      cameraDir: [Math.cos(angle) * 0.45, 0.32, Math.sin(angle) * 0.45 + 0.85],
      summary: dim.summary,
      whyItMatters: `Strata: ${dim.strataNote} Iris: ${dim.irisNote}`,
      availability: statusToAvailability(dim.status),
      statusTag: dim.status,
      panelKind: 'dimension',
      dimensionId: dim.id,
      accentHex: dim.status === 'live' ? '#0DD3BC' : dim.status === 'active' ? '#E59A38' : '#B5C6DC',
    };
  }),
  {
    id: 'concept-systems-thinking',
    label: 'Systems Thinking',
    type: 'concept',
    region: 'approach',
    position: [-14, 34, -14],
    parentId: 'approach',
    focusDistance: 14,
    summary: 'Examining feedback loops, dependencies, and emergent behaviour rather than isolated averages.',
    whyItMatters: 'Complex real-world problems rarely stay contained inside one spreadsheet column or camera angle.',
    availability: 'conceptual',
    statusTag: 'module',
    accentHex: '#93A7C1',
  },
  {
    id: 'concept-connected-info',
    label: 'Connected Information',
    type: 'concept',
    region: 'approach',
    position: [-6, 36, -16],
    parentId: 'approach',
    focusDistance: 14,
    summary: 'Unifying disparate observations into one coherent, queryable graph or spatial model.',
    whyItMatters: 'Context emerges when records, rules, zones, and timing stay wired together.',
    availability: 'live',
    statusTag: 'live',
    accentHex: '#0DD3BC',
  },
  {
    id: 'concept-relationships',
    label: 'Relationships & Dependencies',
    shortLabel: 'Relationships',
    type: 'concept',
    region: 'approach',
    position: [6, 36, -16],
    parentId: 'approach',
    focusDistance: 14,
    summary: 'Explicit links explaining how a movement in one node transmits pressure into another.',
    whyItMatters: 'Reveals hidden transmission paths long before headline indicators turn red.',
    availability: 'live',
    statusTag: 'live',
    accentHex: '#E59A38',
  },
  {
    id: 'concept-behaviour',
    label: 'Behaviour & Dynamics',
    shortLabel: 'Behaviour',
    type: 'concept',
    region: 'approach',
    position: [14, 34, -14],
    parentId: 'approach',
    focusDistance: 14,
    summary: 'How people, cohorts, rules, and queues evolve across time under changing conditions.',
    whyItMatters: 'Static snapshots capture yesterday; dynamic models let teams read momentum.',
    availability: 'developing',
    statusTag: 'active',
    accentHex: '#E59A38',
  },
  {
    id: 'concept-simulation',
    label: 'Simulation & Scenarios',
    shortLabel: 'Scenarios',
    type: 'concept',
    region: 'approach',
    position: [0, 38, -2],
    parentId: 'dim-explore',
    focusDistance: 14,
    summary: 'Testing counterfactual decisions safely before committing real-world resources.',
    whyItMatters: 'Lets leadership rehearse shocks, pricing shifts, or staffing layouts against a clear baseline.',
    availability: 'developing',
    statusTag: 'active',
    accentHex: '#E59A38',
  },

  // =========================================================================
  // STRATA REGION (-X warm amber layered institutional system)
  // =========================================================================
  {
    id: 'strata',
    label: 'FIORA Strata',
    shortLabel: 'Strata',
    type: 'product',
    region: 'strata',
    position: [-36, 3, 2],
    parentId: 'fiora',
    focusDistance: 28,
    cameraDir: [-0.35, 0.34, 1],
    summary: strataProduct.headline,
    whyItMatters: strataProduct.summary,
    availability: 'live',
    statusTag: 'live',
    panelKind: 'product',
    productId: 'strata',
    routeAlias: 'strata',
    highlights: [
      'Originates from the BankTwin institutional modelling foundation',
      'Business and Technology perspectives integrated inside the same view',
      'Includes the 3-scenario institutional layer simulator and full walkthrough video',
    ],
    accentHex: '#E59A38',
  },
  // Layer 1 (Top): Customers & Behaviour
  {
    id: 'strata-customers',
    label: 'Customers',
    type: 'concept',
    region: 'strata',
    position: [-48, 12, -2],
    parentId: 'strata',
    focusDistance: 14,
    summary: 'Retail, SME, and institutional cohorts represented with individual timing and product holdings.',
    whyItMatters: 'Headline averages conceal correlated deposit or repayment shifts inside overlapping cohorts.',
    availability: 'live',
    statusTag: 'live',
    panelKind: 'product',
    productId: 'strata',
    accentHex: '#E59A38',
  },
  {
    id: 'strata-behaviour',
    label: 'Institutional Behaviour',
    shortLabel: 'Behaviour',
    type: 'concept',
    region: 'strata',
    position: [-33, 12, -4],
    parentId: 'strata',
    focusDistance: 14,
    summary: 'How cohorts, treasury desks, and underwriting policies react dynamically to change.',
    whyItMatters: 'Systemic risk often emerges from simultaneous behavioural responses across linked segments.',
    availability: 'developing',
    statusTag: 'active',
    panelKind: 'product',
    productId: 'strata',
    accentHex: '#E59A38',
  },
  // Layer 2: Products & Accounts
  {
    id: 'strata-products',
    label: 'Products',
    type: 'concept',
    region: 'strata',
    position: [-50, 6, 8],
    parentId: 'strata',
    focusDistance: 14,
    summary: 'Deposits, loans, overdrafts, fees, pricing schedules, and contract rules.',
    whyItMatters: 'Small adjustments in pricing or terms propagate quickly into utilisation and customer retention.',
    availability: 'live',
    statusTag: 'live',
    panelKind: 'product',
    productId: 'strata',
    accentHex: '#E59A38',
  },
  {
    id: 'strata-accounts',
    label: 'Accounts',
    type: 'concept',
    region: 'strata',
    position: [-31, 6, 11],
    parentId: 'strata',
    focusDistance: 14,
    summary: 'Balances, cash flows, and transaction links tying customers directly to institutional funding.',
    whyItMatters: 'Account-level liquidity buffers tighten well before aggregated monthly ratios reflect pressure.',
    availability: 'live',
    statusTag: 'live',
    panelKind: 'product',
    productId: 'strata',
    accentHex: '#E59A38',
  },
  {
    id: 'strata-relationships',
    label: 'Financial Relationships',
    shortLabel: 'Relationships',
    type: 'concept',
    region: 'strata',
    position: [-41, 7, -8],
    parentId: 'strata',
    focusDistance: 14,
    summary: 'Blueprint ontology linking counterparties, collateral, facilities, and accounting events.',
    whyItMatters: 'Gives risk, finance, and operations teams a single shared structural contract.',
    availability: 'live',
    statusTag: 'live',
    panelKind: 'product',
    productId: 'strata',
    accentHex: '#E59A38',
  },
  // Layer 3: Assets, Liabilities & Balance Sheet
  {
    id: 'strata-assets',
    label: 'Assets',
    type: 'concept',
    region: 'strata',
    position: [-52, -2, 0],
    parentId: 'strata-balance-sheet',
    focusDistance: 14,
    summary: 'Lending books, securities, and liquidity reserves driving revenue and credit exposure.',
    whyItMatters: 'Asset performance depends continuously on upstream borrower behaviour and macro conditions.',
    availability: 'live',
    statusTag: 'live',
    panelKind: 'product',
    productId: 'strata',
    accentHex: '#E59A38',
  },
  {
    id: 'strata-liabilities',
    label: 'Liabilities',
    type: 'concept',
    region: 'strata',
    position: [-28, -2, 2],
    parentId: 'strata-balance-sheet',
    focusDistance: 14,
    summary: 'Demand deposits, term funding, and institutional obligations with distinct repricing speeds.',
    whyItMatters: 'Uneven deposit migration reshapes net interest margin and funding resilience simultaneously.',
    availability: 'live',
    statusTag: 'live',
    panelKind: 'product',
    productId: 'strata',
    accentHex: '#E59A38',
  },
  {
    id: 'strata-balance-sheet',
    label: 'Balance Sheet',
    type: 'concept',
    region: 'strata',
    position: [-40, -3, 14],
    parentId: 'strata',
    focusDistance: 16,
    summary: 'Net institutional capital position assembled live from connected portfolios and rules.',
    whyItMatters: 'Turns static end-of-period reporting into a dynamic surface teams can question directly.',
    availability: 'live',
    statusTag: 'live',
    panelKind: 'product',
    productId: 'strata',
    accentHex: '#E59A38',
  },
  // Layer 4 (Bottom): Liquidity, Credit, Risk & Scenario Exploration
  {
    id: 'strata-liquidity',
    label: 'Liquidity',
    type: 'concept',
    region: 'strata',
    position: [-30, -9, -6],
    parentId: 'strata-balance-sheet',
    focusDistance: 15,
    summary: 'Intra-month cash buffers, inflow timing, and LCR headroom across linked segments.',
    whyItMatters: 'Delayed repayments or deposit timing slips squeeze short-term liquidity weeks before quarterly close.',
    availability: 'developing',
    statusTag: 'active',
    panelKind: 'product',
    productId: 'strata',
    highlights: [
      'Explore Deposit Timing Shift directly in the Strata interactive layer lab',
      'Traces buffer compression back to specific cohorts and product rules',
    ],
    accentHex: '#E59A38',
  },
  {
    id: 'strata-credit',
    label: 'Credit',
    type: 'concept',
    region: 'strata',
    position: [-50, -9, 10],
    parentId: 'strata-risk',
    focusDistance: 14,
    summary: 'Underwriting tolerances, repayment curves, and correlated impairment dynamics.',
    whyItMatters: 'Tests credit and churn models together inside one institutional representation before rollout.',
    availability: 'developing',
    statusTag: 'active',
    panelKind: 'product',
    productId: 'strata',
    accentHex: '#E59A38',
  },
  {
    id: 'strata-risk',
    label: 'Risk & Governance',
    shortLabel: 'Risk',
    type: 'concept',
    region: 'strata',
    position: [-40, -11, 2],
    parentId: 'strata',
    focusDistance: 15,
    summary: 'Enterprise risk limits paired with explainable committee briefings and rule lineage.',
    whyItMatters: 'Helps ALCO and governance teams inspect why a limit moved and compare options cleanly.',
    availability: 'conceptual',
    statusTag: 'module',
    panelKind: 'product',
    productId: 'strata',
    accentHex: '#E59A38',
  },
  {
    id: 'strata-scenarios',
    label: 'Scenario Exploration',
    shortLabel: 'Scenario Lab',
    type: 'concept',
    region: 'strata',
    position: [-26, 2, -10],
    parentId: 'strata',
    focusDistance: 15,
    summary: 'Counterfactual policy and stress rehearsal comparing Deposit Timing, Rate Compression, and Credit Waves.',
    whyItMatters: 'Rehearse second-order consequences safely without putting live institutional operations at risk.',
    availability: 'developing',
    statusTag: 'active',
    panelKind: 'product',
    productId: 'strata',
    accentHex: '#E59A38',
  },
  {
    id: 'strata-service-capacity',
    label: 'Service Capacity',
    type: 'concept',
    region: 'strata',
    position: [-22, -2, 8],
    parentId: 'strata',
    focusDistance: 14,
    summary: 'How front-line institutional throughput absorbs shifting demand across digital and branch channels.',
    whyItMatters: 'Bridges financial operations and physical spaces — directly echoing occupancy dynamics modelled in Iris.',
    availability: 'conceptual',
    statusTag: 'module',
    panelKind: 'product',
    productId: 'strata',
    accentHex: '#E59A38',
  },

  // =========================================================================
  // IRIS REGION (+X luminous teal physical / spatial analytics)
  // =========================================================================
  {
    id: 'iris',
    label: 'FIORA Iris',
    shortLabel: 'Iris',
    type: 'product',
    region: 'iris',
    position: [36, 3, 2],
    parentId: 'fiora',
    focusDistance: 28,
    cameraDir: [0.35, 0.34, 1],
    summary: irisProduct.headline,
    whyItMatters: irisProduct.summary,
    availability: 'live',
    statusTag: 'live',
    panelKind: 'product',
    productId: 'iris',
    routeAlias: 'iris',
    highlights: [
      'Zero-footage privacy architecture: raw video frames discarded immediately',
      'Connects existing USB, IP, NVR, RTSP, and CVBS cameras',
      'Includes the interactive Camera vs. Structured split view and walkthrough film',
    ],
    accentHex: '#0DD3BC',
  },
  {
    id: 'iris-environments',
    label: 'Physical Environments',
    shortLabel: 'Environments',
    type: 'concept',
    region: 'iris',
    position: [30, 11, -5],
    parentId: 'iris',
    focusDistance: 14,
    summary: 'Retail floors, bank branches, transport hubs, campuses, and operational lobbies.',
    whyItMatters: 'Turns existing site footprints into uniform, comparable operational signals.',
    availability: 'live',
    statusTag: 'live',
    panelKind: 'product',
    productId: 'iris',
    accentHex: '#0DD3BC',
  },
  {
    id: 'iris-cameras',
    label: 'Cameras & Observations',
    shortLabel: 'Cameras',
    type: 'concept',
    region: 'iris',
    position: [48, 12, -4],
    parentId: 'iris',
    focusDistance: 14,
    summary: 'Ingests USB, IP, Local NVR, RTSP, and CVBS camera feeds with zero proprietary hardware swap.',
    whyItMatters: 'Unlocks real-time analytics from infrastructure organisations already operate today.',
    availability: 'live',
    statusTag: 'live',
    panelKind: 'product',
    productId: 'iris',
    accentHex: '#0DD3BC',
  },
  {
    id: 'iris-objects',
    label: 'Objects',
    type: 'concept',
    region: 'iris',
    position: [52, 4, 8],
    parentId: 'iris',
    focusDistance: 14,
    summary: 'Anonymous real-time entities extracted from transient visual frames.',
    whyItMatters: 'The picture goes, the structured count stays — keeping privacy architectural.',
    availability: 'live',
    statusTag: 'live',
    panelKind: 'product',
    productId: 'iris',
    accentHex: '#0DD3BC',
  },
  {
    id: 'iris-detection',
    label: 'Detection',
    type: 'concept',
    region: 'iris',
    position: [45, 5, -10],
    parentId: 'iris-cameras',
    focusDistance: 14,
    summary: 'Identifies arrivals and objects per frame directly in the live processing pipeline.',
    whyItMatters: 'Eliminates manual wall monitoring and post-incident footage scrubbing.',
    availability: 'live',
    statusTag: 'live',
    panelKind: 'product',
    productId: 'iris',
    accentHex: '#0DD3BC',
  },
  {
    id: 'iris-tracking',
    label: 'Tracking',
    type: 'concept',
    region: 'iris',
    position: [32, 5, 13],
    parentId: 'iris',
    focusDistance: 14,
    summary: 'Follows continuous anonymous trajectories across doorways and zones without storing identity archives.',
    whyItMatters: 'Enables accurate dwell duration, queue sequencing, and directional flow counts.',
    availability: 'live',
    statusTag: 'live',
    panelKind: 'product',
    productId: 'iris',
    accentHex: '#0DD3BC',
  },
  {
    id: 'iris-zones',
    label: 'Spatial Zones',
    shortLabel: 'Zones',
    type: 'concept',
    region: 'iris',
    position: [28, -3, 2],
    parentId: 'iris',
    focusDistance: 15,
    summary: 'Virtual doorway crossing lines, queue lanes, and waiting-zone polygons layered over any camera view.',
    whyItMatters: 'Gives operations structured spatial boundaries tailored to each site layout.',
    availability: 'developing',
    statusTag: 'active',
    panelKind: 'product',
    productId: 'iris',
    accentHex: '#0DD3BC',
  },
  {
    id: 'iris-occupancy',
    label: 'Occupancy',
    type: 'concept',
    region: 'iris',
    position: [23, -2, 10],
    parentId: 'iris-zones',
    focusDistance: 14,
    summary: 'Live headcount and dwell pressure inside each defined room, lobby, or waiting zone.',
    whyItMatters: 'Reveals peak bottlenecks hidden inside flat daily averages.',
    availability: 'live',
    statusTag: 'live',
    panelKind: 'product',
    productId: 'iris',
    accentHex: '#0DD3BC',
  },
  {
    id: 'iris-movement',
    label: 'Movement & Flow',
    shortLabel: 'Movement',
    type: 'concept',
    region: 'iris',
    position: [40, -6, 12],
    parentId: 'iris',
    focusDistance: 14,
    summary: 'Directional entry/exit vectors and corridor heatmaps revealing how spaces are actually used.',
    whyItMatters: 'Informs staffing rotation, signage clarity, and entrance balancing.',
    availability: 'developing',
    statusTag: 'active',
    panelKind: 'product',
    productId: 'iris',
    accentHex: '#0DD3BC',
  },
  {
    id: 'iris-events',
    label: 'Events & Alerts',
    shortLabel: 'Events',
    type: 'concept',
    region: 'iris',
    position: [50, -7, 0],
    parentId: 'iris',
    focusDistance: 14,
    summary: 'Automated threshold notifications when queues, dwell times, or occupancy breach site rules.',
    whyItMatters: 'Shifts teams from reactive review to timely operational response.',
    availability: 'developing',
    statusTag: 'active',
    panelKind: 'product',
    productId: 'iris',
    accentHex: '#0DD3BC',
  },
  {
    id: 'iris-capacity',
    label: 'Capacity',
    type: 'concept',
    region: 'iris',
    position: [34, -10, -6],
    parentId: 'iris-zones',
    focusDistance: 14,
    summary: 'Continuous comparison of live site demand against configured staffing and floor limits.',
    whyItMatters: 'Highlights when an additional open desk or lane removes a building queue.',
    availability: 'live',
    statusTag: 'live',
    panelKind: 'product',
    productId: 'iris',
    accentHex: '#0DD3BC',
  },
  {
    id: 'iris-patterns',
    label: 'Operational Patterns',
    shortLabel: 'Patterns',
    type: 'concept',
    region: 'iris',
    position: [46, -11, -10],
    parentId: 'iris',
    focusDistance: 14,
    summary: 'Hourly, daily, and cross-site trend curves supporting planning and layout comparison.',
    whyItMatters: 'Allows multi-location operators to compare branches and terminals on equal terms.',
    availability: 'conceptual',
    statusTag: 'module',
    panelKind: 'product',
    productId: 'iris',
    accentHex: '#0DD3BC',
  },

  // =========================================================================
  // INSIGHTS REGION (-Z published analytical notes — zero fake entries)
  // =========================================================================
  {
    id: 'insights',
    label: 'Insights',
    type: 'content',
    region: 'insights',
    position: [0, -16, -26],
    parentId: 'fiora',
    focusDistance: 24,
    cameraDir: [0.15, 0.25, 1],
    summary: 'Published analytical notes on systemic clarity, institutional models, and privacy-first vision.',
    whyItMatters: 'Concise essays grounded in FIORA architecture — no fabricated milestones or customer stories.',
    availability: 'live',
    statusTag: 'live',
    panelKind: 'insights',
    routeAlias: 'insights',
    accentHex: '#7CC7E8',
  },
  ...INSIGHT_ARTICLES.map((art, i): SpatialNode => {
    const spreadX = (i - (INSIGHT_ARTICLES.length - 1) / 2) * 11;
    const spreadY = i % 2 === 0 ? -13 : -18;
    return {
      id: `article-${art.id}`,
      label: art.title,
      shortLabel: art.category,
      type: 'content',
      region: 'insights',
      position: [spreadX, spreadY, -34 - (i % 2) * 4],
      parentId: 'insights',
      focusDistance: 16,
      summary: art.summary,
      whyItMatters: `${art.category} · ${art.readTime}`,
      availability: 'live',
      statusTag: 'live',
      panelKind: 'article',
      articleId: art.id,
      accentHex: art.relatedProduct === 'strata' ? '#E59A38' : art.relatedProduct === 'iris' ? '#0DD3BC' : '#7CC7E8',
    };
  }),

  // =========================================================================
  // ABOUT REGION (-X, +Z foundation)
  // =========================================================================
  {
    id: 'about',
    label: 'About FIORA',
    shortLabel: 'About',
    type: 'company',
    region: 'about',
    position: [-20, -16, 12],
    parentId: 'fiora',
    focusDistance: 20,
    cameraDir: [-0.25, 0.25, 1],
    summary: FIORA_IDENTITY.primaryTagline,
    whyItMatters: FIORA_IDENTITY.corporateDefinition,
    availability: 'live',
    statusTag: 'live',
    panelKind: 'about',
    routeAlias: 'about',
    accentHex: '#CBD8E8',
  },
  {
    id: 'about-purpose',
    label: 'Purpose & Direction',
    shortLabel: 'Purpose',
    type: 'concept',
    region: 'about',
    position: [-25, -20, 16],
    parentId: 'about',
    focusDistance: 14,
    summary: 'Analytics beyond conventional reporting — built around clarity, honesty, and depth.',
    whyItMatters: 'Not an agency or outsourcing firm. Focused on advancing two clear analytical products.',
    availability: 'live',
    statusTag: 'live',
    panelKind: 'about',
    accentHex: '#CBD8E8',
  },

  // =========================================================================
  // CONTACT REGION (+X, +Z welcoming beacon)
  // =========================================================================
  {
    id: 'contact',
    label: 'Contact FIORA',
    shortLabel: 'Contact',
    type: 'contact',
    region: 'contact',
    position: [20, -16, 12],
    parentId: 'fiora',
    focusDistance: 20,
    cameraDir: [0.25, 0.25, 1],
    summary: 'Discuss how FIORA Strata or FIORA Iris applies to your environment in a 20-minute walkthrough.',
    whyItMatters: 'Direct form with prefill, local receipt download, reference ID, and optional calendar integration.',
    availability: 'live',
    statusTag: 'live',
    panelKind: 'contact',
    routeAlias: 'contact',
    accentHex: '#0DD3BC',
  },
];

// Build structured + cross-domain edges
const RAW_EDGES: Omit<SpatialEdge, 'id'>[] = [
  // Primary hub links from FIORA origin
  { source: 'fiora', target: 'approach', relationshipType: 'hierarchy', strength: 1, label: 'Analytical philosophy' },
  { source: 'fiora', target: 'strata', relationshipType: 'hierarchy', strength: 1, label: 'Institutional analytics product' },
  { source: 'fiora', target: 'iris', relationshipType: 'hierarchy', strength: 1, label: 'Physical analytics product' },
  { source: 'fiora', target: 'insights', relationshipType: 'hierarchy', strength: 0.75, label: 'Published notes' },
  { source: 'fiora', target: 'about', relationshipType: 'hierarchy', strength: 0.75, label: 'Company identity' },
  { source: 'fiora', target: 'contact', relationshipType: 'hierarchy', strength: 0.8, label: 'Walkthrough & inquiry' },

  // Approach internal spine
  { source: 'approach', target: 'dim-observe', relationshipType: 'hierarchy', strength: 0.9, label: 'Dimension 01' },
  { source: 'approach', target: 'dim-represent', relationshipType: 'hierarchy', strength: 0.9, label: 'Dimension 02' },
  { source: 'approach', target: 'dim-understand', relationshipType: 'hierarchy', strength: 0.9, label: 'Dimension 03' },
  { source: 'approach', target: 'dim-explore', relationshipType: 'hierarchy', strength: 0.9, label: 'Dimension 04' },
  { source: 'approach', target: 'dim-decide', relationshipType: 'hierarchy', strength: 0.9, label: 'Dimension 05' },
  { source: 'dim-observe', target: 'dim-represent', relationshipType: 'flow', strength: 0.85, label: 'Structures raw inputs' },
  { source: 'dim-represent', target: 'dim-understand', relationshipType: 'flow', strength: 0.85, label: 'Surfaces patterns' },
  { source: 'dim-understand', target: 'dim-explore', relationshipType: 'flow', strength: 0.85, label: 'Enables counterfactuals' },
  { source: 'dim-explore', target: 'dim-decide', relationshipType: 'flow', strength: 0.85, label: 'Informs action' },
  { source: 'approach', target: 'concept-systems-thinking', relationshipType: 'hierarchy', strength: 0.6, label: 'Core principle' },
  { source: 'dim-represent', target: 'concept-connected-info', relationshipType: 'methodology', strength: 0.7, label: 'Unified structure' },
  { source: 'dim-understand', target: 'concept-relationships', relationshipType: 'methodology', strength: 0.7, label: 'Transmission paths' },
  { source: 'dim-understand', target: 'concept-behaviour', relationshipType: 'methodology', strength: 0.7, label: 'Dynamic response' },
  { source: 'dim-explore', target: 'concept-simulation', relationshipType: 'methodology', strength: 0.8, label: 'Counterfactual testing' },

  // Strata institutional layered network
  { source: 'strata', target: 'strata-customers', relationshipType: 'hierarchy', strength: 0.85, label: 'Entity layer' },
  { source: 'strata', target: 'strata-behaviour', relationshipType: 'hierarchy', strength: 0.85, label: 'Dynamics layer' },
  { source: 'strata', target: 'strata-products', relationshipType: 'hierarchy', strength: 0.85, label: 'Rule layer' },
  { source: 'strata', target: 'strata-accounts', relationshipType: 'hierarchy', strength: 0.85, label: 'Cash flow layer' },
  { source: 'strata', target: 'strata-relationships', relationshipType: 'hierarchy', strength: 0.85, label: 'Ontology' },
  { source: 'strata', target: 'strata-balance-sheet', relationshipType: 'hierarchy', strength: 0.9, label: 'Net position' },
  { source: 'strata', target: 'strata-risk', relationshipType: 'hierarchy', strength: 0.85, label: 'Governance' },
  { source: 'strata', target: 'strata-scenarios', relationshipType: 'hierarchy', strength: 0.85, label: 'Scenario Lab' },
  { source: 'strata', target: 'strata-service-capacity', relationshipType: 'hierarchy', strength: 0.75, label: 'Channel capacity' },
  { source: 'strata-customers', target: 'strata-products', relationshipType: 'dependency', strength: 0.7, label: 'Holds & reacts to' },
  { source: 'strata-customers', target: 'strata-behaviour', relationshipType: 'dependency', strength: 0.75, label: 'Drives cohort timing' },
  { source: 'strata-products', target: 'strata-accounts', relationshipType: 'dependency', strength: 0.75, label: 'Governs balances' },
  { source: 'strata-relationships', target: 'strata-accounts', relationshipType: 'dependency', strength: 0.7, label: 'Maps exposures' },
  { source: 'strata-accounts', target: 'strata-balance-sheet', relationshipType: 'flow', strength: 0.8, label: 'Aggregates state' },
  { source: 'strata-balance-sheet', target: 'strata-assets', relationshipType: 'hierarchy', strength: 0.8, label: 'Asset side' },
  { source: 'strata-balance-sheet', target: 'strata-liabilities', relationshipType: 'hierarchy', strength: 0.8, label: 'Funding side' },
  { source: 'strata-balance-sheet', target: 'strata-liquidity', relationshipType: 'dependency', strength: 0.9, label: 'Buffer headroom' },
  { source: 'strata-assets', target: 'strata-credit', relationshipType: 'dependency', strength: 0.8, label: 'Credit exposure' },
  { source: 'strata-credit', target: 'strata-risk', relationshipType: 'flow', strength: 0.8, label: 'Feeds risk limits' },
  { source: 'strata-liquidity', target: 'strata-risk', relationshipType: 'flow', strength: 0.8, label: 'Triggers alerts' },
  { source: 'strata-behaviour', target: 'strata-scenarios', relationshipType: 'flow', strength: 0.75, label: 'Perturbs baseline' },
  { source: 'strata-liquidity', target: 'strata-scenarios', relationshipType: 'dependency', strength: 0.75, label: 'Tested in lab' },

  // Iris physical operational network
  { source: 'iris', target: 'iris-environments', relationshipType: 'hierarchy', strength: 0.85, label: 'Site context' },
  { source: 'iris', target: 'iris-cameras', relationshipType: 'hierarchy', strength: 0.9, label: 'Live inputs' },
  { source: 'iris', target: 'iris-objects', relationshipType: 'hierarchy', strength: 0.8, label: 'Anonymous entities' },
  { source: 'iris', target: 'iris-tracking', relationshipType: 'hierarchy', strength: 0.85, label: 'Continuous paths' },
  { source: 'iris', target: 'iris-zones', relationshipType: 'hierarchy', strength: 0.9, label: 'Spatial geometry' },
  { source: 'iris', target: 'iris-movement', relationshipType: 'hierarchy', strength: 0.85, label: 'Directional flow' },
  { source: 'iris', target: 'iris-events', relationshipType: 'hierarchy', strength: 0.85, label: 'Alert rules' },
  { source: 'iris', target: 'iris-patterns', relationshipType: 'hierarchy', strength: 0.8, label: 'Cross-site trends' },
  { source: 'iris-cameras', target: 'iris-detection', relationshipType: 'flow', strength: 0.85, label: 'Extracts detections' },
  { source: 'iris-detection', target: 'iris-objects', relationshipType: 'flow', strength: 0.8, label: 'Emits structured objects' },
  { source: 'iris-objects', target: 'iris-tracking', relationshipType: 'flow', strength: 0.8, label: 'Maintains track IDs' },
  { source: 'iris-tracking', target: 'iris-zones', relationshipType: 'flow', strength: 0.8, label: 'Crosses polygons' },
  { source: 'iris-zones', target: 'iris-occupancy', relationshipType: 'hierarchy', strength: 0.85, label: 'Live counts' },
  { source: 'iris-zones', target: 'iris-capacity', relationshipType: 'hierarchy', strength: 0.8, label: 'Comfort limit' },
  { source: 'iris-occupancy', target: 'iris-movement', relationshipType: 'dependency', strength: 0.75, label: 'Shapes queue flow' },
  { source: 'iris-capacity', target: 'iris-events', relationshipType: 'flow', strength: 0.8, label: 'Triggers threshold alert' },
  { source: 'iris-movement', target: 'iris-patterns', relationshipType: 'flow', strength: 0.7, label: 'Hourly/daily trends' },

  // Insights & About
  { source: 'insights', target: `article-${INSIGHT_ARTICLES[0].id}`, relationshipType: 'hierarchy', strength: 0.7, label: 'Systems essay' },
  { source: 'insights', target: `article-${INSIGHT_ARTICLES[1].id}`, relationshipType: 'hierarchy', strength: 0.7, label: 'Strata essay' },
  { source: 'insights', target: `article-${INSIGHT_ARTICLES[2].id}`, relationshipType: 'hierarchy', strength: 0.7, label: 'Iris essay' },
  { source: 'about', target: 'about-purpose', relationshipType: 'hierarchy', strength: 0.8, label: 'Boundaries & focus' },

  // =========================================================================
  // GENUINE CROSS-DOMAIN RELATIONSHIPS (Bridge systems without returning home)
  // =========================================================================
  {
    source: 'strata-service-capacity',
    target: 'iris-occupancy',
    relationshipType: 'cross-domain',
    strength: 0.9,
    label: 'Conceptual bridge: shared queue & capacity dynamics (not a live integration)',
  },
  {
    source: 'strata-service-capacity',
    target: 'iris-zones',
    relationshipType: 'cross-domain',
    strength: 0.7,
    label: 'Conceptual bridge: physical branch layout meets service capacity',
  },
  {
    source: 'iris-cameras',
    target: 'dim-observe',
    relationshipType: 'cross-domain',
    strength: 0.8,
    label: 'Observe in physical spaces',
  },
  {
    source: 'strata-relationships',
    target: 'dim-represent',
    relationshipType: 'cross-domain',
    strength: 0.8,
    label: 'Represent institutional ontology',
  },
  {
    source: 'iris-zones',
    target: 'dim-represent',
    relationshipType: 'cross-domain',
    strength: 0.75,
    label: 'Represent spatial geometry',
  },
  {
    source: 'strata-liquidity',
    target: 'dim-explore',
    relationshipType: 'cross-domain',
    strength: 0.8,
    label: 'Counterfactual stress exploration',
  },
  {
    source: 'strata-scenarios',
    target: 'concept-simulation',
    relationshipType: 'cross-domain',
    strength: 0.85,
    label: 'Shared simulation discipline',
  },
  {
    source: 'strata-risk',
    target: 'dim-decide',
    relationshipType: 'cross-domain',
    strength: 0.75,
    label: 'Traceable governance decisions',
  },
  {
    source: 'iris-events',
    target: 'dim-decide',
    relationshipType: 'cross-domain',
    strength: 0.75,
    label: 'Timely operational alerting',
  },
  {
    source: `article-${INSIGHT_ARTICLES[0].id}`,
    target: 'approach',
    relationshipType: 'cross-domain',
    strength: 0.7,
    label: 'Related five-dimensions note',
  },
  {
    source: `article-${INSIGHT_ARTICLES[1].id}`,
    target: 'strata-liquidity',
    relationshipType: 'cross-domain',
    strength: 0.65,
    label: 'Related Strata note',
  },
  {
    source: `article-${INSIGHT_ARTICLES[2].id}`,
    target: 'iris-cameras',
    relationshipType: 'cross-domain',
    strength: 0.65,
    label: 'Related Iris note',
  },
  {
    source: 'about',
    target: 'contact',
    relationshipType: 'cross-domain',
    strength: 0.5,
    label: 'Engage with FIORA',
  },
];

export const SPATIAL_EDGES: SpatialEdge[] = RAW_EDGES.map((e, i) => ({
  ...e,
  id: `edge-${i}-${e.source}-${e.target}`,
}));

const NODE_MAP = new Map<string, SpatialNode>(SPATIAL_NODES.map((n) => [n.id, n]));

export function getNodeById(id: string): SpatialNode | undefined {
  return NODE_MAP.get(id);
}

/** Compute interactive breadcrumb hierarchy back to FIORA origin */
export function getBreadcrumbPath(nodeId: string): SpatialNode[] {
  const path: SpatialNode[] = [];
  const visited = new Set<string>();
  let cur = NODE_MAP.get(nodeId);
  while (cur && !visited.has(cur.id)) {
    visited.add(cur.id);
    path.unshift(cur);
    cur = cur.parentId ? NODE_MAP.get(cur.parentId) : undefined;
  }
  if (path.length === 0) {
    const origin = NODE_MAP.get('fiora');
    if (origin) path.push(origin);
  }
  return path;
}

export function getConnectedEdges(nodeId: string): SpatialEdge[] {
  return SPATIAL_EDGES.filter((e) => e.source === nodeId || e.target === nodeId);
}

export function getRelatedNodes(nodeId: string): {
  node: SpatialNode;
  edge: SpatialEdge;
  isCrossDomain: boolean;
}[] {
  const edges = getConnectedEdges(nodeId);
  const current = NODE_MAP.get(nodeId);
  const out: { node: SpatialNode; edge: SpatialEdge; isCrossDomain: boolean }[] = [];
  const seen = new Set<string>();

  for (const edge of edges) {
    const otherId = edge.source === nodeId ? edge.target : edge.source;
    if (seen.has(otherId)) continue;
    const other = NODE_MAP.get(otherId);
    if (!other) continue;
    seen.add(otherId);
    out.push({
      node: other,
      edge,
      isCrossDomain:
        edge.relationshipType === 'cross-domain' ||
        (!!current && other.region !== current.region),
    });
  }
  return out;
}

export function searchSpatialNodes(query: string): SpatialNode[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return SPATIAL_NODES.filter(
      (n) => n.type === 'company' || n.type === 'product' || n.type === 'dimension' || n.type === 'contact' || n.id === 'insights'
    ).slice(0, 10);
  }
  return SPATIAL_NODES.filter(
    (n) =>
      n.label.toLowerCase().includes(q) ||
      n.region.toLowerCase().includes(q) ||
      n.summary.toLowerCase().includes(q) ||
      n.type.toLowerCase().includes(q)
  ).slice(0, 12);
}

const CLEAN_PATH_TO_NODE: Record<string, string> = {
  'strata/core-model': 'strata-customers',
  'strata/customers': 'strata-customers',
  'strata/balance-sheet': 'strata-balance-sheet',
  'strata/liquidity': 'strata-liquidity',
  'strata/scenarios': 'strata-scenarios',
  'strata/scenario-lab': 'strata-scenarios',
  'strata/risk': 'strata-scenarios',
  'iris/capture': 'iris-cameras',
  'iris/cameras': 'iris-cameras',
  'iris/pipeline': 'iris-cameras',
  'iris/zones': 'iris-zones',
  'iris/spatial-zones': 'iris-zones',
  'iris/occupancy': 'iris-occupancy',
  'iris/flow': 'iris-occupancy',
  'iris/heatmaps': 'iris-events',
  'iris/events': 'iris-events',
  'iris/patterns': 'iris-events',
  'approach/observe': 'dim-observe',
  'approach/represent': 'dim-represent',
  'approach/understand': 'dim-understand',
  'approach/explore': 'dim-explore',
  'approach/decide': 'dim-decide',
  'about/purpose': 'about-purpose',
};

const NODE_TO_CLEAN_PATH: Record<string, string> = {
  'strata-customers': 'strata/core-model',
  'strata-balance-sheet': 'strata/balance-sheet',
  'strata-liquidity': 'strata/liquidity',
  'strata-scenarios': 'strata/scenarios',
  'iris-cameras': 'iris/capture',
  'iris-zones': 'iris/zones',
  'iris-occupancy': 'iris/occupancy',
  'iris-events': 'iris/heatmaps',
  'dim-observe': 'approach/observe',
  'dim-represent': 'approach/represent',
  'dim-understand': 'approach/understand',
  'dim-explore': 'approach/explore',
  'dim-decide': 'approach/decide',
  'about-purpose': 'about/purpose',
};

/** Parse shareable hash URL into initial spatial node + optional perspective & presentation state */
export function parseSpatialHash(): {
  nodeId: string;
  perspective?: ProductPerspective;
  autoExpand?: boolean;
  initialViewState?: 'contextual' | 'expanded' | 'focus';
} {
  if (typeof window === 'undefined') return { nodeId: 'fiora' };
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { nodeId: 'fiora' };

  const [pathPart, queryPart = ''] = raw.split('?');
  const tokens = queryPart
    .split('&')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  let perspective: ProductPerspective | undefined;
  let explicitView: 'contextual' | 'expanded' | 'focus' | undefined;

  for (const tok of tokens) {
    if (tok === 'technology' || tok === 'perspective=technology') perspective = 'technology';
    else if (tok === 'business' || tok === 'perspective=business') perspective = 'business';
    else if (tok === 'view=expanded' || tok === 'expanded') explicitView = 'expanded';
    else if (tok === 'view=focus' || tok === 'focus') explicitView = 'focus';
    else if (tok === 'view=contextual' || tok === 'contextual') explicitView = 'contextual';
  }

  const clean = pathPart.toLowerCase().replace(/\/+$/, '');
  if (CLEAN_PATH_TO_NODE[clean]) {
    return {
      nodeId: CLEAN_PATH_TO_NODE[clean],
      perspective,
      autoExpand: explicitView === 'expanded',
      initialViewState: explicitView ?? 'contextual',
    };
  }
  if (clean.startsWith('insights/')) {
    const slug = clean.slice(9);
    const articleNodeId = `article-${slug}`;
    if (NODE_MAP.has(articleNodeId)) {
      return {
        nodeId: articleNodeId,
        perspective,
        autoExpand: explicitView === 'expanded',
        initialViewState: explicitView ?? 'contextual',
      };
    }
  }
  if (clean.startsWith('node/')) {
    const nid = clean.slice(5);
    if (NODE_MAP.has(nid)) {
      return {
        nodeId: nid,
        perspective,
        autoExpand: explicitView === 'expanded',
        initialViewState: explicitView,
      };
    }
  }
  if (clean === 'strata' || clean === 'iris') {
    return {
      nodeId: clean,
      perspective,
      autoExpand: explicitView === 'expanded',
      initialViewState: explicitView ?? 'contextual',
    };
  }
  if (
    clean === 'approach' ||
    clean === 'insights' ||
    clean === 'about' ||
    clean === 'contact'
  ) {
    return {
      nodeId: clean,
      autoExpand: explicitView === 'expanded',
      initialViewState: explicitView ?? 'contextual',
    };
  }
  if (NODE_MAP.has(clean)) {
    return {
      nodeId: clean,
      perspective,
      autoExpand: explicitView === 'expanded',
      initialViewState: explicitView,
    };
  }

  return { nodeId: 'fiora' };
}

export function routeToNodeId(route: RouteId): string {
  switch (route) {
    case 'home':
      return 'fiora';
    case 'approach':
      return 'approach';
    case 'strata':
      return 'strata';
    case 'iris':
      return 'iris';
    case 'insights':
      return 'insights';
    case 'about':
      return 'about';
    case 'contact':
      return 'contact';
  }
}

export function nodeToHash(
  nodeId: string,
  perspective?: ProductPerspective,
  viewState?: 'contextual' | 'expanded' | 'focus' | null
): string {
  if (nodeId === 'fiora') return '#/';

  let base: string;
  if (NODE_TO_CLEAN_PATH[nodeId]) {
    base = `#/${NODE_TO_CLEAN_PATH[nodeId]}`;
  } else if (nodeId.startsWith('article-')) {
    base = `#/insights/${nodeId.slice(8)}`;
  } else if (['approach', 'strata', 'iris', 'insights', 'about', 'contact'].includes(nodeId)) {
    base = `#/${nodeId}`;
  } else {
    base = `#/node/${nodeId}`;
  }

  const nodeObj = NODE_MAP.get(nodeId);
  const isProductRegion = nodeObj?.region === 'strata' || nodeObj?.region === 'iris';
  const params: string[] = [];
  if (isProductRegion && perspective) {
    params.push(perspective);
  }
  if (viewState === 'expanded' || viewState === 'focus') {
    params.push(`view=${viewState}`);
  }

  return params.length > 0 ? `${base}?${params.join('&')}` : base;
}
