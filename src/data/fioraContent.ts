/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  AnalyticalDimension,
  AskSystemNode,
  EnvironmentOption,
  GuidedTourStep,
  InquiryTrack,
  InsightArticle,
  Product,
  ProductCardDive,
} from '../types/index.ts';

export const BRAND_ASSETS = {
  wordmarkWhite: '/assets/aistudio/fiora_terminal_wordmark_0b055395.png',
  gridMark: '/assets/aistudio/fiora_grid_mark_2ad3a548.png',
  gridLogoFull: '/assets/aistudio/fiora_grid_logo_full_b8ac66b1.png',
  ringMark: '/assets/aistudio/favicon-512_151bd200.png',
  ringAppTile: '/assets/aistudio/apple-touch-icon_19c3208e.png',
  strataMark: '/assets/aistudio/fiora_F_mark_878f0236.png',
  irisTile: '/assets/aistudio/app-tile-512_2761330f.png',
  irisReticle: '/assets/aistudio/favicon-48_973896a1.png',
  irisBanner: '/assets/aistudio/og-banner_8eac2458.png',
};

export const FIORA_IDENTITY = {
  name: 'FIORA',
  category: 'Analytics Company',
  primaryTagline: 'Analytics, reimagined.',
  supportingIdea: 'Understanding complex systems beyond the numbers.',
  beyondDashboards:
    'Numbers tell you what was recorded. Systems explain what is happening, why, and what could happen next.',
  beyondDashboardsNote:
    'FIORA builds on analytics and extends it — connecting observations, entities, relationships, and behaviour.',
  corporateDefinition:
    'FIORA is an analytics company developing new ways to represent, understand and explore complex real-world systems. Combining data intelligence, computational modelling, artificial intelligence and simulation, FIORA moves beyond reporting toward dynamic understanding.',
};

export const ASK_SYSTEM_NODES: AskSystemNode[] = [
  {
    id: 'branch_flow',
    label: 'Branch Activity',
    shortKpi: 'KPI · Footfall',
    domain: 'iris',
    x: -0.68,
    y: 0.28,
    z: 0.22,
    cluster: 0,
    whatIsHappening: 'Entry rate is rising across primary doorways while waiting-zone dwell is extending.',
    why: 'Arrivals are clustering into a narrower window faster than active service desks turn over.',
    whatIfBase: 'If arrivals stay steady, queue length plateaus inside comfortable zone capacity.',
    whatIfPerturbed: 'Under higher peak load, dwell time spills past service capacity and triggers spillover alerts.',
    connectedTo: ['waiting_zones', 'service_capacity', 'customer_behaviour'],
  },
  {
    id: 'waiting_zones',
    label: 'Waiting Zones',
    shortKpi: 'KPI · Dwell',
    domain: 'iris',
    x: -0.44,
    y: -0.26,
    z: -0.18,
    cluster: 0,
    whatIsHappening: 'Occupancy concentrates around one central zone while adjacent capacity sits under-used.',
    why: 'Visitors follow familiar entry sightlines rather than real-time spatial load.',
    whatIfBase: 'Current floor distribution absorbs normal afternoon variance without congestion.',
    whatIfPerturbed: 'Increased inflow pushes primary zone occupancy above threshold before signage adjusts.',
    connectedTo: ['branch_flow', 'service_capacity'],
  },
  {
    id: 'service_capacity',
    label: 'Service Capacity',
    shortKpi: 'KPI · Queue',
    domain: 'shared',
    x: -0.05,
    y: 0.08,
    z: 0.34,
    cluster: 1,
    whatIsHappening: 'Front-line throughput tracks operational targets under baseline arrival rhythm.',
    why: 'Staffing schedules reflect historical averages rather than live inflow dynamics.',
    whatIfBase: 'Baseline schedules keep wait times bounded across typical weekday peaks.',
    whatIfPerturbed: 'A sudden demand wave compounds wait duration and shifts customer completion rates.',
    connectedTo: ['branch_flow', 'waiting_zones', 'customer_behaviour', 'accounts_liquidity'],
  },
  {
    id: 'customer_behaviour',
    label: 'Customer Behaviour',
    shortKpi: 'KPI · Churn',
    domain: 'shared',
    x: 0.06,
    y: -0.42,
    z: -0.12,
    cluster: 1,
    whatIsHappening: 'Cohort deposit and borrowing patterns remain correlated across linked segments.',
    why: 'Income timing, pricing changes, and service friction shape individual decisions simultaneously.',
    whatIfBase: 'With stable conditions, attrition and repayment follow historical seasonal ranges.',
    whatIfPerturbed: 'Higher stress shifts repayment timing and pulls short-term balances downward first.',
    connectedTo: ['branch_flow', 'service_capacity', 'accounts_liquidity', 'balance_sheet'],
  },
  {
    id: 'accounts_liquidity',
    label: 'Accounts & Liquidity',
    shortKpi: 'KPI · Cash Flow',
    domain: 'strata',
    x: 0.44,
    y: 0.32,
    z: -0.24,
    cluster: 2,
    whatIsHappening: 'Assets, deposits, and funding corridors move together inside expected liquidity bands.',
    why: 'Product rules and customer timing connect retail accounts directly to treasury exposure.',
    whatIfBase: 'Buffer reserves stay comfortable under ordinary inflow and outflow variability.',
    whatIfPerturbed: 'Delayed inflows tighten short-horizon liquidity faster than lagging monthly ratios reflect.',
    connectedTo: ['service_capacity', 'customer_behaviour', 'balance_sheet', 'risk_governance'],
  },
  {
    id: 'balance_sheet',
    label: 'Balance Sheet',
    shortKpi: 'KPI · Ratio',
    domain: 'strata',
    x: 0.68,
    y: -0.12,
    z: 0.16,
    cluster: 2,
    whatIsHappening: 'Institutional capital position reflects the net state of all connected portfolios.',
    why: 'Aggregate totals lag upstream shifts in borrower behaviour and product mix.',
    whatIfBase: 'Capital headroom remains stable along the baseline projection path.',
    whatIfPerturbed: 'Correlated shifts across deposits and credit tighten headroom well before quarter-end.',
    connectedTo: ['customer_behaviour', 'accounts_liquidity', 'risk_governance'],
  },
  {
    id: 'risk_governance',
    label: 'Risk & Decisions',
    shortKpi: 'KPI · Exposure',
    domain: 'strata',
    x: 0.34,
    y: -0.02,
    z: 0.48,
    cluster: 2,
    whatIsHappening: 'Risk indicators track individual limits across credit, liquidity, and operations.',
    why: 'Cross-portfolio feedback loops only surface once policies are tested as one coupled system.',
    whatIfBase: 'Routine monitoring captures threshold breaches inside current tolerance windows.',
    whatIfPerturbed: 'Testing policy adjustments early exposes secondary effects before live rollout.',
    connectedTo: ['accounts_liquidity', 'balance_sheet'],
  },
];

