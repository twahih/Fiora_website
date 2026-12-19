/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, Maximize2, FileText } from 'lucide-react';
import { PRODUCTS, BRAND_ASSETS } from '../data/fioraContent.ts';
import {
  ContactPrefill,
  ProductId,
  ProductPerspective,
  RouteId,
} from '../types/index.ts';
import { HonestyTag } from './HonestyTag.tsx';
import { StrataLayersVisual } from './StrataLayersVisual.tsx';
import { IrisSplitVisual } from './IrisSplitVisual.tsx';
import { trackEvent } from '../lib/analytics.ts';

interface ProductDetailPageProps {
  productId: ProductId;
  initialPerspective?: ProductPerspective;
  embedded?: boolean;
  onNavigate: (
    route: RouteId,
    opts?: { perspective?: ProductPerspective; prefill?: ContactPrefill }
  ) => void;
  onWatchVideo: (productId: ProductId) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  productId,
  initialPerspective = 'business',
  embedded = false,
  onNavigate,
  onWatchVideo,
}) => {
  const product = PRODUCTS.find((p) => p.id === productId) || PRODUCTS[0];
  const sibling = PRODUCTS.find((p) => p.id !== productId) || PRODUCTS[1];

  const [perspective, setPerspective] = useState<ProductPerspective>(initialPerspective);
  const [showTranscript, setShowTranscript] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setPerspective(initialPerspective);
    trackEvent('product_page_opened', { product: productId, perspective: initialPerspective });
  }, [initialPerspective, productId]);

  // Auto-pause inline video when scrolled off-screen
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting && !video.paused) {
            video.pause();
          }
        });
      },
      { threshold: 0.15 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [productId]);

  const handleTogglePerspective = (next: ProductPerspective) => {
    setPerspective(next);
    trackEvent('view_toggled', { product: productId, perspective: next });
    const nextHash = `#/${productId}?${next}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  };

  const handleSeek = (seconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = seconds;
    trackEvent('video_played', { product: productId, context: 'inline' });
    video.play().catch(() => {
      video.muted = true;
      video.play().catch(() => {});
    });
  };

  const handlePrimaryCta = (location: string) => {
    trackEvent('cta_clicked', {
      label: product.businessPerspective.ctaLabel,
      product: productId,
      location,
    });
    onNavigate('contact', {
      prefill: {
        product: productId,
        environment: product.audiences[0],
      },
    });
  };

  return (
    <div className="bg-[#0A121F] text-[#EEF3F8]">
      {/* Product Header & Business / Technology Toggle */}
      <section className={`${embedded ? 'pt-7 pb-10' : 'pt-10 pb-12'} border-b border-[#EEF3F8]/10`}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {!embedded && (
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="text-xs font-mono text-[#93A7C1] hover:text-[#EEF3F8] inline-flex items-center gap-2 mb-8 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              FIORA
            </button>
          )}

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              <div className="flex items-center gap-4">
                <img
                  src={product.logoSrc}
                  alt={product.fullName}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 object-contain rounded-2xl shrink-0"
                />
                <div>
                  <div
                    className="text-xs font-mono uppercase tracking-wider"
                    style={{ color: product.accentHex }}
                  >
                    {product.categoryLabel}
                  </div>
                  <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#EEF3F8]">
                    {product.fullName}
                  </h1>
                </div>
              </div>

              <div className="text-lg sm:text-xl font-medium text-[#EEF3F8]">
                {product.headline}
              </div>

              <p className="text-sm sm:text-base text-[#93A7C1] leading-relaxed">
                {product.summary}
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handlePrimaryCta('product_hero')}
                  style={{
                    backgroundColor: product.accentHex,
                    color: product.accentTextOnFill,
                  }}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EEF3F8]"
                >
                  {product.businessPerspective.ctaLabel}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleTogglePerspective('technology')}
                  className="px-4 py-2.5 rounded-xl text-xs font-medium text-[#EEF3F8] border border-[#EEF3F8]/14 hover:bg-white/6 transition-colors"
                >
                  Explore capabilities
                </button>
              </div>
            </div>

            {/* In-Place Business / Technology Switch */}
            <div className="shrink-0">
              <div className="text-[11px] font-mono text-[#93A7C1] uppercase tracking-wider mb-2">
                View perspective
              </div>
              <div
                role="tablist"
                aria-label={`${product.fullName} view mode`}
                className="inline-flex bg-[#0F1929] p-1 rounded-xl border border-[#EEF3F8]/14"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={perspective === 'business'}
                  onClick={() => handleTogglePerspective('business')}
                  className={`px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC] ${
                    perspective === 'business'
                      ? 'bg-[#EEF3F8] text-[#0A121F]'
                      : 'text-[#93A7C1] hover:text-[#EEF3F8]'
                  }`}
                >
                  Business view
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={perspective === 'technology'}
                  onClick={() => handleTogglePerspective('technology')}
                  className={`px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC] ${
                    perspective === 'technology'
                      ? 'bg-[#EEF3F8] text-[#0A121F]'
                      : 'text-[#93A7C1] hover:text-[#EEF3F8]'
                  }`}
                >
                  Technology view
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SIGNATURE INTERACTIVE VISUAL */}
      <section className="py-12 border-b border-[#EEF3F8]/10 bg-[#070D17]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {product.id === 'strata' ? (
            <StrataLayersVisual />
          ) : (
            <IrisSplitVisual
              videoSrc={product.videoSrc}
              fallbackVideoSrc={product.videoFallbackSrc}
              posterSrc={product.posterSrc}
              onPlay={() => trackEvent('video_played', { product: 'iris', context: 'inline' })}
            />
          )}
        </div>
      </section>

      {/* SWITCHABLE VIEW: Business vs Technology */}
      {perspective === 'business' ? (
        <section className="py-16 border-b border-[#EEF3F8]/10">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="p-7 rounded-2xl bg-[#0F1929] border border-[#EEF3F8]/10 space-y-3">
                <div className="text-xs font-mono uppercase tracking-wider text-[#93A7C1]">
                  The gap it addresses
                </div>
                <p className="text-sm sm:text-base text-[#EEF3F8] leading-relaxed">
                  {product.businessPerspective.problemAddressed}
                </p>
              </div>

              <div className="p-7 rounded-2xl bg-[#0F1929] border border-[#EEF3F8]/10 space-y-4">
                <div
                  className="text-xs font-mono uppercase tracking-wider"
                  style={{ color: product.accentHex }}
                >
                  Questions it helps answer
                </div>
                <ul className="space-y-2.5 text-sm text-[#EEF3F8]">
                  {product.businessPerspective.questionsAnswered.map((q) => (
                    <li key={q} className="flex items-start gap-2.5">
                      <span style={{ color: product.accentHex }}>&mdash;</span>
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-6 rounded-2xl bg-[#0F1929]/70 border border-[#EEF3F8]/10">
                  <div className="text-xs font-mono text-[#93A7C1] mb-1.5">
                    Conventional reporting
                  </div>
                  <p className="text-xs text-[#B5C6DC] leading-relaxed">
                    {product.contrastTraditional}
                  </p>
                </div>
                <div className="p-6 rounded-2xl bg-[#142238] border border-[#EEF3F8]/15">
                  <div
                    className="text-xs font-mono mb-1.5"
                    style={{ color: product.accentHex }}
                  >
                    With {product.fullName}
                  </div>
                  <p className="text-xs text-[#EEF3F8] leading-relaxed">
                    {product.contrastFiora}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="p-7 rounded-2xl bg-[#0F1929] border border-[#EEF3F8]/10 space-y-4">
                <div className="text-xs font-mono uppercase tracking-wider text-[#93A7C1]">
                  What organisations gain
                </div>
                <ul className="space-y-2.5 text-xs sm:text-sm text-[#B5C6DC] leading-relaxed">
                  {product.businessPerspective.whatOrganisationsGain.map((item) => (
                    <li key={item}>&middot; {item}</li>
                  ))}
                </ul>
              </div>

              <div className="p-7 rounded-2xl bg-[#0F1929] border border-[#EEF3F8]/10 space-y-3">
                <div className="text-xs font-mono uppercase tracking-wider text-[#93A7C1]">
                  Who it is for
                </div>
                <ul className="space-y-2 text-xs text-[#EEF3F8]">
                  {product.businessPerspective.relevantEnvironments.map((env) => (
                    <li key={env}>&middot; {env}</li>
                  ))}
                </ul>
                <p className="pt-3 border-t border-[#EEF3F8]/10 text-xs text-[#93A7C1] leading-relaxed">
                  {product.originNote}
                </p>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="py-16 border-b border-[#EEF3F8]/10">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-4 p-6 rounded-2xl bg-[#0F1929] border border-[#EEF3F8]/10 space-y-3">
                <div className="text-xs font-mono uppercase tracking-wider text-[#93A7C1]">
                  Data &amp; inputs
                </div>
                <ul className="space-y-2 text-xs text-[#EEF3F8] leading-relaxed">
                  {product.technologyPerspective.dataInputs.map((d) => (
                    <li key={d}>&mdash; {d}</li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-4 p-6 rounded-2xl bg-[#0F1929] border border-[#EEF3F8]/10 space-y-3">
                <div
                  className="text-xs font-mono uppercase tracking-wider"
                  style={{ color: product.accentHex }}
                >
                  Modelling &amp; processing
                </div>
                <ul className="space-y-2 text-xs text-[#EEF3F8] leading-relaxed">
                  {product.technologyPerspective.modellingApproaches.map((m) => (
                    <li key={m}>&mdash; {m}</li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-4 p-6 rounded-2xl bg-[#0F1929] border border-[#EEF3F8]/10 space-y-3">
                <div className="text-xs font-mono uppercase tracking-wider text-[#93A7C1]">
                  Architecture status
                </div>
                <p className="text-xs text-[#B5C6DC] leading-relaxed">
                  {product.technologyPerspective.processingSummary}
                </p>
                <p className="text-xs text-[#93A7C1] leading-relaxed pt-2 border-t border-[#EEF3F8]/10">
                  {product.technologyPerspective.currentVsDirectionNote}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {product.technologyPerspective.elements.map((el, idx) => (
                <div
                  key={el.label}
                  className="p-5 rounded-2xl bg-[#0F1929] border border-[#EEF3F8]/10 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-[#93A7C1] tabular-nums">
                        0{idx + 1}
                      </span>
                      <HonestyTag status={el.status} />
                    </div>
                    <div className="text-sm font-semibold text-[#EEF3F8]">
                      {el.label}
                    </div>
                    <p className="text-xs text-[#93A7C1] leading-relaxed">
                      {el.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CINEMATIC PROOF: Product Film + Transcript Summary */}
      <section className="py-16 border-b border-[#EEF3F8]/10 bg-[#070D17]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <HonestyTag status="live" />
                <span className="font-mono text-xs text-[#93A7C1] uppercase tracking-wider">
                  Product demonstration film
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#EEF3F8]">
                Inside {product.fullName}
              </h2>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setShowTranscript((v) => !v)}
                className="text-xs font-mono text-[#93A7C1] hover:text-[#EEF3F8] inline-flex items-center gap-1.5"
                aria-expanded={showTranscript}
              >
                <FileText className="w-3.5 h-3.5" />
                {showTranscript ? 'Hide transcript' : 'Transcript summary'}
              </button>
              <button
                type="button"
                onClick={() => {
                  trackEvent('video_played', { product: productId, context: 'modal' });
                  onWatchVideo(product.id);
                }}
                className="text-xs font-mono inline-flex items-center gap-1.5 hover:underline"
                style={{ color: product.accentHex }}
              >
                <Maximize2 className="w-3.5 h-3.5" />
                Chapter modal
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 rounded-2xl overflow-hidden border border-[#EEF3F8]/12 bg-black">
              <video
                ref={videoRef}
                key={product.id}
                poster={product.posterSrc}
                controls
                preload="metadata"
                playsInline
                onPlay={() => trackEvent('video_played', { product: productId, context: 'inline' })}
                className="w-full aspect-video object-contain bg-black"
              >
                <source src={product.videoSrc} type="video/mp4" />
                <source src={product.videoFallbackSrc} type="video/mp4" />
              </video>
            </div>

            <div className="lg:col-span-4 space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {product.chapters.map((ch, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSeek(ch.time)}
                  className="w-full text-left p-3 rounded-xl bg-[#0F1929] border border-[#EEF3F8]/10 hover:border-[#EEF3F8]/25 transition-colors flex items-start gap-3"
                >
                  <span
                    className="font-mono text-[11px] shrink-0 mt-0.5 tabular-nums"
                    style={{ color: product.accentHex }}
                  >
                    {Math.floor(ch.time / 60)}:{String(ch.time % 60).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#EEF3F8]">{ch.title}</div>
                    <div className="text-[11px] text-[#93A7C1] mt-0.5">{ch.description}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {showTranscript && (
            <div className="p-6 rounded-2xl bg-[#0F1929] border border-[#EEF3F8]/10 space-y-2">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#93A7C1]">
                Accessible Transcript Summary
              </div>
              <ul className="space-y-1.5 text-xs text-[#B5C6DC] leading-relaxed">
                {product.transcriptSummary.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          )}

          {product.id === 'iris' && (
            <div className="rounded-2xl overflow-hidden border border-[#EEF3F8]/10">
              <img
                src={BRAND_ASSETS.irisBanner}
                alt="FIORA Iris — Analytics from live video"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-cover"
              />
            </div>
          )}

          {/* Repeated Primary CTA after proof section */}
          <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#EEF3F8]/10">
            <p className="text-sm text-[#B5C6DC]">
              "{product.centralProposition}"
            </p>
            <button
              type="button"
              onClick={() => handlePrimaryCta('after_proof')}
              style={{
                backgroundColor: product.accentHex,
                color: product.accentTextOnFill,
              }}
              className="px-6 py-3 rounded-xl text-xs font-semibold inline-flex items-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              {product.businessPerspective.ctaLabel}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* HONESTY PANEL: "What's real today" */}
      <section className="py-16 border-b border-[#EEF3F8]/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="font-mono text-xs text-[#93A7C1] uppercase tracking-wider mb-1">
                What's real today
              </div>
              <h2 className="font-display text-2xl font-bold text-[#EEF3F8]">
                Inside {product.fullName}
              </h2>
            </div>
            <span className="text-xs text-[#93A7C1]">
              LIVE NOW · IN DEVELOPMENT · CONCEPT
            </span>
          </div>

          <div className="divide-y divide-[#EEF3F8]/10 rounded-2xl border border-[#EEF3F8]/10 bg-[#0F1929] overflow-hidden">
            {product.whatsRealToday.map((item) => (
              <div
                key={item.capability}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="text-sm font-medium text-[#EEF3F8]">{item.capability}</div>
                  <div className="text-xs text-[#93A7C1]">{item.note}</div>
                </div>
                <HonestyTag status={item.status} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Strategic Relationship & Complementary Product */}
      <section className="py-14 bg-[#070D17]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-2">
            <div className="flex items-center gap-2.5">
              <HonestyTag status="module" />
              <span className="font-mono text-xs text-[#93A7C1] uppercase tracking-wider">
                Unified philosophy
              </span>
            </div>
            <p className="text-sm text-[#B5C6DC] leading-relaxed">
              {product.complementaryPossibility}
            </p>
          </div>

          <div className="lg:col-span-5">
            <button
              type="button"
              onClick={() => onNavigate(sibling.id, { perspective })}
              className="w-full p-5 rounded-2xl border border-[#EEF3F8]/12 hover:border-[#EEF3F8]/30 bg-[#0F1929] text-left transition-colors flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <img
                  src={sibling.logoSrc}
                  alt={sibling.fullName}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 object-contain rounded-xl"
                />
                <div>
                  <div className="text-[11px] font-mono text-[#93A7C1] uppercase">
                    Complementary Product
                  </div>
                  <div className="text-sm font-semibold text-[#EEF3F8] mt-0.5">
                    {sibling.fullName} &mdash; {sibling.categoryLabel}
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#93A7C1] shrink-0" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
