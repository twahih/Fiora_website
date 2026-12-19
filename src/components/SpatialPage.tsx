/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Link2,
  Maximize2,
  Minimize2,
  Play,
  X,
} from 'lucide-react';
import {
  ANALYTICAL_DIMENSIONS,
  BRAND_ASSETS,
  FIORA_BOUNDARIES,
  FIORA_IDENTITY,
  INSIGHT_ARTICLES,
  PRODUCTS,
} from '../data/fioraContent.ts';
import {
  ANALYTICAL_JOURNEYS,
  JourneyId,
  getPerspectiveSummary,
} from '../data/analyticalJourneys.ts';
import {
  REGION_META,
  SpatialNode,
  getNodeById,
  getRelatedNodes,
} from '../data/spatialGraph.ts';
import { SITE_CONFIG } from '../config/siteConfig.ts';
import { ContactPrefill, ProductId, ProductPerspective, RouteId } from '../types/index.ts';
import { HonestyTag } from './HonestyTag.tsx';
import { StrataLayersVisual } from './StrataLayersVisual.tsx';
import { IrisSplitVisual } from './IrisSplitVisual.tsx';
import { DimensionMode, DimensionVisual } from './DimensionLabVisuals.tsx';
import { ContactPage } from './ContactPage.tsx';

export type SpatialPageState = 'contextual' | 'expanded' | 'focus';
export type PageSide = 'left' | 'right';

interface SpatialPageProps {
  node: SpatialNode;
  pageState: 'contextual' | 'expanded';
  pageSide: PageSide;
  stageIndex: number;
  perspective: ProductPerspective;
  dimLabMode: DimensionMode;
  contactPrefill?: ContactPrefill;
  containerRef?: React.RefObject<HTMLElement | null>;
  onChangePageState: (next: SpatialPageState) => void;
  onClose: () => void;
  onSelectStage: (journeyId: JourneyId, idx: number) => void;
  onChangePerspective: (next: ProductPerspective) => void;
  onChangeDimLabMode: (next: DimensionMode) => void;
  onTravelToNode: (nodeId: string, opts?: { openState?: SpatialPageState; prefill?: ContactPrefill }) => void;
  onWatchVideo: (productId: ProductId) => void;
  onLegacyNavigate: (route: RouteId, opts?: { perspective?: ProductPerspective; prefill?: ContactPrefill }) => void;
}