export const ANALYTICAL_DIMENSIONS: AnalyticalDimension[] = [
  {
    id: 'observe',
    index: '01',
    title: 'Observe',
    status: 'live',
    summary: 'Acquire signals from institutional records, transaction streams, and live camera environments.',
    strataNote: 'Ingests ledgers, accounts, product rules, and historical transaction feeds into validated state.',
    irisNote: 'Connects directly to existing USB, IP, NVR, RTSP, and CVBS cameras with zero new hardware.',
  },
  {
    id: 'represent',
    index: '02',
    title: 'Represent',
    status: 'live',
    summary: 'Organise raw inputs into structured entities, spatial zones, and living relationships.',
    strataNote: 'Maps customers, accounts, products, and exposures through a unified blueprint ontology.',
    irisNote: 'Converts video frames into doorway lines, waiting zones, and spatial occupancy geometry.',
  },
  {
    id: 'understand',
    index: '03',
    title: 'Understand',
    status: 'live',
    summary: 'Surface patterns, queues, dependencies, and why systemic states shift beneath headline averages.',
    strataNote: 'Traces causal ripples from customer behaviour through product pricing to liquidity and credit risk.',
    irisNote: 'Delivers continuous entry counts, queue length, dwell duration, and hourly/daily operational trends.',
  },
  {
    id: 'explore',
    index: '04',
    title: 'Explore',
    status: 'active',
    summary: 'Adjust levers and run counterfactual scenarios safely before acting in the real world.',
    strataNote: 'Scenario Lab compares policy adjustments, rate shifts, and stress waves against institutional baselines.',
    irisNote: 'Compares zones, layouts, and staffing schedules side by side across multiple sites.',
  },
  {
    id: 'decide',
    index: '05',
    title: 'Decide',
    status: 'module',
    summary: 'Turn systemic insight into clear, traceable, evidence-backed operational decisions.',
    strataNote: 'Pairs plain-language committee briefings with full model lineage and rule provenance.',
    irisNote: 'Triggers threshold alerts and maintains live-wall operational views without storing raw video footage.',
  },
];

