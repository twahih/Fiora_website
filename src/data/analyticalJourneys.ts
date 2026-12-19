/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ANALYTICAL_DIMENSIONS, FIORA_IDENTITY, PRODUCTS } from './fioraContent.ts';
import { CapabilityStatus, ProductPerspective } from '../types/index.ts';

export type JourneyId = 'fiora' | 'strata' | 'iris';

export interface JourneyStage {
  id: string;
  index: string;
  label: string;
  shortLabel: string;
  title: string;
  /** Primary 3D node the camera travels to for this stage */
  focusNodeId: string;
  /** Ordered node IDs highlighted as a connected relationship chain in 3D */
  pathNodeIds: string[];
  status: CapabilityStatus;
  /** Concise framing shown in both Business & Overview views */
  summary: string;
  businessNote: string;
  technologyNote: string;
  /** Actionable visual/demo hint embedded inside Split/Expanded views */
  interactiveDemo?:
    | 'strata-layers'
    | 'iris-split'
    | 'dim-observe'
    | 'dim-represent'
    | 'dim-understand'
    | 'dim-explore'
    | 'dim-decide'
    | 'strata-video'
    | 'iris-video';
  /** Clear caption distinguishing live product capability vs concept illustration */
  honestyNote: string;
  keyLinks: { nodeId: string; label: string }[];
}

export interface AnalyticalJourney {
  id: JourneyId;
  title: string;
  subtitle: string;
  accentHex: string;
  hubNodeId: string;
  problemStatement: string;
  /** Connected chain shown as interactive path chips at the top of the journey */
  chain: { nodeId: string; label: string }[];
  stages: JourneyStage[];
}

const strata = PRODUCTS.find((p) => p.id === 'strata')!;
const iris = PRODUCTS.find((p) => p.id === 'iris')!;
const dimMap = Object.fromEntries(ANALYTICAL_DIMENSIONS.map((d) => [d.id, d]));

