/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type RouteId =
  | 'home'
  | 'approach'
  | 'strata'
  | 'iris'
  | 'insights'
  | 'about'
  | 'contact';

export type ProductId = 'strata' | 'iris';

export type ProductPerspective = 'business' | 'technology';

export type CapabilityStatus = 'live' | 'active' | 'module';

export type AnalyticalDimensionId =
  | 'observe'
  | 'represent'
  | 'understand'
  | 'explore'
  | 'decide';

export interface ProductChapter {
  time: number;
  title: string;
  description: string;
}

export interface ProductElement {
  label: string;
  detail: string;
  status: CapabilityStatus;
}

export interface CapabilitySummaryItem {
  capability: string;
  status: CapabilityStatus;
  note: string;
}

export interface Product {
  id: ProductId;
  name: string;
  fullName: string;
  categoryLabel: string;
  doorwayLine: string;
  headline: string;
  domain: string;
  originNote: string;
  summary: string;
  centralProposition: string;
  contrastTraditional: string;
  contrastFiora: string;
  audiences: string[];
  whatsRealToday: CapabilitySummaryItem[];
  businessPerspective: {
    problemAddressed: string;
    questionsAnswered: string[];
    whatOrganisationsGain: string[];
    relevantEnvironments: string[];
    operationalValue: string;
    ctaLabel: string;
  };
  technologyPerspective: {
    dataInputs: string[];
    modellingApproaches: string[];
    processingSummary: string;
    currentVsDirectionNote: string;
    elements: ProductElement[];
  };
  complementaryPossibility: string;
  videoSrc: string;
  videoFallbackSrc: string;
  posterSrc: string;
  transcriptSummary: string[];
  logoSrc: string;
  chapters: ProductChapter[];
  accentHex: string;
  accentTextOnFill: string;
}

export interface AnalyticalDimension {
  id: AnalyticalDimensionId;
  index: string;
  title: string;
  status: CapabilityStatus;
  summary: string;
  strataNote: string;
  irisNote: string;
}

export interface AskSystemNode {
  id: string;
  label: string;
  shortKpi: string;
  domain: 'strata' | 'iris' | 'shared';
  x: number;
  y: number;
  z: number;
  cluster: number;
  whatIsHappening: string;
  why: string;
  whatIfBase: string;
  whatIfPerturbed: string;
  connectedTo: string[];
}

export interface EnvironmentOption {
  id: string;
  label: string;
  recommendedProduct: ProductId | 'not_sure';
  addresses: string;
  outcome: string;
}

export interface InquiryTrack {
  id: string;
  title: string;
  scope: string;
}

export type InsightCategory = 'All' | 'Systems' | 'Strata' | 'Iris' | 'Architecture';

export interface InsightArticle {
  id: string;
  title: string;
  category: Exclude<InsightCategory, 'All'>;
  readTime: string;
  publishedDate?: string;
  summary: string;
  relatedProduct: ProductId | 'both';
  keyTakeaways: string[];
  sections: {
    heading: string;
    body: string;
  }[];
}

export interface ProductCardDive {
  pillarId: string;
  problemHeadline: string;
  howFioraSolves: string;
  techArchitectureNote: string;
  whatYouSeeTitle: string;
  diagramKind:
    | 'strata-ontology'
    | 'strata-balance-sheet'
    | 'strata-liquidity'
    | 'strata-scenarios'
    | 'iris-capture'
    | 'iris-zones'
    | 'iris-occupancy'
    | 'iris-events';
  illustrativeLabel: string;
  illustrativeBaseline: string;
  illustrativeShift: string;
}

export interface GuidedTourStep {
  id: string;
  index: string;
  title: string;
  primitiveLabel: 'Signal' | 'Layer' | 'Pulse' | 'Branch' | 'Beacon';
  line1: string;
  line2: string;
  whatYouCanDo: string;
  focusNodeId: string;
  accentHex: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export interface ContactPrefill {
  product: 'strata' | 'iris' | 'not_sure';
  environment?: string;
}

export interface InquiryFormData {
  fullName: string;
  workEmail: string;
  organization: string;
  product: 'strata' | 'iris' | 'not_sure';
  roleOrEnvironment: string;
  honeypot: string;
}

export interface SavedInquiry extends Omit<InquiryFormData, 'honeypot'> {
  refId: string;
  submittedAt: string;
  delivery: 'endpoint' | 'local';
}