export const ENVIRONMENT_OPTIONS: EnvironmentOption[] = [
  {
    id: 'bank',
    label: 'Bank or financial institution',
    recommendedProduct: 'strata',
    addresses: 'Connected representation of customers, accounts, balance sheets, liquidity, and risk.',
    outcome: 'Explore how policy or behavioural changes ripple across the institution before quarter-end.',
  },
  {
    id: 'retail_branch',
    label: 'Retail or branch',
    recommendedProduct: 'iris',
    addresses: 'Live entry counts, waiting-zone occupancy, queue dwell duration, and peak traffic trends.',
    outcome: 'Understand branch and store demand in real time from existing cameras — no video stored.',
  },
  {
    id: 'facility_transport',
    label: 'Facility or transport',
    recommendedProduct: 'iris',
    addresses: 'Site-wide flow, capacity monitoring, bottleneck alerts, and cross-location comparison.',
    outcome: 'Turn camera networks into structured operational awareness across entrances and corridors.',
  },
  {
    id: 'operations',
    label: 'Operations',
    recommendedProduct: 'not_sure',
    addresses: 'Both institutional dynamics and physical environment performance depending on your bottleneck.',
    outcome: 'Identify whether Strata, Iris, or a scoped discovery walkthrough fits your environment best.',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'strata',
    name: 'Strata',
    fullName: 'FIORA Strata',
    categoryLabel: 'Institutional Analytics',
    doorwayLine: 'Institutional analytics: understand an institution as a connected, dynamic system.',
    headline: 'See a bank as a living system, not a set of reports.',
    domain: 'Banks · Treasury · Risk · Strategy · Finance',
    originNote: 'Built on the BankTwin institutional modelling foundation.',
    summary:
      'Strata applies FIORA’s analytical philosophy to financial institutions — representing customers, products, accounts, balance sheets, and risk as linked layers that can be questioned, compared, and stress-tested.',
    centralProposition:
      'Spreadsheets show what happened. Dashboards show what is happening. Strata explores what happens next.',
    contrastTraditional:
      'Siloed reports, static balance-sheet snapshots, and lagging ratios updated after the fact.',
    contrastFiora:
      'Connected institutional layers showing how customer behaviour and policy shifts propagate across liquidity and risk.',
    audiences: ['Banks & financial institutions', 'Treasury & ALM', 'Risk & governance', 'Strategy & finance'],
    whatsRealToday: [
      {
        capability: 'Blueprint ontology & data ingestion pipeline',
        status: 'live',
        note: 'Structures institutional entities, accounts, products, pricing schedules, and accounting rules.',
      },
      {
        capability: 'Connected institutional graph representation',
        status: 'live',
        note: 'Links customers, balances, facilities, collateral, and counterparty exposures in one coherent model.',
      },
      {
        capability: 'Agent-based digital twin & Scenario Lab',
        status: 'active',
        note: 'Runs counterfactual deposit, rate, and credit stress scenarios side by side against baselines.',
      },
      {
        capability: 'Decision-model comparison & stress testing',
        status: 'active',
        note: 'Evaluates churn, credit, and underwriting models inside the full institutional representation.',
      },
      {
        capability: 'Explainable committee reasoning layer',
        status: 'module',
        note: 'Translates multi-layer propagation paths into plain-language findings anchored to model lineage.',
      },
    ],
    businessPerspective: {
      problemAddressed:
        'Institutions have abundant reporting, yet risk, treasury, and leadership teams struggle to see how a shift in customer behaviour, pricing, or macro conditions ripples across products, liquidity, and credit exposure.',
      questionsAnswered: [
        'What happens to liquidity if deposit timing shifts across a core customer segment?',
        'How does a fee or underwriting adjustment affect behaviour, revenue, and risk together?',
        'Which portfolios transmit early stress before quarterly indicators turn red?',
      ],
      whatOrganisationsGain: [
        'A connected view of customers, products, accounts, balance sheets, and exposures.',
        'Earlier awareness of structural shifts beneath headline averages.',
        'Safer rehearsal of policy and scenario alternatives without risking live operations.',
      ],
      relevantEnvironments: [
        'Commercial and retail banking institutions',
        'Treasury, liquidity, and asset-liability committees',
        'Enterprise risk, underwriting, and executive strategy teams',
      ],
      operationalValue:
        'Extends existing reporting so leaders can examine systemic cause, effect, and trade-offs clearly.',
      ctaLabel: 'Discuss institutional applications',
    },
    technologyPerspective: {
      dataInputs: [
        'Core banking ledgers, account positions, and product catalogues',
        'Historical and streaming transaction records',
        'Underwriting rules, pricing schedules, and institutional risk policies',
      ],
      modellingApproaches: [
        'Blueprint ontology defining entities, accounts, products, and accounting events',
        'Institutional graph representation linking counterparties, balances, and risk',
        'Agent-based behavioural modelling and counterfactual scenario simulation',
      ],
      processingSummary:
        'Institutional records map into a structured ontology and entity graph, establishing consistent state before baseline comparison, cross-layer shock propagation, and external decision-model evaluation.',
      currentVsDirectionNote:
        'Every layer from raw ingestion through ontology mapping, graph assembly, Scenario Lab comparison, and decision-model evaluation operates inside one unified architecture.',
      elements: [
        {
          label: 'Blueprint Ontology',
          detail: 'Defines institutional entities, accounts, products, pricing rules, and accounting events.',
          status: 'live',
        },
        {
          label: 'Connect & Ingest',
          detail: 'Harmonises databases, files, APIs, and transaction streams into validated institutional state.',
          status: 'live',
        },
        {
          label: 'Institutional Graph Representation',
          detail: 'Connects customers, balances, facilities, and exposures into one coherent queryable model.',
          status: 'live',
        },
        {
          label: 'Scenario Lab & Agent Simulation',
          detail: 'Compares counterfactual shocks, rate changes, and policy adjustments against statistical baselines.',
          status: 'active',
        },
        {
          label: 'Comparison & Decision-Model Testing',
          detail: 'Evaluates churn, fraud, and credit models inside the institutional representation before rollout.',
          status: 'active',
        },
        {
          label: 'Explainable Governance Briefings',
          detail: 'Links plain-language summaries directly to layer deltas, assumptions, and rule provenance.',
          status: 'module',
        },
      ],
    },
    complementaryPossibility:
      'Strata models institutional and financial dynamics; Iris models physical spaces. Together, they demonstrate how FIORA applies one unified systems philosophy across both digital ledgers and physical environments.',
    videoSrc: '/assets/aistudio/strata-web-720p.mp4',
    videoFallbackSrc: '/assets/aistudio/introducing-fiora-v4_46e9f303.mp4',
    posterSrc: '/assets/aistudio/strata-poster.jpg',
    transcriptSummary: [
      '00:00 — Financial institutions are rich in data yet constrained by fragmented reporting.',
      '00:20 — Introduces Strata (built on the BankTwin foundation): institutional analytics beyond static dashboards.',
      '00:48 — Walks through the pipeline: Blueprint Ontology, Connect & Ingest, and assembling the connected institutional graph.',
      '01:41 — Demonstrates Scenario Lab, analytical reasoning, and tracing how delayed inflows propagate into credit risk and liquidity.',
      '02:19 — Shows risk, compliance, and operations reasoning together and evaluating custom models inside the representation.',
    ],
    logoSrc: '/assets/aistudio/fiora_F_mark_878f0236.png',
    accentHex: '#E59A38',
    accentTextOnFill: '#1A1004',
    chapters: [
      { time: 0, title: 'Complexity as Risk', description: 'Rich data constrained by fragmented visibility' },
      { time: 20, title: 'Introducing Strata', description: 'Institutional analytics beyond static reporting' },
      { time: 27, title: 'The Connected Institution', description: 'Customers, products, accounts, and transactions linked' },
      { time: 48, title: 'Inside the Pipeline', description: 'Organising records into a living representation' },
      { time: 61, title: 'Blueprint Ontology', description: 'Defining entities, rules, and relationships' },
      { time: 81, title: 'Connect & Ingest', description: 'Historical records and live transaction streams' },
      { time: 94, title: 'Twin Genesis', description: 'Assembling a coherent institutional model' },
      { time: 101, title: 'Scenario Lab', description: 'Exploring interventions safely against baselines' },
      { time: 110, title: 'Analytical Reasoning', description: 'Plain-language answers grounded in evidence' },
      { time: 117, title: 'State Propagation', description: 'Tracing delayed inflows across risk and liquidity' },
      { time: 139, title: 'Domain Perspectives', description: 'Risk, compliance, and operations on shared structure' },
      { time: 152, title: 'Model Integration', description: 'Evaluating churn, fraud, and credit models' },
    ],
  },
  {
    id: 'iris',
    name: 'Iris',
    fullName: 'FIORA Iris',
    categoryLabel: 'Physical & Operational Analytics',
    doorwayLine: 'Physical and operational analytics: understand what is actually happening in a space.',
    headline: 'Turn what cameras see into what operations understand.',
    domain: 'Retail · Facilities · Transport · Security · Operations',
    originNote: 'Real-time video analytics — no video stored.',
    summary:
      'Iris transforms live video feeds from existing cameras into structured operational intelligence: detection, tracking, zones, dwell times, flow, occupancy, heatmaps, and alerts — keeping privacy at the centre.',
    centralProposition:
      'The picture goes. The number stays. The insight stays. The footage does not.',
    contrastTraditional:
      'Passive camera feeds monitored manually or reviewed only after incidents occur.',
    contrastFiora:
      'Real-time structured counts, queues, zones, dwell duration, flow trends, and alerts with zero footage saved.',
    audiences: ['Retail & branch networks', 'Facility operators', 'Transport & venues', 'Security & operations'],
    whatsRealToday: [
      {
        capability: 'Connect existing cameras (USB, IP, NVR, RTSP, CVBS)',
        status: 'live',
        note: 'Connects directly to existing site infrastructure with no proprietary camera replacement.',
      },
      {
        capability: 'Live wall & saved operational views',
        status: 'live',
        note: 'Multi-feed browser workspace organised around each site or shift workflow.',
      },
      {
        capability: 'Entries, queues, occupancy, dwell & trends',
        status: 'live',
        note: 'Continuous hourly and daily metrics comparing performance across locations.',
      },
      {
        capability: 'Zero-footage privacy pipeline',
        status: 'live',
        note: 'Only structured numbers and events are retained; raw video frames are immediately discarded.',
      },
      {
        capability: 'Zone heatmaps, flow vectors & threshold alerts',
        status: 'active',
        note: 'Instant congestion notices, directional movement paths, and spatial dwell concentration.',
      },
      {
        capability: 'Cross-site demand forecasting & recognition',
        status: 'module',
        note: 'Combines historical arrival curves across locations with configurable event recognition.',
      },
    ],
    businessPerspective: {
      problemAddressed:
        'Organisations already operate cameras across retail floors, branches, transit hubs, and facilities — yet raw video leaves operators blind to live occupancy, queue build-up, dwell friction, and multi-site patterns.',
      questionsAnswered: [
        'How many people entered, waited, and moved through each site this hour?',
        'Where are queues and congestion forming before wait times escalate?',
        'How do sites compare side by side without storing personal video footage?',
      ],
      whatOrganisationsGain: [
        'Live visibility into occupancy, queues, dwell time, and directional flow across sites.',
        'Hourly and daily trends supporting staffing, layout, and capacity decisions.',
        'Privacy-by-design operation because structured analytics remain while footage is discarded.',
      ],
      relevantEnvironments: [
        'Retail floors, service centres, and bank branches',
        'Facilities, offices, and corporate campuses',
        'Transport hubs, terminals, event gates, and hospitality lobbies',
      ],
      operationalValue:
        'Unlocks operational understanding from cameras you already own — without video storage liability.',
      ctaLabel: 'Discuss operational applications',
    },
    technologyPerspective: {
      dataInputs: [
        'Existing USB, IP, Local NVR, RTSP, and CVBS camera streams',
        'Configured virtual doorway crossing lines and zone polygons',
        'Site capacity thresholds, operating schedules, and alert rules',
      ],
      modellingApproaches: [
        'Real-time object detection and multi-object tracking across frames',
        'Zone occupancy, dwell duration, directional flow, and heatmap aggregation',
        'Event analytics, threshold alerting, and configurable recognition features',
      ],
      processingSummary:
        'Streams move through acquisition, ingestion, analysis, and presentation in real time: structured events and metrics populate the live wall and trend views while raw frames are discarded immediately.',
      currentVsDirectionNote:
        'Built for continuous multi-site operation over standard camera protocols, keeping edge processing fast and privacy guarantees structural rather than policy-only.',
      elements: [
        {
          label: 'Connect Any Camera',
          detail: 'Acquires USB, IP, Local NVR, RTSP, and CVBS streams directly from existing sites.',
          status: 'live',
        },
        {
          label: 'Real-Time Detection & Tracking Pipeline',
          detail: 'Acquisition, ingestion, analysis, and presentation running continuously across feeds.',
          status: 'live',
        },
        {
          label: 'One Live Wall & Saved Views',
          detail: 'Multi-feed browser workspace tailored to each operations team and shift.',
          status: 'live',
        },
        {
          label: 'Zones, Dwell, Flow & Alerts',
          detail: 'Doorway crossing counts, queue build-up, occupancy, dwell timers, and directional trends.',
          status: 'active',
        },
        {
          label: 'Zero-Footage Privacy Architecture',
          detail: 'Only structured numbers stay; raw video frames are never retained on disk.',
          status: 'live',
        },
        {
          label: 'Cross-Site Forecasting & Recognition',
          detail: 'Multi-location comparison, heatmap aggregation, pattern alerts, and configurable recognition.',
          status: 'module',
        },
      ],
    },
    complementaryPossibility:
      'Iris transforms physical environments into structured signals; Strata models institutional systems. Both express FIORA’s single discipline: turning raw observations into navigable understanding.',
    videoSrc: '/assets/aistudio/iris-web-720p.mp4',
    videoFallbackSrc: '/assets/aistudio/Fiora_Iris_Connect_any_camera_with_captions_ebcdb20f.mp4',
    posterSrc: '/assets/aistudio/iris-poster.jpg',
    transcriptSummary: [
      '00:00 — Public and private spaces already have monitoring, yet a picture alone does not tell you what is happening.',
      '00:07 — Introduces FIORA Iris: real-time video analytics for every site you run.',
      '00:11 — Connects USB, IP, Local NVR, RTSP, and CVBS cameras through acquisition, ingestion, analysis, and presentation.',
      '00:25 — Compares entries, queues, and occupancy across sites on one live wall with saved team views.',
      '00:37 — Tracks live counts, hourly and daily trends, and keeps privacy central with zero video stored.',
    ],
    logoSrc: '/assets/aistudio/app-tile-512_2761330f.png',
    accentHex: '#0DD3BC',
    accentTextOnFill: '#06181A',
    chapters: [
      { time: 0, title: 'A Picture Is Only the Beginning', description: 'Why passive monitoring lacks context' },
      { time: 7, title: 'Meet FIORA Iris', description: 'Real-time video analytics for every site' },
      { time: 11, title: 'Connect Any Camera', description: 'USB, IP, Local NVR, RTSP, and CVBS streams' },
      { time: 18, title: 'Real-Time Pipeline', description: 'Acquisition, ingestion, analysis, and presentation' },
      { time: 25, title: 'One Scenario, Every Site', description: 'Compare entries, queues, and occupancy side by side' },
      { time: 31, title: 'One Live Wall, Saved Views', description: 'Real-time multi-feed workspace for teams' },
      { time: 37, title: 'Entries, Queues & Trends', description: 'Live counts with hourly and daily trends' },
      { time: 44, title: 'No Video Stored', description: 'Only numbers remain; privacy stays central' },
      { time: 49, title: 'Understand Any Space', description: 'Connect any camera, understand any space' },
    ],
  },
];