export const SpatialPage: React.FC<SpatialPageProps> = ({
  node,
  pageState,
  pageSide,
  stageIndex,
  perspective,
  dimLabMode,
  contactPrefill,
  containerRef,
  onChangePageState,
  onClose,
  onSelectStage,
  onChangePerspective,
  onChangeDimLabMode,
  onTravelToNode,
  onWatchVideo,
  onLegacyNavigate,
}) => {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const isExpanded = pageState === 'expanded';
  const region = REGION_META[node.region];
  const parentNode = node.parentId && node.parentId !== 'fiora' ? getNodeById(node.parentId) : undefined;
  const related = getRelatedNodes(node.id);
  const crossDomainLinks = related.filter((r) => r.isCrossDomain);
  const localLinks = related.filter((r) => !r.isCrossDomain);

  const strataProduct = PRODUCTS.find((p) => p.id === 'strata')!;
  const irisProduct = PRODUCTS.find((p) => p.id === 'iris')!;

  const isProductHub = node.id === 'strata' || node.id === 'iris';
  const isApproachHub = node.id === 'approach';
  const isInsightsHub = node.id === 'insights';
  const isAboutHub = node.id === 'about';
  const isContactHub = node.id === 'contact';
  const isArticleNode = node.panelKind === 'article' && node.articleId;
  const isDimensionNode = node.panelKind === 'dimension' && node.dimensionId;

  const activeArticle = isArticleNode
    ? INSIGHT_ARTICLES.find((a) => a.id === node.articleId)
    : undefined;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.contactEmail);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard may be restricted in iframe
    }
  };

  const primaryCtaStyle = (hex: string) => ({
    backgroundColor: hex,
    color: hex === '#E59A38' ? '#1A1004' : '#07121E',
  });

  const renderProductContent = (productId: 'strata' | 'iris') => {
    const product = productId === 'strata' ? strataProduct : irisProduct;
    const journey = ANALYTICAL_JOURNEYS[productId];
    const safeIdx = Math.max(0, Math.min(journey.stages.length - 1, stageIndex));
    const stage = journey.stages[safeIdx];

    return (
      <div className="space-y-6">
        {/* Introduction & Business / Technology Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h3 className="text-base sm:text-lg font-medium text-[#EEF3F8]">
              {product.headline}
            </h3>
            <p className="text-sm text-[#B5C6DC] leading-relaxed">
              {product.summary}
            </p>
          </div>
          <div
            role="tablist"
            aria-label={`${product.fullName} audience view`}
            className="inline-flex shrink-0 self-start sm:self-end p-0.5 rounded-lg bg-[#070D17] border border-[#EEF3F8]/12"
          >
            <button
              type="button"
              role="tab"
              aria-selected={perspective === 'business'}
              onClick={() => onChangePerspective('business')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                perspective === 'business'
                  ? 'bg-[#EEF3F8] text-[#0A121F] font-semibold'
                  : 'text-[#93A7C1] hover:text-[#EEF3F8]'
              }`}
            >
              Business
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={perspective === 'technology'}
              onClick={() => onChangePerspective('technology')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                perspective === 'technology'
                  ? 'bg-[#EEF3F8] text-[#0A121F] font-semibold'
                  : 'text-[#93A7C1] hover:text-[#EEF3F8]'
              }`}
            >
              Technology
            </button>
          </div>
        </div>

        {/* Relationship chain exploring the product's living system in 3D */}
        <div className="pt-4 border-t border-[#EEF3F8]/10 space-y-2.5">
          <div className="text-xs text-[#93A7C1]">
            System progression — select any stage to highlight in 3D
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {journey.chain.map((step, i) => (
              <React.Fragment key={step.nodeId}>
                <button
                  type="button"
                  onClick={() => onTravelToNode(step.nodeId)}
                  className="px-2.5 py-1 rounded-md border border-[#EEF3F8]/12 bg-[#070D17] text-xs text-[#D0DCEA] hover:text-[#EEF3F8] hover:border-[#EEF3F8]/35 transition-colors whitespace-nowrap"
                >
                  {step.label}
                </button>
                {i < journey.chain.length - 1 && (
                  <span className="text-[#6F829D] text-xs" aria-hidden="true">→</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Analytical journey stepper */}
        <div className="pt-4 border-t border-[#EEF3F8]/10 space-y-3">
          <div className="grid grid-cols-6 gap-1.5" role="tablist" aria-label={`${product.fullName} journey stages`}>
            {journey.stages.map((st, idx) => {
              const active = idx === safeIdx;
              return (
                <button
                  key={st.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectStage(productId, idx)}
                  className={`py-1.5 px-1 rounded-lg border text-center transition-colors ${
                    active
                      ? 'bg-white/12 border-[#EEF3F8]/40 text-[#EEF3F8]'
                      : 'bg-[#070D17]/60 border-[#EEF3F8]/10 text-[#93A7C1] hover:text-[#EEF3F8]'
                  }`}
                >
                  <span className="font-mono text-[11px] tabular-nums block" style={{ color: active ? product.accentHex : undefined }}>
                    {st.index}
                  </span>
                  {isExpanded && (
                    <span className="text-[10px] truncate block mt-0.5">{st.shortLabel}</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#93A7C1]">
              <span>{stage.label}</span>
              <HonestyTag status={stage.status} />
            </div>
            <div className="text-sm font-semibold text-[#EEF3F8]">{stage.title}</div>
            <p className="text-xs sm:text-sm text-[#B5C6DC] leading-relaxed">
              {getPerspectiveSummary(stage, perspective)}
            </p>
            <p className="text-[11px] text-[#93A7C1]">{stage.honestyNote}</p>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              disabled={safeIdx === 0}
              onClick={() => onSelectStage(productId, safeIdx - 1)}
              className="text-xs text-[#B5C6DC] hover:text-[#EEF3F8] disabled:opacity-35 inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Previous
            </button>
            <button
              type="button"
              disabled={safeIdx === journey.stages.length - 1}
              onClick={() => onSelectStage(productId, safeIdx + 1)}
              className="text-xs font-medium hover:underline disabled:opacity-35 inline-flex items-center gap-1"
              style={{ color: product.accentHex }}
            >
              Next stage <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Expanded state: rich inline interactive visual + film preview + honest status rows */}
        {isExpanded && (
          <>
            <div className="pt-4 border-t border-[#EEF3F8]/10">
              {productId === 'strata' ? (
                <StrataLayersVisual compact />
              ) : (
                <IrisSplitVisual
                  compact
                  videoSrc={product.videoSrc}
                  fallbackVideoSrc={product.videoFallbackSrc}
                  posterSrc={product.posterSrc}
                />
              )}
            </div>

            {/* Key capabilities with transparent honesty tags */}
            <div className="pt-4 border-t border-[#EEF3F8]/10 space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs text-[#93A7C1]">
                <span>What is real today</span>
                <span>LIVE NOW · IN DEVELOPMENT · CONCEPT</span>
              </div>
              <div className="divide-y divide-[#EEF3F8]/8">
                {product.whatsRealToday.map((item) => (
                  <div key={item.capability} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold text-[#EEF3F8]">{item.capability}</div>
                      <div className="text-[11px] text-[#93A7C1]">{item.note}</div>
                    </div>
                    <HonestyTag status={item.status} />
                  </div>
                ))}
              </div>
            </div>

            {/* Walkthrough film preview */}
            <div className="pt-4 border-t border-[#EEF3F8]/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-0.5">
                <div className="text-xs font-semibold text-[#EEF3F8]">
                  {product.fullName} walkthrough film
                </div>
                <div className="text-[11px] text-[#93A7C1]">
                  {product.chapters.length} chapters with accessible transcript summary
                </div>
              </div>
              <button
                type="button"
                onClick={() => onWatchVideo(product.id)}
                className="px-4 py-2 rounded-lg text-xs font-semibold border border-[#EEF3F8]/18 bg-white/8 hover:bg-white/14 text-[#EEF3F8] inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Watch film
              </button>
            </div>
          </>
        )}

        {/* Primary Next Steps */}
        <div className="pt-4 border-t border-[#EEF3F8]/10 flex flex-wrap items-center gap-2.5">
          {!isExpanded ? (
            <button
              type="button"
              onClick={() => onChangePageState('expanded')}
              style={primaryCtaStyle(product.accentHex)}
              className="px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity"
            >
              Read full {product.name} page
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onChangePageState('focus')}
              style={primaryCtaStyle(product.accentHex)}
              className="px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity"
            >
              Open full-screen view
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              onTravelToNode('contact', {
                openState: 'expanded',
                prefill: { product: productId, environment: product.audiences[0] },
              })
            }
            className="px-4 py-2 rounded-xl text-xs font-medium text-[#EEF3F8] border border-[#EEF3F8]/16 hover:bg-white/8 transition-colors"
          >
            {product.businessPerspective.ctaLabel}
          </button>
        </div>
      </div>
    );
  };

  const renderApproachContent = () => (
    <div className="space-y-5">
      <p className="text-sm text-[#B5C6DC] leading-relaxed">
        {FIORA_IDENTITY.beyondDashboards} {FIORA_IDENTITY.beyondDashboardsNote}
      </p>

      <div className="divide-y divide-[#EEF3F8]/10 border-t border-[#EEF3F8]/10">
        {ANALYTICAL_DIMENSIONS.map((dim) => (
          <button
            key={dim.id}
            type="button"
            onClick={() => onTravelToNode(`dim-${dim.id}`)}
            className="w-full py-3.5 text-left flex items-start justify-between gap-4 hover:bg-white/[0.03] px-2 -mx-2 rounded-lg transition-colors"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono text-[#93A7C1] tabular-nums">{dim.index}</span>
                <span className="text-sm font-semibold text-[#EEF3F8]">{dim.title}</span>
                <HonestyTag status={dim.status} />
              </div>
              <p className="text-xs text-[#93A7C1] leading-relaxed">{dim.summary}</p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#93A7C1] shrink-0 mt-1" />
          </button>
        ))}
      </div>

      {isExpanded && (
        <div className="pt-4 border-t border-[#EEF3F8]/10 space-y-3">
          <div className="text-xs text-[#93A7C1]">Interactive dimension preview</div>
          <div className="rounded-xl border border-[#EEF3F8]/12 bg-[#070D17] p-3">
            <DimensionVisual
              dimensionId="understand"
              mode={dimLabMode}
              onModeChange={onChangeDimLabMode}
            />
          </div>
        </div>
      )}

      <div className="pt-3 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => onChangePageState(isExpanded ? 'focus' : 'expanded')}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#EEF3F8] text-[#0A121F] hover:bg-white inline-flex items-center gap-1.5"
        >
          {isExpanded ? 'Open all 5 interactive labs' : 'Expand Approach'}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onTravelToNode('strata')}
          className="px-3.5 py-2 rounded-xl text-xs font-medium text-[#E59A38] border border-[#E59A38]/40 hover:bg-[#E59A38]/10"
        >
          See in Strata
        </button>
        <button
          type="button"
          onClick={() => onTravelToNode('iris')}
          className="px-3.5 py-2 rounded-xl text-xs font-medium text-[#0DD3BC] border border-[#0DD3BC]/40 hover:bg-[#0DD3BC]/10"
        >
          See in Iris
        </button>
      </div>
    </div>
  );

  const renderInsightsContent = () => (
    <div className="space-y-5">
      <p className="text-sm text-[#B5C6DC] leading-relaxed">
        Technical and strategic writing on representing complex institutions, designing ontologies, and privacy-first operational analytics.
      </p>

      <div className="divide-y divide-[#EEF3F8]/10 border-t border-[#EEF3F8]/10">
        {INSIGHT_ARTICLES.map((art) => (
          <button
            key={art.id}
            type="button"
            onClick={() => onTravelToNode(`article-${art.id}`, { openState: isExpanded ? 'expanded' : 'contextual' })}
            className="w-full py-3.5 text-left flex items-start justify-between gap-4 hover:bg-white/[0.03] px-2 -mx-2 rounded-lg transition-colors"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#93A7C1]">
                <span className={art.category === 'Strata' ? 'text-[#E59A38]' : art.category === 'Iris' ? 'text-[#0DD3BC]' : 'text-[#EEF3F8]'}>
                  {art.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{art.readTime}</span>
                {art.publishedDate && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{art.publishedDate}</span>
                  </>
                )}
              </div>
              <div className="text-sm font-semibold text-[#EEF3F8] leading-snug">{art.title}</div>
              <p className="text-xs text-[#93A7C1] leading-relaxed">{art.summary}</p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#93A7C1] shrink-0 mt-1" />
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => onChangePageState('focus')}
        className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#EEF3F8] text-[#0A121F] hover:bg-white inline-flex items-center gap-1.5"
      >
        Open full Insights library
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );

  const renderAboutContent = () => (
    <div className="space-y-5">
      <p className="text-sm text-[#B5C6DC] leading-relaxed">
        {FIORA_IDENTITY.corporateDefinition}
      </p>

      <div className="p-5 rounded-xl bg-[#F4F7FB] flex items-center justify-between gap-4">
        <img
          src={BRAND_ASSETS.gridLogoFull}
          alt="FIORA — Data / Models / Decisions"
          referrerPolicy="no-referrer"
          className="h-10 sm:h-12 w-auto object-contain"
        />
      </div>

      <div className="space-y-2 border-t border-[#EEF3F8]/10 pt-4">
        <div className="text-xs text-[#93A7C1]">Company boundaries</div>
        <ul className="space-y-2 text-xs sm:text-sm text-[#D0DCEA] leading-relaxed">
          {FIORA_BOUNDARIES.map((line) => (
            <li key={line}>— {line}</li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap gap-2.5 pt-2">
        <button
          type="button"
          onClick={() => onChangePageState('focus')}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#EEF3F8] text-[#0A121F] hover:bg-white inline-flex items-center gap-1.5"
        >
          Read full About page <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onTravelToNode('contact', { openState: 'expanded' })}
          className="px-4 py-2 rounded-xl text-xs font-medium text-[#EEF3F8] border border-[#EEF3F8]/18 hover:bg-white/8"
        >
          Contact FIORA
        </button>
      </div>
    </div>
  );

  const renderContactContent = () => {
    if (isExpanded) {
      return (
        <div className="-mx-5 sm:-mx-6 -mb-5 sm:-mb-6 border-t border-[#EEF3F8]/10">
          <ContactPage prefill={contactPrefill} />
        </div>
      );
    }

    return (
      <div className="space-y-5">
        <p className="text-sm text-[#B5C6DC] leading-relaxed">
          Discuss how FIORA Strata or FIORA Iris applies to your institution or physical environment in a focused 20-minute walkthrough.
        </p>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[#93A7C1] py-3 border-y border-[#EEF3F8]/10">
          <span className="text-[#EEF3F8] font-mono">{SITE_CONFIG.contactEmail}</span>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="px-2 py-1 rounded border border-[#EEF3F8]/14 hover:bg-white/8 text-[#B5C6DC] inline-flex items-center gap-1"
          >
            {copiedEmail ? <Check className="w-3 h-3 text-[#0DD3BC]" /> : <Copy className="w-3 h-3" />}
            {copiedEmail ? 'Copied' : 'Copy'}
          </button>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onChangePageState('expanded')}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#0DD3BC] text-[#06181A] hover:bg-[#24E3CE] inline-flex items-center gap-1.5"
          >
            Open walkthrough form <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onChangePageState('focus')}
            className="px-4 py-2.5 rounded-xl text-xs font-medium text-[#EEF3F8] border border-[#EEF3F8]/16 hover:bg-white/8"
          >
            Full page view
          </button>
        </div>
      </div>
    );
  };

  const renderArticleContent = () => {
    if (!activeArticle) return null;
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#93A7C1]">
          <span className={activeArticle.category === 'Strata' ? 'text-[#E59A38]' : activeArticle.category === 'Iris' ? 'text-[#0DD3BC]' : 'text-[#EEF3F8]'}>
            {activeArticle.category}
          </span>
          <span aria-hidden="true">·</span>
          <span>{activeArticle.readTime}</span>
          {activeArticle.publishedDate && (
            <>
              <span aria-hidden="true">·</span>
              <span>{activeArticle.publishedDate}</span>
            </>
          )}
        </div>

        <p className="text-sm text-[#D0DCEA] leading-relaxed">{activeArticle.summary}</p>

        <div className="border-t border-[#EEF3F8]/10 pt-3 space-y-2">
          <div className="text-xs text-[#93A7C1]">Key takeaways</div>
          <ul className="space-y-1.5 text-xs sm:text-sm text-[#B5C6DC]">
            {activeArticle.keyTakeaways.map((kt) => (
              <li key={kt}>— {kt}</li>
            ))}
          </ul>
        </div>

        {isExpanded && (
          <div className="space-y-5 border-t border-[#EEF3F8]/10 pt-4">
            {activeArticle.sections.map((sec) => (
              <section key={sec.heading} className="space-y-1.5">
                <h4 className="text-base font-semibold text-[#EEF3F8]">{sec.heading}</h4>
                <p className="text-sm text-[#B5C6DC] leading-relaxed">{sec.body}</p>
              </section>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => onChangePageState(isExpanded ? 'focus' : 'expanded')}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#EEF3F8] text-[#0A121F] hover:bg-white inline-flex items-center gap-1.5"
          >
            {isExpanded ? 'Full reading mode' : 'Read full essay'} <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onTravelToNode('insights')}
            className="px-4 py-2 rounded-xl text-xs font-medium text-[#EEF3F8] border border-[#EEF3F8]/16 hover:bg-white/8"
          >
            All Insights
          </button>
        </div>
      </div>
    );
  };

  const renderGenericNodeContent = () => (
    <div className="space-y-5">
      <div className="space-y-2.5 text-sm leading-relaxed">
        <p className="text-[#EEF3F8]">{node.summary}</p>
        <p className="text-xs sm:text-[13px] text-[#93A7C1]">{node.whyItMatters}</p>
      </div>

      {isDimensionNode && node.dimensionId && (
        <div className="pt-3 border-t border-[#EEF3F8]/10">
          {isExpanded ? (
            <div className="rounded-xl border border-[#EEF3F8]/12 bg-[#070D17] p-3">
              <DimensionVisual
                dimensionId={node.dimensionId}
                mode={dimLabMode}
                onModeChange={onChangeDimLabMode}
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onChangePageState('expanded')}
              className="w-full px-4 py-2.5 rounded-xl border border-[#EEF3F8]/14 bg-[#070D17] hover:border-[#EEF3F8]/32 text-xs font-medium text-[#EEF3F8] flex items-center justify-between gap-2"
            >
              <span>Open interactive {node.shortLabel || node.label} lab</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#0DD3BC]" />
            </button>
          )}
        </div>
      )}

      {node.highlights && node.highlights.length > 0 && (
        <ul className="space-y-2 border-t border-[#EEF3F8]/10 pt-3">
          {node.highlights.map((h) => (
            <li key={h} className="text-xs text-[#B5C6DC] leading-relaxed">
              — {h}
            </li>
          ))}
        </ul>
      )}

      {node.productId && (
        <button
          type="button"
          onClick={() => onTravelToNode(node.productId!, { openState: 'expanded' })}
          style={primaryCtaStyle(node.accentHex)}
          className="px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity"
        >
          Open {node.productId === 'strata' ? 'FIORA Strata' : 'FIORA Iris'} page
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );

  // Intelligent responsive placement: opposite side of active 3D cluster on desktop; clean bottom sheet on mobile
  const positionClass = isExpanded
    ? pageSide === 'left'
      ? 'inset-x-0 bottom-0 md:inset-x-auto md:top-[4.5rem] md:bottom-6 md:left-6'
      : 'inset-x-0 bottom-0 md:inset-x-auto md:top-[4.5rem] md:bottom-6 md:right-6'
    : pageSide === 'left'
    ? 'inset-x-0 bottom-0 md:inset-x-auto md:top-[5rem] md:left-6 md:bottom-auto'
    : 'inset-x-0 bottom-0 md:inset-x-auto md:top-[5rem] md:right-6 md:bottom-auto';

  const widthClass = isExpanded
    ? 'w-full md:w-[min(760px,62vw)] h-[calc(100svh-4.5rem)] md:h-auto rounded-t-2xl md:rounded-2xl'
    : 'w-full md:w-[min(440px,38vw)] max-h-[56svh] md:max-h-[calc(100svh-7.5rem)] rounded-t-2xl md:rounded-2xl';

  return (
    <section
      id="main-content"
      ref={containerRef}
      aria-label={`${node.label} page`}
      className={`fixed z-20 flex flex-col text-[#EEF3F8] border border-[#EEF3F8]/14 shadow-[0_24px_64px_rgba(3,7,14,0.72)] overflow-hidden transition-[width] duration-200 ease-out ${positionClass} ${widthClass}`}
      style={{ backgroundColor: 'rgba(10, 18, 31, 0.94)' }}
    >
      {/* Clean Page Chrome Header */}
      <div className="px-5 py-3 border-b border-[#EEF3F8]/10 flex items-center justify-between gap-3 shrink-0 bg-[#070D17]/82">
        <div className="flex items-center gap-2 min-w-0 text-xs">
          {parentNode ? (
            <button
              type="button"
              onClick={() => onTravelToNode(parentNode.id)}
              className="text-[#93A7C1] hover:text-[#EEF3F8] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {parentNode.shortLabel || parentNode.label}
            </button>
          ) : (
            <span style={{ color: region.accentHex }} className="font-medium whitespace-nowrap">
              {region.label}
            </span>
          )}
          <span className="text-[#6F829D]" aria-hidden="true">/</span>
          <HonestyTag status={node.statusTag} />
        </div>

        {/* Obvious 3-state controls: Contextual <-> Expanded <-> Focus, plus Close */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onChangePageState(isExpanded ? 'contextual' : 'expanded')}
            title={isExpanded ? 'Compact contextual view' : 'Expand page'}
            aria-label={isExpanded ? 'Compact contextual view' : 'Expand page'}
            className="min-h-[44px] min-w-[44px] md:min-h-0 md:min-w-0 inline-flex items-center justify-center p-2 rounded-lg text-[#93A7C1] hover:text-[#EEF3F8] hover:bg-white/8 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC]"
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {!isContactHub && node.panelKind && node.panelKind !== 'origin' && (
            <button
              type="button"
              onClick={() => onChangePageState('focus')}
              title="Open full reading focus mode"
              aria-label="Open full reading focus mode"
              className="hidden sm:inline-flex px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-[#B5C6DC] hover:text-[#EEF3F8] hover:bg-white/8 transition-colors whitespace-nowrap"
            >
              Focus
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close page and view 3D universe"
            className="min-h-[44px] min-w-[44px] md:min-h-0 md:min-w-0 inline-flex items-center justify-center p-2 rounded-lg text-[#93A7C1] hover:text-[#EEF3F8] hover:bg-white/8 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Readable 2D Page Body */}
      <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
        <header className="space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#EEF3F8] leading-tight text-balance">
            {node.label}
          </h2>
          {!isProductHub && !isApproachHub && !isInsightsHub && !isAboutHub && !isContactHub && (
            <p className="text-xs text-[#93A7C1]">{region.tagline}</p>
          )}
        </header>

        {isProductHub
          ? renderProductContent(node.id as 'strata' | 'iris')
          : isApproachHub
          ? renderApproachContent()
          : isInsightsHub
          ? renderInsightsContent()
          : isAboutHub
          ? renderAboutContent()
          : isContactHub
          ? renderContactContent()
          : isArticleNode
          ? renderArticleContent()
          : renderGenericNodeContent()}

        {/* Related Destinations & Cross-Domain Connections (Discover without returning Home) */}
        {(crossDomainLinks.length > 0 || localLinks.length > 0) && !isContactHub && (
          <footer className="border-t border-[#EEF3F8]/10 pt-4 space-y-3">
            <div className="text-xs text-[#93A7C1] flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5" />
              Related destinations in FIORA
            </div>

            <div className="flex flex-wrap gap-2">
              {crossDomainLinks.slice(0, 4).map(({ node: target, edge }) => (
                <button
                  key={edge.id}
                  type="button"
                  title={edge.label}
                  onClick={() => onTravelToNode(target.id)}
                  className="px-3 py-1.5 rounded-lg border border-[#E59A38]/35 bg-[#E59A38]/8 hover:bg-[#E59A38]/16 text-xs text-[#F2CFA0] inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>{target.shortLabel || target.label}</span>
                  <span className="text-[10px] opacity-80">· {REGION_META[target.region].label}</span>
                </button>
              ))}
              {localLinks.slice(0, 5).map(({ node: target, edge }) => (
                <button
                  key={edge.id}
                  type="button"
                  title={edge.label}
                  onClick={() => onTravelToNode(target.id)}
                  className="px-3 py-1.5 rounded-lg border border-[#EEF3F8]/12 bg-[#070D17]/80 hover:border-[#EEF3F8]/32 text-xs text-[#D0DCEA] hover:text-[#EEF3F8] transition-colors"
                >
                  {target.shortLabel || target.label}
                </button>
              ))}
            </div>

            <div className="pt-1 flex items-center justify-between text-[11px] text-[#93A7C1]">
              <button
                type="button"
                onClick={() => onLegacyNavigate('home')}
                className="hover:text-[#EEF3F8] transition-colors"
              >
                ← Return to FIORA Home
              </button>
              <button
                type="button"
                onClick={() => onTravelToNode('contact', { openState: 'expanded' })}
                className="hover:text-[#EEF3F8] transition-colors"
              >
                Talk to FIORA →
              </button>
            </div>
          </footer>
        )}
      </div>
    </section>
  );
};
