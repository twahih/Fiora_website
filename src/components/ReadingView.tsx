/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Compass,
  Play,
  RotateCcw,
  ShieldCheck,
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
import { ContactPrefill, Product, ProductPerspective } from '../types/index.ts';
import { ContactPage } from './ContactPage.tsx';

interface ReadingViewProps {
  fallbackReason?: string | null;
  onExitReadingView: () => void;
  onRetry3D?: () => void;
  onWatchVideo: (productId: 'strata' | 'iris') => void;
  initialPrefill?: ContactPrefill;
}

export const ReadingView: React.FC<ReadingViewProps> = ({
  fallbackReason,
  onExitReadingView,
  onRetry3D,
  onWatchVideo,
  initialPrefill,
}) => {
  const [perspective, setPerspective] = useState<ProductPerspective>('business');
  const [dimMode, setDimMode] = useState<'strata' | 'iris'>('strata');
  const [shockPct, setShockPct] = useState<number>(35);
  const [expandedEssayId, setExpandedEssayId] = useState<string | null>(
    INSIGHT_ARTICLES[0]?.id || null
  );
  const [contactPrefill, setContactPrefill] = useState<ContactPrefill | undefined>(
    initialPrefill
  );

  const strata: Product = PRODUCTS.find((p) => p.id === 'strata')!;
  const iris: Product = PRODUCTS.find((p) => p.id === 'iris')!;

  const simMetrics = useMemo(() => {
    const t = shockPct / 100;
    return {
      depositFlow: `${(-2.4 * t).toFixed(1)}%`,
      lcrBuffer: `${Math.round(124 - 22 * t)}%`,
      creditProvision: `+${Math.round(4 + 19 * t)} bps`,
    };
  }, [shockPct]);

  const jumpToContact = (prefill?: ContactPrefill) => {
    if (prefill) setContactPrefill(prefill);
    const el = document.getElementById('reading-contact');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#070D17] text-[#EEF3F8] font-sans selection:bg-[#0DD3BC]/25">
      {/* Fallback Banner when WebGL is unavailable/paused */}
      {fallbackReason && (
        <div
          role="status"
          className="bg-[#0F1929] border-b border-[#0DD3BC]/30 px-4 sm:px-8 py-3 text-sm text-[#C5D5E8]"
        >
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <span>
              <strong className="text-[#EEF3F8]">Reading view active:</strong> {fallbackReason}
            </span>
            {onRetry3D && (
              <button
                type="button"
                onClick={onRetry3D}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#0DD3BC]/40 text-xs font-semibold text-[#0DD3BC] hover:bg-[#0DD3BC]/12"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Try 3D Universe
              </button>
            )}
          </div>
        </div>
      )}

      {/* Clean Sticky Header inside normal scrollable flow (never duplicates on fullPage screenshots) */}
      <header
        className="sticky top-0 z-30 border-b border-[#EEF3F8]/10 px-4 sm:px-8 h-14 flex items-center justify-between gap-4"
        style={{ backgroundColor: 'rgba(7, 13, 23, 0.94)', backdropFilter: 'blur(10px)' }}
      >
        <div className="max-w-6xl mx-auto w-full flex items-center justify-between gap-4">
          <a href="#reading-hero" className="flex items-center shrink-0 py-1">
            <img
              src={BRAND_ASSETS.wordmarkWhite}
              alt="FIORA"
              referrerPolicy="no-referrer"
              className="h-5 w-auto object-contain"
            />
          </a>

          <nav aria-label="Reading view sections" className="hidden md:flex items-center gap-6 text-sm text-[#A6B9D1]">
            <a href="#reading-approach" className="hover:text-[#EEF3F8] transition-colors">
              Approach
            </a>
            <a href="#reading-strata" className="hover:text-[#E59A38] transition-colors">
              Strata
            </a>
            <a href="#reading-iris" className="hover:text-[#0DD3BC] transition-colors">
              Iris
            </a>
            <a href="#reading-insights" className="hover:text-[#EEF3F8] transition-colors">
              Insights
            </a>
            <a href="#reading-about" className="hover:text-[#EEF3F8] transition-colors">
              About
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onExitReadingView}
              title="Return to 3D Universe (R)"
              className="px-3 py-1.5 rounded-lg border border-[#EEF3F8]/18 text-xs font-medium text-[#D0DCEA] hover:text-[#EEF3F8] hover:bg-white/8 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Compass className="w-3.5 h-3.5 text-[#0DD3BC]" />
              3D Universe
            </button>
            <button
              type="button"
              onClick={() => jumpToContact({ product: 'not_sure' })}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#EEF3F8] text-[#0A121F] hover:bg-white whitespace-nowrap"
            >
              Contact
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="max-w-5xl mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-24">
        {/* 1. HERO (Exact A1 Copy) */}
        <section id="reading-hero" className="space-y-8 border-b border-[#EEF3F8]/10 pb-16">
          <div className="space-y-4 max-w-3xl">
            <p className="font-mono text-sm uppercase tracking-[0.14em] text-[#93A7C1]">
              FIORA · Analytics company
            </p>
            <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight leading-[1.05] text-[#EEF3F8]">
              Analytics, reimagined.
            </h1>
            <p className="text-lg sm:text-xl text-[#D0DCEA] leading-relaxed max-w-[65ch]">
              We turn complex systems into living pictures you can explore, test and decide on.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl">
            <a
              href="#reading-strata"
              className="p-5 rounded-2xl border border-[#E59A38]/32 bg-[#0F1929] hover:border-[#E59A38]/65 transition-colors space-y-1"
            >
              <div className="font-mono text-xs uppercase tracking-wider text-[#E59A38]">
                FIORA Strata
              </div>
              <div className="text-base font-medium text-[#EEF3F8]">
                See a bank as a living system
              </div>
            </a>

            <a
              href="#reading-iris"
              className="p-5 rounded-2xl border border-[#0DD3BC]/32 bg-[#0F1929] hover:border-[#0DD3BC]/65 transition-colors space-y-1"
            >
              <div className="font-mono text-xs uppercase tracking-wider text-[#0DD3BC]">
                FIORA Iris
              </div>
              <div className="text-base font-medium text-[#EEF3F8]">
                See a physical space as it really operates
              </div>
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onExitReadingView}
              className="px-5 py-3 rounded-xl text-sm font-semibold bg-[#EEF3F8] text-[#0A121F] hover:bg-white inline-flex items-center gap-2"
            >
              <Compass className="w-4 h-4" />
              Explore the 3D universe
            </button>
            <button
              type="button"
              onClick={() => jumpToContact({ product: 'not_sure' })}
              className="px-5 py-3 rounded-xl text-sm font-semibold border border-[#EEF3F8]/22 text-[#EEF3F8] hover:bg-white/8 inline-flex items-center gap-2"
            >
              Talk to FIORA
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* 2. THE PROBLEM: FRAGMENTED NUMBERS -> ONE LIVING PICTURE */}
        <section id="reading-approach" className="space-y-10 border-b border-[#EEF3F8]/10 pb-16">
          <div className="max-w-3xl space-y-3">
            <p className="font-mono text-xs uppercase tracking-wider text-[#7CC7E8]">
              Approach · Five Connected Dimensions
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#EEF3F8]">
              {FIORA_IDENTITY.beyondDashboards}
            </h2>
            <p className="text-base sm:text-lg text-[#C5D5E8] leading-relaxed max-w-[68ch]">
              Reports, dashboards, cameras, and spreadsheets each tell only part of the story. FIORA moves from fragmented data to one system you can observe, explore, and decide on.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-[#A6B9D1] mr-2">Show examples for:</span>
            {(['strata', 'iris'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setDimMode(m)}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium capitalize border transition-colors ${
                  dimMode === m
                    ? m === 'strata'
                      ? 'bg-[#E59A38] text-[#1A1004] border-[#E59A38] font-semibold'
                      : 'bg-[#0DD3BC] text-[#06181A] border-[#0DD3BC] font-semibold'
                    : 'bg-[#0F1929] border-[#EEF3F8]/14 text-[#B5C6DC]'
                }`}
              >
                FIORA {m}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ANALYTICAL_DIMENSIONS.map((dim) => (
              <div
                key={dim.id}
                className="p-6 rounded-2xl border border-[#EEF3F8]/12 bg-[#0F1929] space-y-2.5"
              >
                <div className="font-mono text-xs text-[#93A7C1]">
                  {dim.index} · DIMENSION
                </div>
                <h3 className="font-display text-xl font-bold text-[#EEF3F8]">
                  {dim.title}
                </h3>
                <p className="text-[15px] text-[#C5D5E8] leading-relaxed">{dim.summary}</p>
                <p
                  className="text-sm leading-relaxed pt-2 border-t border-[#EEF3F8]/10"
                  style={{ color: dimMode === 'strata' ? '#F2CFA0' : '#97F2E8' }}
                >
                  {dimMode === 'strata' ? dim.strataNote : dim.irisNote}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. FIORA STRATA */}
        <section id="reading-strata" className="space-y-10 border-b border-[#EEF3F8]/10 pb-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-3 max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-wider text-[#E59A38]">
                FIORA Strata · Institutional Analytics
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#EEF3F8]">
                {strata.headline}
              </h2>
              <p className="text-base sm:text-lg text-[#C5D5E8] leading-relaxed">
                {perspective === 'technology'
                  ? strata.technologyPerspective.processingSummary
                  : strata.businessPerspective.problemAddressed}
              </p>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-[#0F1929] border border-[#EEF3F8]/14 shrink-0 self-start">
              {(['business', 'technology'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPerspective(p)}
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-medium capitalize ${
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-[#0F1929] border border-[#EEF3F8]/10 space-y-1.5">
              <div className="font-mono text-xs uppercase text-[#93A7C1]">Problem</div>
              <p className="text-[15px] text-[#D0DCEA] leading-relaxed">
                {strata.contrastTraditional}
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[#0F1929] border border-[#E59A38]/28 space-y-1.5">
              <div className="font-mono text-xs uppercase text-[#E59A38]">Approach</div>
              <p className="text-[15px] text-[#EEF3F8] leading-relaxed">
                {strata.contrastFiora}
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[#0F1929] border border-[#EEF3F8]/10 space-y-1.5">
              <div className="font-mono text-xs uppercase text-[#93A7C1]">Result</div>
              <p className="text-[15px] text-[#D0DCEA] leading-relaxed">
                {strata.businessPerspective.operationalValue}
              </p>
            </div>
          </div>

          {/* 4 Strata Deep Dives */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.values(STRATA_CARD_DIVES).map((dive) => (
              <div
                key={dive.pillarId}
                className="p-5 rounded-2xl bg-[#0F1929] border border-[#EEF3F8]/12 space-y-2.5"
              >
                <div className="font-mono text-xs uppercase text-[#E59A38]">
                  {dive.whatYouSeeTitle}
                </div>
                <p className="text-base font-semibold text-[#EEF3F8]">
                  {dive.problemHeadline}
                </p>
                <p className="text-[15px] text-[#C5D5E8] leading-relaxed">
                  {perspective === 'technology' ? dive.techArchitectureNote : dive.howFioraSolves}
                </p>
                <div className="pt-2 border-t border-[#EEF3F8]/10 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#F2CFA0]">
                  <span>{dive.illustrativeLabel}</span>
                  <span>{dive.illustrativeBaseline} → {dive.illustrativeShift}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Scenario Shock Preview */}
          <div className="p-6 sm:p-7 rounded-2xl border border-[#E59A38]/40 bg-[#0F1929] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-mono text-xs uppercase text-[#E59A38]">
                  Scenario Lab · Illustrative Stress Preview
                </div>
                <h3 className="font-display text-xl font-bold text-[#EEF3F8]">
                  Adjust deposit outflow shock
                </h3>
              </div>
              <span className="font-mono text-sm px-2.5 py-1 rounded bg-[#E59A38]/15 text-[#F2CFA0]">
                Illustrative · {shockPct}% shock
              </span>
            </div>

            <input
              type="range"
              aria-label="Illustrative Scenario Lab shock level"
              min={0}
              max={100}
              value={shockPct}
              onChange={(e) => setShockPct(Number(e.target.value))}
              className="w-full accent-[#E59A38] cursor-pointer"
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className="p-3.5 rounded-xl bg-[#070D17] border border-[#EEF3F8]/10">
                <div className="text-xs text-[#93A7C1]">Illustrative Deposit Flow</div>
                <div className="font-mono text-lg font-semibold text-[#EEF3F8]">
                  {simMetrics.depositFlow}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#070D17] border border-[#EEF3F8]/10">
                <div className="text-xs text-[#93A7C1]">Illustrative LCR Buffer</div>
                <div className="font-mono text-lg font-semibold text-[#E59A38]">
                  {simMetrics.lcrBuffer}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#070D17] border border-[#EEF3F8]/10">
                <div className="text-xs text-[#93A7C1]">Illustrative Credit Provision</div>
                <div className="font-mono text-lg font-semibold text-[#EEF3F8]">
                  {simMetrics.creditProvision}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onWatchVideo('strata')}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#E59A38] text-[#1A1004] hover:bg-[#EDA94D] inline-flex items-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              Watch Strata film
            </button>
            <button
              type="button"
              onClick={() =>
                jumpToContact({ product: 'strata', environment: strata.audiences[0] })
              }
              className="px-4 py-2.5 rounded-xl text-sm font-medium border border-[#EEF3F8]/20 text-[#EEF3F8] hover:bg-white/8"
            >
              Discuss institutional deployment
            </button>
          </div>
        </section>

        {/* 4. FIORA IRIS */}
        <section id="reading-iris" className="space-y-10 border-b border-[#EEF3F8]/10 pb-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-3 max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-wider text-[#0DD3BC]">
                FIORA Iris · Physical &amp; Operational Video Analytics
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#EEF3F8]">
                {iris.headline}
              </h2>
              <p className="text-base sm:text-lg text-[#C5D5E8] leading-relaxed">
                {perspective === 'technology'
                  ? iris.technologyPerspective.processingSummary
                  : iris.businessPerspective.problemAddressed}
              </p>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#0DD3BC]/38 bg-[#0DD3BC]/10 text-sm font-medium text-[#97F2E8] shrink-0">
              <ShieldCheck className="w-4 h-4 text-[#0DD3BC]" />
              Does not store video
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-[#0F1929] border border-[#EEF3F8]/10 space-y-1.5">
              <div className="font-mono text-xs uppercase text-[#93A7C1]">Problem</div>
              <p className="text-[15px] text-[#D0DCEA] leading-relaxed">
                {iris.contrastTraditional}
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[#0F1929] border border-[#0DD3BC]/28 space-y-1.5">
              <div className="font-mono text-xs uppercase text-[#0DD3BC]">Approach</div>
              <p className="text-[15px] text-[#EEF3F8] leading-relaxed">
                {iris.contrastFiora}
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[#0F1929] border border-[#EEF3F8]/10 space-y-1.5">
              <div className="font-mono text-xs uppercase text-[#93A7C1]">Result</div>
              <p className="text-[15px] text-[#D0DCEA] leading-relaxed">
                {iris.businessPerspective.operationalValue}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.values(IRIS_CARD_DIVES).map((dive) => (
              <div
                key={dive.pillarId}
                className="p-5 rounded-2xl bg-[#0F1929] border border-[#EEF3F8]/12 space-y-2.5"
              >
                <div className="font-mono text-xs uppercase text-[#0DD3BC]">
                  {dive.whatYouSeeTitle}
                </div>
                <p className="text-base font-semibold text-[#EEF3F8]">
                  {dive.problemHeadline}
                </p>
                <p className="text-[15px] text-[#C5D5E8] leading-relaxed">
                  {perspective === 'technology' ? dive.techArchitectureNote : dive.howFioraSolves}
                </p>
                <div className="pt-2 border-t border-[#EEF3F8]/10 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#97F2E8]">
                  <span>{dive.illustrativeLabel}</span>
                  <span>{dive.illustrativeBaseline} · {dive.illustrativeShift}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onWatchVideo('iris')}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#0DD3BC] text-[#06181A] hover:bg-[#24E3CE] inline-flex items-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              Watch Iris film
            </button>
            <button
              type="button"
              onClick={() =>
                jumpToContact({ product: 'iris', environment: iris.audiences[0] })
              }
              className="px-4 py-2.5 rounded-xl text-sm font-medium border border-[#EEF3F8]/20 text-[#EEF3F8] hover:bg-white/8"
            >
              Discuss operational deployment
            </button>
          </div>
        </section>

        {/* 5. INSIGHTS (3 Concise Essays) */}
        <section id="reading-insights" className="space-y-8 border-b border-[#EEF3F8]/10 pb-16">
          <div className="space-y-2 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-wider text-[#7CC7E8]">
              Insights · Three Core Essays
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#EEF3F8]">
              Analytical perspectives.
            </h2>
          </div>

          <div className="space-y-4">
            {INSIGHT_ARTICLES.map((art) => {
              const isOpen = expandedEssayId === art.id;
              return (
                <article
                  key={art.id}
                  className="rounded-2xl border border-[#EEF3F8]/12 bg-[#0F1929] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedEssayId(isOpen ? null : art.id)}
                    className="w-full p-6 text-left flex items-start justify-between gap-4 hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="font-mono text-xs uppercase tracking-wider text-[#7CC7E8]">
                        {art.category} · {art.readTime}
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-[#EEF3F8]">
                        {art.title}
                      </h3>
                      <p className="text-[15px] text-[#C5D5E8] max-w-[68ch] leading-relaxed">
                        {art.summary}
                      </p>
                    </div>
                    <span className="p-2 text-[#93A7C1] shrink-0">
                      {isOpen ? (
                        <ChevronUp className="w-5 h-5" />
                      ) : (
                        <ChevronDown className="w-5 h-5" />
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 pt-2 border-t border-[#EEF3F8]/10 space-y-5 max-w-[68ch]">
                      <ul className="space-y-1.5 text-sm text-[#EEF3F8]">
                        {art.keyTakeaways.map((kt) => (
                          <li key={kt}>— {kt}</li>
                        ))}
                      </ul>
                      <div className="space-y-4">
                        {art.sections.map((sec) => (
                          <div key={sec.heading} className="space-y-1.5">
                            <h4 className="text-base font-semibold text-[#EEF3F8]">
                              {sec.heading}
                            </h4>
                            <p className="text-[16px] text-[#C5D5E8] leading-relaxed">
                              {sec.body}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* 6. ABOUT */}
        <section id="reading-about" className="space-y-8 border-b border-[#EEF3F8]/10 pb-16">
          <div className="max-w-3xl space-y-4">
            <p className="font-mono text-xs uppercase tracking-wider text-[#93A7C1]">
              About FIORA
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#EEF3F8]">
              {FIORA_IDENTITY.supportingIdea}
            </h2>
            <p className="text-base sm:text-lg text-[#C5D5E8] leading-relaxed max-w-[68ch]">
              {FIORA_IDENTITY.corporateDefinition}
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#F4F7FB] flex items-center justify-between max-w-xl">
            <img
              src={BRAND_ASSETS.gridLogoFull}
              alt="FIORA — Data / Models / Decisions"
              referrerPolicy="no-referrer"
              className="h-10 sm:h-12 w-auto object-contain"
            />
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {FIORA_BOUNDARIES.map((line) => (
              <li
                key={line}
                className="p-4 rounded-xl bg-[#0F1929] border border-[#EEF3F8]/10 text-[15px] text-[#D0DCEA] leading-relaxed"
              >
                — {line}
              </li>
            ))}
          </ul>
        </section>

        {/* 7. CONTACT */}
        <section id="reading-contact" className="scroll-mt-20">
          <ContactPage prefill={contactPrefill} />
        </section>
      </main>
    </div>
  );
};