export const INSIGHT_ARTICLES: InsightArticle[] = [
  {
    id: 'why-dashboards-describe-the-past',
    title: 'Why dashboards describe the past',
    category: 'Systems',
    readTime: '4 min read',
    relatedProduct: 'both',
    summary:
      'Reports count what already settled. Understanding a complex system requires seeing how entities, rules, and timing interact right now.',
    keyTakeaways: [
      'Averages conceal timing mismatches and correlated behaviour across segments.',
      'Disconnected tables cannot trace how an upstream shift ripples downstream.',
      'Connecting structure and behaviour turns lagging metrics into live system clarity.',
    ],
    sections: [
      {
        heading: 'The limit of backwards-looking snapshots',
        body: 'Most organisations already record transactions, counts, and daily summaries accurately. What conventional reporting misses is the structural wiring between those numbers — how one change in customer timing or floor traffic alters capacity across the whole system.',
      },
      {
        heading: 'From static rows to connected state',
        body: 'Dashboards remain essential records of outcome. FIORA builds directly on top of them by representing entities, contracts, physical zones, and feedback loops in a single navigable model teams can inspect together.',
      },
      {
        heading: 'Questioning what happens next',
        body: 'Once components are connected by explicit rules, decision-makers do not have to wait for month-end close or spillover queues to see pressure building.',
      },
    ],
  },
  {
    id: 'from-reports-to-systems',
    title: 'From reports to systems',
    category: 'Strata',
    readTime: '5 min read',
    relatedProduct: 'strata',
    summary:
      'How connecting customers, products, accounts, and balance sheets into one living twin exposes liquidity and risk pathways early.',
    keyTakeaways: [
      'An explicit ontology aligns finance, treasury, and risk on one shared state.',
      'Behavioural shifts travel from individual accounts to institutional liquidity buffers.',
      'Counterfactual rehearsal compares policy choices before changes hit live operations.',
    ],
    sections: [
      {
        heading: 'Why isolated silos miss transmission paths',
        body: 'Credit, deposit pricing, treasury funding, and operational throughput live in separate tools, even though every customer cohort touches all of them simultaneously.',
      },
      {
        heading: 'Representing the institution cleanly',
        body: 'FIORA Strata models customers, product contracts, accounts, assets, liabilities, and governance limits inside one connected digital twin anchored in auditable accounting rules.',
      },
      {
        heading: 'Rehearsing scenarios safely',
        body: 'Teams adjust behavioural assumptions, rate paths, or underwriting settings inside Scenario Lab and compare resulting balance-sheet trajectories side by side against baseline expectations.',
      },
    ],
  },
  {
    id: 'seeing-spaces-not-storing-footage',
    title: 'Seeing spaces, not storing footage',
    category: 'Iris',
    readTime: '4 min read',
    relatedProduct: 'iris',
    summary:
      'Physical spaces generate rich operational patterns from existing cameras — without collecting or archiving personal video footage.',
    keyTakeaways: [
      'Operations need live occupancy, queue dwell curves, and threshold alerts — not video archives.',
      'Raw frames are discarded immediately after extracting structured counts and zone vectors.',
      'Existing USB, IP, NVR, RTSP, and CVBS streams work across branches and sites.',
    ],
    sections: [
      {
        heading: 'Keep the number, drop the frame',
        body: 'FIORA Iris processes video streams through detection, anonymous object tracking, doorway crossing lines, and spatial zone rules in memory. Structured operational signals move forward while video frames never accumulate.',
      },
      {
        heading: 'Comparing every location fairly',
        body: 'By expressing lobbies, retail floors, branches, and concourses in uniform occupancy and dwell metrics, operations teams identify bottlenecks and balance staffing across sites.',
      },
      {
        heading: 'Timely response without manual monitoring',
        body: 'Automated threshold events alert teams when waiting times or crowd pressure climb, shifting operations from after-the-fact review to real-time stewardship.',
      },
    ],
  },
];

