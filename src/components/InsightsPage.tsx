/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  X,
} from 'lucide-react';
import { INQUIRY_TRACKS, INSIGHT_ARTICLES } from '../data/fioraContent.ts';
import {
  ContactPrefill,
  InsightArticle,
  InsightCategory,
  ProductPerspective,
  RouteId,
} from '../types/index.ts';
import { HonestyTag } from './HonestyTag.tsx';
import { trackEvent } from '../lib/analytics.ts';

interface InsightsPageProps {
  onNavigate: (
    route: RouteId,
    opts?: { perspective?: ProductPerspective; prefill?: ContactPrefill }
  ) => void;
}

const CATEGORIES: InsightCategory[] = ['All', 'Systems', 'Strata', 'Iris', 'Architecture'];
const SUBSCRIBERS_KEY = 'fiora_insights_subscriber';

export const InsightsPage: React.FC<InsightsPageProps> = ({ onNavigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<InsightCategory>('All');
  const [activeArticle, setActiveArticle] = useState<InsightArticle | null>(null);
  const [email, setEmail] = useState('');
  const [savedEmail, setSavedEmail] = useState<string>(() => {
    try {
      return window.localStorage.getItem(SUBSCRIBERS_KEY) || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    if (!activeArticle) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        setActiveArticle(null);
      }
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [activeArticle]);

  const filteredArticles =
    selectedCategory === 'All'
      ? INSIGHT_ARTICLES
      : INSIGHT_ARTICLES.filter((a) => a.category === selectedCategory);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) return;
    try {
      window.localStorage.setItem(SUBSCRIBERS_KEY, cleaned);
    } catch {
      // Storage unavailable
    }
    setSavedEmail(cleaned);
    setEmail('');
    trackEvent('cta_clicked', { label: 'insights_subscribe', location: 'insights' });
  };

  const handleUnsubscribe = () => {
    try {
      window.localStorage.removeItem(SUBSCRIBERS_KEY);
    } catch {
      // Ignore
    }
    setSavedEmail('');
  };

  const categoryColor = (cat: InsightArticle['category']) =>
    cat === 'Strata'
      ? '#E59A38'
      : cat === 'Iris'
      ? '#0DD3BC'
      : '#EEF3F8';

  return (
    <div className="bg-[#0A121F] text-[#EEF3F8] py-20">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-14">
        {/* Header */}
        <div className="max-w-2xl space-y-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-[#93A7C1] uppercase tracking-wider">
              Insights
            </span>
            <HonestyTag status="live" />
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#EEF3F8]">
            Analytical notes &amp; perspectives.
          </h1>
          <p className="text-sm sm:text-base text-[#B5C6DC] leading-relaxed">
            Technical and strategic writing on representing complex institutions, designing ontologies, and extracting privacy-first operational understanding from live environments.
          </p>
        </div>

        {/* Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter insights by topic"
          className="flex flex-wrap items-center gap-2 border-b border-[#EEF3F8]/10 pb-4"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC] ${
                  active
                    ? 'bg-[#EEF3F8] text-[#0A121F] border-[#EEF3F8]'
                    : 'bg-[#0F1929] text-[#93A7C1] border-[#EEF3F8]/10 hover:text-[#EEF3F8] hover:border-[#EEF3F8]/30'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredArticles.map((article) => {
            const accent = categoryColor(article.category);
            return (
              <article
                key={article.id}
                className="p-7 rounded-2xl border border-[#EEF3F8]/10 bg-[#0F1929] hover:border-[#EEF3F8]/25 transition-colors flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                    <span style={{ color: accent }} className="uppercase tracking-wider">
                      {article.category}
                    </span>
                    <span className="text-[#93A7C1] inline-flex items-center gap-1.5">
                      <Clock className="w-3 h-3" />
                      {article.readTime}
                      {article.publishedDate ? ` · ${article.publishedDate}` : ''}
                    </span>
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#EEF3F8] leading-snug">
                    {article.title}
                  </h2>
                  <p className="text-sm text-[#93A7C1] leading-relaxed">
                    {article.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#EEF3F8]/10 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setActiveArticle(article)}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#EEF3F8] hover:text-[#0DD3BC] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC] rounded"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Read note
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  {article.relatedProduct !== 'both' && (
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(article.relatedProduct as RouteId, { perspective: 'business' })
                      }
                      className="text-[11px] font-mono hover:underline"
                      style={{ color: accent }}
                    >
                      Explore {article.relatedProduct === 'strata' ? 'Strata' : 'Iris'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Core Research Tracks */}
        <div className="space-y-5 pt-4">
          <div className="font-mono text-xs text-[#93A7C1] uppercase tracking-wider">
            Research Themes
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {INQUIRY_TRACKS.map((track) => (
              <div
                key={track.id}
                className="p-5 rounded-2xl border border-[#EEF3F8]/10 bg-[#0F1929]/65"
              >
                <div className="text-sm font-semibold text-[#EEF3F8]">{track.title}</div>
                <p className="text-xs text-[#93A7C1] mt-2 leading-relaxed">{track.scope}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Release Subscription Band */}
        <div className="p-8 rounded-2xl border border-[#EEF3F8]/10 bg-[#0F1929] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="text-lg font-semibold text-[#EEF3F8]">
              Receive new analytical notes
            </h2>
            <p className="text-xs sm:text-sm text-[#93A7C1] leading-relaxed">
              Occasional technical notes on institutional modelling, counterfactual simulation, and privacy-first video analytics.
            </p>
          </div>

          <div className="w-full lg:w-auto lg:min-w-[360px]">
            {savedEmail ? (
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#0A121F] border border-[#0DD3BC]/40 text-xs">
                <span className="inline-flex items-center gap-2 text-[#0DD3BC] font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Subscribed: <span className="text-[#EEF3F8]">{savedEmail}</span>
                </span>
                <button
                  type="button"
                  onClick={handleUnsubscribe}
                  className="font-mono text-[11px] text-[#93A7C1] hover:text-[#EEF3F8] underline"
                >
                  Change
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@organisation.com"
                  aria-label="Work email for analytical notes"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-[#0A121F] border border-[#EEF3F8]/15 text-xs text-[#EEF3F8] placeholder-[#93A7C1]/60 focus:outline-none focus:border-[#0DD3BC] focus:ring-1 focus:ring-[#0DD3BC]"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#EEF3F8] text-[#0A121F] hover:bg-white text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC]"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="pt-4 border-t border-[#EEF3F8]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <span className="text-xs text-[#93A7C1]">
            Want to discuss how these ideas apply inside your organisation?
          </span>
          <button
            type="button"
            onClick={() => onNavigate('contact', { prefill: { product: 'not_sure' } })}
            className="text-xs font-medium text-[#0DD3BC] hover:underline inline-flex items-center gap-1.5"
          >
            Talk to FIORA
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Full Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#050A12]/88 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-reader-title"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="relative w-full max-w-3xl max-h-[90vh] flex flex-col bg-[#0A121F] border border-[#EEF3F8]/15 rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#EEF3F8]/10 bg-[#0F1929] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-[11px] font-mono">
                <span
                  style={{ color: categoryColor(activeArticle.category) }}
                  className="uppercase tracking-wider"
                >
                  {activeArticle.category}
                </span>
                <span className="text-[#93A7C1]">
                  {activeArticle.readTime} &middot; {activeArticle.publishedDate}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article"
                className="p-1.5 rounded-lg text-[#93A7C1] hover:text-[#EEF3F8] hover:bg-[#142238] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-10 overflow-y-auto space-y-8">
              <div className="space-y-4">
                <h2
                  id="article-reader-title"
                  className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#EEF3F8] leading-tight"
                >
                  {activeArticle.title}
                </h2>
                <p className="text-base text-[#B5C6DC] leading-relaxed">
                  {activeArticle.summary}
                </p>
              </div>

              <div className="p-5 rounded-xl bg-[#0F1929] border border-[#EEF3F8]/10 space-y-2.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#93A7C1]">
                  Key takeaways
                </div>
                <ul className="space-y-2 text-xs sm:text-sm text-[#EEF3F8]">
                  {activeArticle.keyTakeaways.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <span style={{ color: categoryColor(activeArticle.category) }}>&mdash;</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-6">
                {activeArticle.sections.map((section) => (
                  <section key={section.heading} className="space-y-2">
                    <h3 className="text-lg font-semibold text-[#EEF3F8]">
                      {section.heading}
                    </h3>
                    <p className="text-sm text-[#B5C6DC] leading-relaxed">
                      {section.body}
                    </p>
                  </section>
                ))}
              </div>

              <div className="pt-6 border-t border-[#EEF3F8]/10 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-3">
                  {activeArticle.relatedProduct !== 'iris' && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveArticle(null);
                        onNavigate('strata', { perspective: 'business' });
                      }}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#E59A38] text-[#1A1004] hover:bg-[#EDA94D] inline-flex items-center gap-1.5"
                    >
                      Explore Strata <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {activeArticle.relatedProduct !== 'strata' && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveArticle(null);
                        onNavigate('iris', { perspective: 'business' });
                      }}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0DD3BC] text-[#06181A] hover:bg-[#24E3CE] inline-flex items-center gap-1.5"
                    >
                      Explore Iris <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const prefillProduct =
                      activeArticle.relatedProduct === 'both'
                        ? 'not_sure'
                        : activeArticle.relatedProduct;
                    setActiveArticle(null);
                    onNavigate('contact', { prefill: { product: prefillProduct } });
                  }}
                  className="text-xs font-medium text-[#EEF3F8] hover:text-[#0DD3BC] underline underline-offset-4"
                >
                  Discuss this topic
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