export const ANALYTICAL_JOURNEYS: Record<JourneyId, AnalyticalJourney> = {
  fiora: {
    id: 'fiora',
    title: 'The FIORA Analytical Journey',
    subtitle: 'From complex environments to connected understanding and informed decisions.',
    accentHex: '#EEF3F8',
    hubNodeId: 'fiora',
    problemStatement: FIORA_IDENTITY.beyondDashboards,
    chain: [
      { nodeId: 'fiora', label: 'Environment' },
      { nodeId: 'dim-observe', label: 'Observe' },
      { nodeId: 'dim-represent', label: 'Represent' },
      { nodeId: 'dim-understand', label: 'Understand' },
      { nodeId: 'dim-explore', label: 'Explore' },
      { nodeId: 'dim-decide', label: 'Decide' },
    ],
    stages: [
      {
        id: 'fiora-01',
        index: '01',
        label: 'Environment & Problem',
        shortLabel: 'Environment',
        title: 'Every number belongs to a living system',
        focusNodeId: 'fiora',
        pathNodeIds: ['fiora', 'strata', 'iris'],
        status: 'live',
        summary:
          'Financial institutions, bank branches, retail floors, and operational facilities generate continuous streams of activity — yet isolated reports rarely show how the parts interact.',
        businessNote:
          'FIORA extends traditional reporting into systemic clarity so leaders see how customers, assets, spaces, and operations affect one another.',
        technologyNote:
          'One analytical architecture spans two distinct domains: institutional ledgers and rules (FIORA Strata) and live physical video streams (FIORA Iris).',
        honestyNote: 'Reflects FIORA’s live parent positioning and two principal products.',
        keyLinks: [
          { nodeId: 'strata', label: 'Explore Strata (Institutional)' },
          { nodeId: 'iris', label: 'Explore Iris (Physical)' },
        ],
      },
      {
        id: 'fiora-02',
        index: '02',
        label: 'Observe',
        shortLabel: 'Observe',
        title: 'Acquire real-world signals where they happen',
        focusNodeId: 'dim-observe',
        pathNodeIds: ['fiora', 'dim-observe', 'iris-cameras', 'strata-accounts'],
        status: dimMap.observe.status,
        summary: dimMap.observe.summary,
        businessNote:
          'Works with data and infrastructure organisations already operate — existing ledgers and transaction feeds in Strata, existing cameras in Iris.',
        technologyNote: `Strata: ${dimMap.observe.strataNote} Iris: ${dimMap.observe.irisNote}`,
        interactiveDemo: 'dim-observe',
        honestyNote: 'Live ingestion architecture across Strata and Iris demonstrations.',
        keyLinks: [
          { nodeId: 'iris-cameras', label: 'Iris Cameras' },
          { nodeId: 'strata-accounts', label: 'Strata Accounts' },
        ],
      },
      {
        id: 'fiora-03',
        index: '03',
        label: 'Represent',
        shortLabel: 'Represent',
        title: 'Turn scattered inputs into structured structure',
        focusNodeId: 'dim-represent',
        pathNodeIds: ['dim-observe', 'dim-represent', 'strata-relationships', 'iris-zones'],
        status: dimMap.represent.status,
        summary: dimMap.represent.summary,
        businessNote:
          'Creates a shared language across teams — one connected institutional map for banking, and clear zones and flow paths for physical spaces.',
        technologyNote: `Strata: ${dimMap.represent.strataNote} Iris: ${dimMap.represent.irisNote}`,
        interactiveDemo: 'dim-represent',
        honestyNote: 'Live ontology and spatial representation model illustrated interactively.',
        keyLinks: [
          { nodeId: 'strata-relationships', label: 'Financial Relationships' },
          { nodeId: 'iris-zones', label: 'Spatial Zones' },
        ],
      },
      {
        id: 'fiora-04',
        index: '04',
        label: 'Understand',
        shortLabel: 'Understand',
        title: 'See relationships, bottlenecks, and why states shift',
        focusNodeId: 'dim-understand',
        pathNodeIds: ['dim-represent', 'dim-understand', 'concept-relationships', 'strata-service-capacity', 'iris-occupancy'],
        status: dimMap.understand.status,
        summary: dimMap.understand.summary,
        businessNote:
          'Moves beyond flat KPI totals to show transmission paths, queue build-up, and correlated movements before headline reports catch up.',
        technologyNote: `Strata: ${dimMap.understand.strataNote} Iris: ${dimMap.understand.irisNote}`,
        interactiveDemo: 'dim-understand',
        honestyNote: 'Strata ↔ Iris bridge represents shared queue/capacity concepts, not a live integration.',
        keyLinks: [
          { nodeId: 'strata-service-capacity', label: 'Service Capacity' },
          { nodeId: 'iris-occupancy', label: 'Occupancy' },
        ],
      },
      {
        id: 'fiora-05',
        index: '05',
        label: 'Explore',
        shortLabel: 'Explore',
        title: 'Investigate scenarios before acting in the real world',
        focusNodeId: 'dim-explore',
        pathNodeIds: ['dim-understand', 'dim-explore', 'concept-simulation', 'strata-scenarios', 'strata-liquidity'],
        status: dimMap.explore.status,
        summary: dimMap.explore.summary,
        businessNote:
          'Rehearse policy shifts, rate changes, demand waves, or staffing layouts against a clear baseline before committing real resources.',
        technologyNote: `Strata: ${dimMap.explore.strataNote} Iris: ${dimMap.explore.irisNote}`,
        interactiveDemo: 'dim-explore',
        honestyNote: 'Scenario Lab and cross-site exploration are in active development; inline labs are conceptual illustrations.',
        keyLinks: [
          { nodeId: 'strata-scenarios', label: 'Strata Scenario Lab' },
          { nodeId: 'iris-patterns', label: 'Iris Operational Patterns' },
        ],
      },
      {
        id: 'fiora-06',
        index: '06',
        label: 'Decide',
        shortLabel: 'Decide',
        title: 'Support accountable, evidence-backed decisions',
        focusNodeId: 'dim-decide',
        pathNodeIds: ['dim-explore', 'dim-decide', 'strata-risk', 'iris-events', 'contact'],
        status: dimMap.decide.status,
        summary: dimMap.decide.summary,
        businessNote:
          'FIORA supports human decision-making with clear evidence, lineage, and timely alerts — it does not claim automated decisions or guaranteed outcomes.',
        technologyNote: `Strata: ${dimMap.decide.strataNote} Iris: ${dimMap.decide.irisNote}`,
        interactiveDemo: 'dim-decide',
        honestyNote: 'Explainable governance briefings are conceptual direction; Iris alerts retain zero video footage.',
        keyLinks: [
          { nodeId: 'strata-risk', label: 'Risk & Governance' },
          { nodeId: 'iris-events', label: 'Events & Alerts' },
          { nodeId: 'contact', label: 'Talk to FIORA' },
        ],
      },
    ],
  },

  strata: {
    id: 'strata',
    title: 'FIORA Strata — Institutional Journey',
    subtitle: 'Understanding a financial institution as a connected, dynamic system.',
    accentHex: '#E59A38',
    hubNodeId: 'strata',
    problemStatement: strata.businessPerspective.problemAddressed,
    chain: [
      { nodeId: 'strata-customers', label: 'Customers' },
      { nodeId: 'strata-accounts', label: 'Accounts' },
      { nodeId: 'strata-products', label: 'Products' },
      { nodeId: 'strata-balance-sheet', label: 'Balance Sheet' },
      { nodeId: 'strata-liquidity', label: 'Liquidity' },
      { nodeId: 'strata-risk', label: 'Risk & Decisions' },
    ],
    stages: [
      {
        id: 'strata-01',
        index: '01',
        label: 'Institutional Information',
        shortLabel: 'Information',
        title: 'One institution, distributed across fragmented feeds',
        focusNodeId: 'strata',
        pathNodeIds: ['strata', 'strata-customers', 'strata-products', 'strata-accounts'],
        status: 'live',
        summary:
          'Core ledgers, accounts, product rules, transactions, and risk reports all record the same institution — yet viewing them separately obscures how they move together.',
        businessNote:
          'Executive, treasury, and risk teams often wait for end-of-period reconciliation before discovering that deposit timing, credit demand, and pricing shifts interacted weeks earlier.',
        technologyNote:
          `Inputs: ${strata.technologyPerspective.dataInputs.join(' · ')}.`,
        honestyNote: 'Built on the BankTwin institutional modelling foundation.',
        keyLinks: [
          { nodeId: 'strata-customers', label: 'Customers' },
          { nodeId: 'strata-products', label: 'Products' },
          { nodeId: 'strata-accounts', label: 'Accounts' },
        ],
      },
      {
        id: 'strata-02',
        index: '02',
        label: 'Institutional Representation',
        shortLabel: 'Representation',
        title: 'Connect customers, accounts, products, and exposures',
        focusNodeId: 'strata-relationships',
        pathNodeIds: ['strata-customers', 'strata-accounts', 'strata-products', 'strata-relationships', 'strata-balance-sheet'],
        status: 'live',
        summary:
          'A customer holds accounts; accounts carry product terms; products drive financial positions; positions assemble into the balance sheet, liquidity, and risk.',
        businessNote:
          'Replaces isolated spreadsheets with one coherent institutional map that finance, risk, and strategy teams can read on shared terms.',
        technologyNote:
          'Blueprint Ontology maps heterogeneous banking records into consistent entities, contracts, collateral, and accounting events inside a queryable institutional graph.',
        interactiveDemo: 'strata-layers',
        honestyNote: 'Ontology and institutional graph representation are live; interactive layer stack is a concept visual.',
        keyLinks: [
          { nodeId: 'strata-balance-sheet', label: 'Balance Sheet' },
          { nodeId: 'strata-assets', label: 'Assets' },
          { nodeId: 'strata-liabilities', label: 'Liabilities' },
        ],
      },
      {
        id: 'strata-03',
        index: '03',
        label: 'Connected Relationships',
        shortLabel: 'Relationships',
        title: 'Follow how exposures tie together across layers',
        focusNodeId: 'strata-balance-sheet',
        pathNodeIds: ['strata-relationships', 'strata-balance-sheet', 'strata-assets', 'strata-liabilities', 'strata-liquidity'],
        status: 'live',
        summary:
          'Selecting any institutional dimension reveals what feeds it upstream and what it pressures downstream — without resetting to the start.',
        businessNote:
          'Lets leadership trace why a ratio shifted directly back to specific customer cohorts, product pricing rules, or collateral links.',
        technologyNote:
          'Graph edges maintain structural provenance across assets, liabilities, facilities, and liquidity corridors so downstream analytics remain inspectable.',
        honestyNote: 'Inspect individual connected nodes right inside the 3D scene.',
        keyLinks: [
          { nodeId: 'strata-assets', label: 'Assets' },
          { nodeId: 'strata-liabilities', label: 'Liabilities' },
          { nodeId: 'strata-liquidity', label: 'Liquidity' },
        ],
      },
      {
        id: 'strata-04',
        index: '04',
        label: 'Behaviour & Dependencies',
        shortLabel: 'Behaviour',
        title: 'How changes in one part ripple into another',
        focusNodeId: 'strata-behaviour',
        pathNodeIds: ['strata-customers', 'strata-behaviour', 'strata-liquidity', 'strata-credit', 'strata-risk'],
        status: 'active',
        summary:
          'Individual and cohort decisions rarely happen in isolation. Timing slips in deposits, rising credit utilisation, and correlated borrower stress compound across linked layers.',
        businessNote:
          'Surfaces early behavioural tension beneath calm quarterly averages — supporting proactive treasury and credit discussions.',
        technologyNote:
          'Agent-based behavioural modelling represents cohort responses under policy, pricing, and macro changes inside the unified graph.',
        interactiveDemo: 'dim-understand',
        honestyNote: 'Agent-based dynamic modelling is in active development; ripple diagrams are conceptual illustrations.',
        keyLinks: [
          { nodeId: 'strata-credit', label: 'Credit' },
          { nodeId: 'strata-service-capacity', label: 'Service Capacity' },
        ],
      },
      {
        id: 'strata-05',
        index: '05',
        label: 'Scenario Exploration',
        shortLabel: 'Scenarios',
        title: 'Rehearse shocks and policy shifts against baselines',
        focusNodeId: 'strata-scenarios',
        pathNodeIds: ['strata-behaviour', 'strata-scenarios', 'strata-liquidity', 'strata-credit'],
        status: 'active',
        summary:
          'Compare Deposit Timing Shift, Rate Compression, and Credit Stress Wave against baseline institutional state before committing live policy changes.',
        businessNote:
          'Helps ALCO, treasury, and risk teams examine second-order trade-offs between margin, churn, liquidity buffers, and credit exposure safely.',
        technologyNote:
          'Evaluates counterfactual interventions and external churn, fraud, or credit decision models against consistent ontology-governed state.',
        interactiveDemo: 'strata-layers',
        honestyNote: 'Scenario Lab is in active development. Delta figures shown in the layer visual are illustrative concept scenarios, not predictive guarantees.',
        keyLinks: [
          { nodeId: 'strata-liquidity', label: 'Liquidity' },
          { nodeId: 'concept-simulation', label: 'Simulation & Scenarios' },
        ],
      },
      {
        id: 'strata-06',
        index: '06',
        label: 'Institutional Understanding',
        shortLabel: 'Decisions',
        title: 'Clearer reasoning for risk, treasury, and leadership',
        focusNodeId: 'strata-risk',
        pathNodeIds: ['strata-scenarios', 'strata-risk', 'dim-decide', 'contact'],
        status: 'module',
        summary:
          'Connected structure plus scenario comparison turns fragmented reporting into traceable committee briefings grounded in explicit assumptions.',
        businessNote:
          'Supports informed human governance and strategic review — without claiming automated decisions or guaranteed institutional outcomes.',
        technologyNote:
          'Links plain-language summaries directly back to model lineage, layer deltas, and Blueprint Ontology rule provenance.',
        interactiveDemo: 'strata-video',
        honestyNote: 'Committee reasoning briefings are a concept direction; product walkthrough film shows the actual Strata foundation.',
        keyLinks: [
          { nodeId: 'dim-decide', label: '05 Decide' },
          { nodeId: 'article-correlated-stress-beyond-reporting', label: 'Read Strata Essay' },
          { nodeId: 'contact', label: 'Discuss Strata' },
        ],
      },
    ],
  },

  iris: {
    id: 'iris',
    title: 'FIORA Iris — Physical & Operational Journey',
    subtitle: 'Turning live camera observations into structured operational understanding.',
    accentHex: '#0DD3BC',
    hubNodeId: 'iris',
    problemStatement: iris.businessPerspective.problemAddressed,
    chain: [
      { nodeId: 'iris-cameras', label: 'Cameras' },
      { nodeId: 'iris-detection', label: 'Detection' },
      { nodeId: 'iris-tracking', label: 'Tracking' },
      { nodeId: 'iris-zones', label: 'Zones' },
      { nodeId: 'iris-occupancy', label: 'Occupancy' },
      { nodeId: 'iris-patterns', label: 'Patterns' },
    ],
    stages: [
      {
        id: 'iris-01',
        index: '01',
        label: 'Observe the Environment',
        shortLabel: 'Observe',
        title: 'A picture alone does not tell operations what is happening',
        focusNodeId: 'iris-cameras',
        pathNodeIds: ['iris-environments', 'iris-cameras', 'iris-detection'],
        status: 'live',
        summary:
          'Retail floors, bank branches, transport hubs, and facilities already run cameras — yet passive feeds leave teams blind to queues, occupancy, and flow until friction escalates.',
        businessNote:
          'Unlocks operational insight from existing USB, IP, Local NVR, RTSP, and CVBS cameras without replacing hardware or building video archives.',
        technologyNote:
          'Streams move through acquisition, ingestion, analysis, and presentation in real time while raw frames are discarded immediately.',
        interactiveDemo: 'iris-video',
        honestyNote: 'Live multi-protocol camera connectivity and walkthrough film from supplied product demonstration.',
        keyLinks: [
          { nodeId: 'iris-environments', label: 'Physical Environments' },
          { nodeId: 'dim-observe', label: '01 Observe' },
        ],
      },
      {
        id: 'iris-02',
        index: '02',
        label: 'Detect & Identify',
        shortLabel: 'Detect',
        title: 'Extract anonymous entities directly from live streams',
        focusNodeId: 'iris-detection',
        pathNodeIds: ['iris-cameras', 'iris-detection', 'iris-objects'],
        status: 'live',
        summary:
          'As frames pass through memory, Iris detects relevant objects and arrivals continuously — retaining structured counts while dropping the raw video picture.',
        businessNote:
          'Eliminates manual camera-wall watching and keeps privacy structural: the picture goes, the structured count stays.',
        technologyNote:
          'Real-time object detection pipeline emits structured event records without storing personal footage on disk.',
        interactiveDemo: 'iris-split',
        honestyNote: 'Detection pipeline is live; split-screen right overlay is a clearly labelled concept illustration over real Iris footage.',
        keyLinks: [
          { nodeId: 'iris-objects', label: 'Objects' },
          { nodeId: 'article-pixels-to-structure-privacy-first', label: 'Read Privacy Essay' },
        ],
      },
      {
        id: 'iris-03',
        index: '03',
        label: 'Track & Represent',
        shortLabel: 'Track',
        title: 'Turn detections into continuous movement and spatial paths',
        focusNodeId: 'iris-tracking',
        pathNodeIds: ['iris-objects', 'iris-tracking', 'iris-zones'],
        status: 'live',
        summary:
          'Single-frame counts miss dwell duration and direction. Multi-object tracking links observations across time and maps them to virtual doorway lines and zone polygons.',
        businessNote:
          'Reveals how long visitors actually wait, which entrances carry load, and how queues sequence through each site.',
        technologyNote:
          'Continuous anonymous track IDs cross configured line boundaries and zone geometry in real time with zero footage saved.',
        interactiveDemo: 'iris-split',
        honestyNote: 'Multi-object tracking is live; live wall views organise feeds per site and team.',
        keyLinks: [
          { nodeId: 'iris-zones', label: 'Spatial Zones' },
          { nodeId: 'dim-represent', label: '02 Represent' },
        ],
      },
      {
        id: 'iris-04',
        index: '04',
        label: 'Space & Activity',
        shortLabel: 'Space',
        title: 'Spatial context changes the meaning of every count',
        focusNodeId: 'iris-zones',
        pathNodeIds: ['iris-tracking', 'iris-zones', 'iris-occupancy', 'iris-capacity', 'iris-movement'],
        status: 'active',
        summary:
          'Define waiting zones, entry corridors, and capacity limits to translate tracks into live occupancy, dwell duration, directional flow vectors, and congestion awareness.',
        businessNote:
          'Pinpoints where bottlenecks form inside a layout rather than reporting a single building-wide headcount.',
        technologyNote:
          'Zone heatmaps, dwell timers, directional flow arrows, and capacity thresholds aggregate continuously across multiple feeds.',
        interactiveDemo: 'dim-understand',
        honestyNote: 'Live entries, queues, dwell & occupancy are live; heatmaps and flow vectors are in active development.',
        keyLinks: [
          { nodeId: 'iris-occupancy', label: 'Occupancy' },
          { nodeId: 'iris-capacity', label: 'Capacity' },
          { nodeId: 'strata-service-capacity', label: 'Conceptual Bridge: Service Capacity' },
        ],
      },
      {
        id: 'iris-05',
        index: '05',
        label: 'Operational Patterns',
        shortLabel: 'Patterns',
        title: 'Compare hourly, daily, and multi-site conditions',
        focusNodeId: 'iris-patterns',
        pathNodeIds: ['iris-occupancy', 'iris-movement', 'iris-patterns', 'iris-events'],
        status: 'active',
        summary:
          'Structured events build uniform hourly and daily trends so multi-location operators can compare branches, lobbies, and terminals on equal terms.',
        businessNote:
          'Supports informed staffing rotation, entrance balancing, and layout planning across every site you operate.',
        technologyNote:
          'Aggregates time-series occupancy, dwell, and queue alerts while keeping cross-site demand forecasting clearly scoped as directional.',
        interactiveDemo: 'dim-explore',
        honestyNote: 'Hourly/daily trends are live; cross-site demand forecasting & configurable recognition are concept modules.',
        keyLinks: [
          { nodeId: 'iris-movement', label: 'Movement & Flow' },
          { nodeId: 'iris-events', label: 'Events & Alerts' },
        ],
      },
      {
        id: 'iris-06',
        index: '06',
        label: 'Operational Understanding',
        shortLabel: 'Decisions',
        title: 'Timely awareness without video storage liability',
        focusNodeId: 'iris-events',
        pathNodeIds: ['iris-capacity', 'iris-events', 'dim-decide', 'contact'],
        status: 'active',
        summary:
          'Threshold alerts and saved live-wall views notify teams when queues, dwell times, or occupancy cross site limits — keeping people informed in real time.',
        businessNote:
          'Shifts operations from reactive footage review to proactive awareness, supporting human judgment rather than automated enforcement.',
        technologyNote:
          'Zero-footage privacy architecture ensures only structured counts, alerts, and trend metrics leave the live processing pipeline.',
        interactiveDemo: 'dim-decide',
        honestyNote: 'Zero-footage pipeline & live wall are live; threshold alerting is in active development.',
        keyLinks: [
          { nodeId: 'dim-decide', label: '05 Decide' },
          { nodeId: 'contact', label: 'Discuss Iris' },
        ],
      },
    ],
  },
};

export function getJourneyForNode(nodeId: string, region: string): JourneyId {
  if (region === 'strata' || nodeId.startsWith('strata')) return 'strata';
  if (region === 'iris' || nodeId.startsWith('iris')) return 'iris';
  return 'fiora';
}

export function getPerspectiveSummary(
  stage: JourneyStage,
  perspective: ProductPerspective
): string {
  return perspective === 'technology' ? stage.technologyNote : stage.businessNote;
}