export const STRATA_CARD_DIVES: Record<string, ProductCardDive> = {
  'strata-customers': {
    pillarId: 'strata-customers',
    problemHeadline: 'Aggregate totals hide how individual cohorts and product terms drive balance shifts.',
    howFioraSolves:
      'FIORA models customers, contracts, and accounts inside one blueprint ontology so behavioural changes link directly to product rules.',
    techArchitectureNote:
      'Entity-relation graph ingestion normalising core banking, product catalogues, and event logs with auditable lineage.',
    whatYouSeeTitle: 'Customer → Product → Account wiring',
    diagramKind: 'strata-ontology',
    illustrativeLabel: 'Illustrative entity links',
    illustrativeBaseline: '1.0x baseline cohort flow',
    illustrativeShift: 'Instant path trace from cohort to treasury',
  },
  'strata-balance-sheet': {
    pillarId: 'strata-balance-sheet',
    problemHeadline: 'End-of-month balance sheets freeze the picture weeks after portfolios have already moved.',
    howFioraSolves:
      'Assets, liabilities, and capital buffers assemble dynamically from live account and contract states.',
    techArchitectureNote:
      'Rule-bound ledger aggregation reconciling cash flows across maturity buckets in memory.',
    whatYouSeeTitle: 'Live assets & liabilities balance surface',
    diagramKind: 'strata-balance-sheet',
    illustrativeLabel: 'Illustrative asset-liability mix',
    illustrativeBaseline: 'Balanced maturity ladder',
    illustrativeShift: '+6.2% repricing visibility across tenors',
  },
  'strata-liquidity': {
    pillarId: 'strata-liquidity',
    problemHeadline: 'Daily inflow timing slips squeeze short-term buffers long before quarterly ratios turn.',
    howFioraSolves:
      'Strata traces intra-month deposit and repayment flows across cohorts directly into LCR headroom.',
    techArchitectureNote:
      'Event-stepped cash-flow simulator computing intraday and 30-day survival horizons.',
    whatYouSeeTitle: 'Liquidity corridor & headroom gauge',
    diagramKind: 'strata-liquidity',
    illustrativeLabel: 'Illustrative LCR headroom',
    illustrativeBaseline: '124% baseline buffer',
    illustrativeShift: '108% under delayed cohort inflows',
  },
  'strata-scenarios': {
    pillarId: 'strata-scenarios',
    problemHeadline: 'Single-variable stress spreadsheets miss compounding behavioural reactions under pressure.',
    howFioraSolves:
      'Run multi-factor rate, deposit, and credit counterfactuals safely inside Scenario Lab before committing policy.',
    techArchitectureNote:
      'Parallel counterfactual forks sharing baseline state with side-by-side branch comparison.',
    whatYouSeeTitle: 'Baseline vs. shocked counterfactual branches',
    diagramKind: 'strata-scenarios',
    illustrativeLabel: 'Illustrative shock sensitivity',
    illustrativeBaseline: '0 bps policy baseline',
    illustrativeShift: 'Live interactive shock response below',
  },
};

export const IRIS_CARD_DIVES: Record<string, ProductCardDive> = {
  'iris-cameras': {
    pillarId: 'iris-cameras',
    problemHeadline: 'Walls of passive CCTV feeds capture hours of video without generating usable operational numbers.',
    howFioraSolves:
      'Iris ingests USB, IP, NVR, RTSP, and CVBS streams in memory, detects anonymous paths, and discards every raw frame.',
    techArchitectureNote:
      'Low-latency frame pipeline: acquire → detect → track IDs → emit structured events → drop raw video.',
    whatYouSeeTitle: 'Frame discarded · signals extracted',
    diagramKind: 'iris-capture',
    illustrativeLabel: 'Illustrative privacy guarantee',
    illustrativeBaseline: '0 frames retained on disk',
    illustrativeShift: 'Structured events emitted per second',
  },
  'iris-zones': {
    pillarId: 'iris-zones',
    problemHeadline: 'Raw camera pixels have no concept of a doorway threshold, service desk, or waiting lane.',
    howFioraSolves:
      'Define virtual crossing lines and spatial polygons over any existing camera angle without changing floor wiring.',
    techArchitectureNote:
      'Homography & polygon intersection evaluator mapping pixel coordinates to site floor geometry.',
    whatYouSeeTitle: 'Doorway lines & zone polygons',
    diagramKind: 'iris-zones',
    illustrativeLabel: 'Illustrative zone geometry',
    illustrativeBaseline: '4 active spatial zones per site',
    illustrativeShift: 'Cross-site normalized boundaries',
  },
  'iris-occupancy': {
    pillarId: 'iris-occupancy',
    problemHeadline: 'Daily headcount averages miss the 40-minute afternoon surge when lobby queues back up.',
    howFioraSolves:
      'Measure live zone occupancy, average dwell duration, and directional flow pressure as space usage evolves.',
    techArchitectureNote:
      'Rolling temporal windows aggregating anonymous track dwell durations and directional crossings.',
    whatYouSeeTitle: 'Real-time occupancy & queue heat',
    diagramKind: 'iris-occupancy',
    illustrativeLabel: 'Illustrative queue wait',
    illustrativeBaseline: '2.4 min steady dwell',
    illustrativeShift: '5.1 min peak before lane rebalance',
  },
  'iris-events': {
    pillarId: 'iris-events',
    problemHeadline: 'Teams only discover congestion after service delays accumulate or incidents get reviewed.',
    howFioraSolves:
      'Configurable capacity rules fire live threshold alerts while hourly/daily curves track multi-site patterns.',
    techArchitectureNote:
      'Deterministic rule engine on structured zone telemetry feeding multi-site live walls and saved views.',
    whatYouSeeTitle: 'Threshold alert & hourly trend',
    diagramKind: 'iris-events',
    illustrativeLabel: 'Illustrative threshold signal',
    illustrativeBaseline: 'Comfort limit < 12 per lane',
    illustrativeShift: 'Instant alert at threshold breach',
  },
};

export const GUIDED_TOUR_STEPS: GuidedTourStep[] = [
  {
    id: 'tour-observe',
    index: '01',
    title: 'Observe',
    primitiveLabel: 'Signal',
    line1: 'Disconnected logs, ledgers, spreadsheets and camera streams enter the universe as raw signals.',
    line2: 'Instead of isolating reports in silos, FIORA gathers every source into one shared field.',
    whatYouCanDo: 'What you can do: Drag the bottom slider between Fragmented data and One living picture.',
    focusNodeId: 'strata-customers',
    accentHex: '#7CC7E8',
    cameraPos: [-22, 16, 48],
    cameraTarget: [-26, 6, 4],
  },
  {
    id: 'tour-represent',
    index: '02',
    title: 'Represent',
    primitiveLabel: 'Layer',
    line1: 'Signals crystallise into connected architectural layers — like a bank’s balance sheet in FIORA Strata.',
    line2: 'Every customer, product and account sits on its structural tier with clear rules linking them.',
    whatYouCanDo: 'What you can do: Open Strata and click Core Model or Balance Sheet to trace each layer.',
    focusNodeId: 'strata-balance-sheet',
    accentHex: '#E59A38',
    cameraPos: [-36, 9, 34],
    cameraTarget: [-40, 2, 4],
  },
  {
    id: 'tour-understand',
    index: '03',
    title: 'Understand',
    primitiveLabel: 'Pulse',
    line1: 'Expanding spatial pulses and directional threads expose flow, queues and occupancy across spaces.',
    line2: 'In FIORA Iris, live cameras turn into structured dwell and capacity insights without storing video.',
    whatYouCanDo: 'What you can do: Open Iris to compare raw visual frames against privacy-first structured output.',
    focusNodeId: 'iris-zones',
    accentHex: '#0DD3BC',
    cameraPos: [36, 9, 34],
    cameraTarget: [40, 1, 4],
  },
  {
    id: 'tour-explore',
    index: '04',
    title: 'Explore',
    primitiveLabel: 'Branch',
    line1: 'Forking branches show how counterfactual shocks travel before policy or staffing changes go live.',
    line2: 'Test rate pressures, inflow delays or branch queue shifts safely side by side against baseline.',
    whatYouCanDo: 'What you can do: Use Strata’s Risk & Scenario Lab slider to inspect illustrative buffer changes live.',
    focusNodeId: 'strata-scenarios',
    accentHex: '#E59A38',
    cameraPos: [-24, 6, 22],
    cameraTarget: [-34, -1, 0],
  },
  {
    id: 'tour-decide',
    index: '05',
    title: 'Decide',
    primitiveLabel: 'Beacon',
    line1: 'A single decision beacon brings technical depth and executive clarity together on one surface.',
    line2: 'Every alert and committee briefing traces cleanly back to underlying entities, zones and rules.',
    whatYouCanDo: 'What you can do: Request a 20-minute walkthrough or switch to Reading view anytime.',
    focusNodeId: 'contact',
    accentHex: '#0DD3BC',
    cameraPos: [16, -8, 48],
    cameraTarget: [8, -14, 14],
  },
];

export const INQUIRY_TRACKS: InquiryTrack[] = [
  {
    id: 'institutional-systems',
    title: 'Institutional System Representation',
    scope: 'Structuring financial entities, products, balance sheets, and rules beyond static tabular reports.',
  },
  {
    id: 'scenario-exploration',
    title: 'Behavioural & Counterfactual Simulation',
    scope: 'Studying how policy shifts, liquidity pressures, and agent interactions propagate across institutions.',
  },
  {
    id: 'spatial-observability',
    title: 'Privacy-Preserving Physical Analytics',
    scope: 'Extracting counts, dwell time, and spatial dynamics from live camera feeds without storing footage.',
  },
  {
    id: 'systems-synthesis',
    title: 'Decision Provenance & Traceability',
    scope: 'Connecting plain-language operational briefings directly to underlying data, zones, and model rules.',
  },
];

export const FIORA_BOUNDARIES = [
  'FIORA is an analytics company — moving beyond reports to understand complex real-world systems.',
  'Not a software development agency taking arbitrary custom build requests.',
  'Not a staffing firm, outsourcing provider, or generic dashboard consultancy.',
  'Focused on two core analytical products: FIORA Strata and FIORA Iris.',
];
