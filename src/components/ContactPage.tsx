/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Mail,
  Phone,
  RotateCcw,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig.ts';
import { ContactPrefill, InquiryFormData, SavedInquiry } from '../types/index.ts';
import { trackEvent } from '../lib/analytics.ts';

interface ContactPageProps {
  prefill?: ContactPrefill;
}

const STORAGE_KEY = 'fiora_walkthrough_requests';

const PRODUCT_OPTIONS: {
  id: InquiryFormData['product'];
  label: string;
  hint: string;
  accent: string;
}[] = [
  {
    id: 'strata',
    label: 'FIORA Strata',
    hint: 'Institutional & financial',
    accent: '#E59A38',
  },
  {
    id: 'iris',
    label: 'FIORA Iris',
    hint: 'Physical & operational video',
    accent: '#0DD3BC',
  },
  {
    id: 'not_sure',
    label: 'Help us choose',
    hint: 'Map the right fit together',
    accent: '#EEF3F8',
  },
];

function loadSavedRequests(): SavedInquiry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedInquiry[]) : [];
  } catch {
    return [];
  }
}

export const ContactPage: React.FC<ContactPageProps> = ({ prefill }) => {
  const [formData, setFormData] = useState<InquiryFormData>({
    fullName: '',
    workEmail: '',
    organization: '',
    product: prefill?.product || 'not_sure',
    roleOrEnvironment: prefill?.environment || '',
    honeypot: '',
  });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'submitted' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);
  const [copiedBrief, setCopiedBrief] = useState<boolean>(false);
  const [latestReceipt, setLatestReceipt] = useState<SavedInquiry | null>(null);
  const [savedHistory, setSavedHistory] = useState<SavedInquiry[]>(() => loadSavedRequests());
  const startedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!prefill) return;
    setFormData((prev) => ({
      ...prev,
      product: prefill.product || prev.product,
      roleOrEnvironment: prefill.environment ? prefill.environment : prev.roleOrEnvironment,
    }));
  }, [prefill]);

  const markStarted = () => {
    if (!startedRef.current) {
      startedRef.current = true;
      trackEvent('form_started', { product: formData.product });
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.contactEmail);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Clipboard API may be restricted inside sandboxed iframes.
    }
  };

  const formatBriefText = (item: SavedInquiry) => {
    const productName =
      item.product === 'strata'
        ? 'FIORA Strata'
        : item.product === 'iris'
        ? 'FIORA Iris'
        : 'FIORA (Discovery)';
    return [
      `FIORA Walkthrough Request (${item.refId})`,
      `Submitted: ${new Date(item.submittedAt).toLocaleString()}`,
      `Name: ${item.fullName}`,
      `Email: ${item.workEmail}`,
      `Organisation: ${item.organization || 'Not specified'}`,
      `Product: ${productName}`,
      `Role / Environment: ${item.roleOrEnvironment || 'Not specified'}`,
    ].join('\n');
  };

  const handleCopyBrief = async () => {
    if (!latestReceipt) return;
    try {
      await navigator.clipboard.writeText(formatBriefText(latestReceipt));
      setCopiedBrief(true);
      window.setTimeout(() => setCopiedBrief(false), 2200);
    } catch {
      // Ignore if clipboard blocked
    }
  };

  const handleDownloadBrief = () => {
    if (!latestReceipt) return;
    const blob = new Blob([formatBriefText(latestReceipt)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${latestReceipt.refId.toLowerCase()}-fiora-request.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const persistLocal = (entry: SavedInquiry) => {
    const updated = [entry, ...savedHistory].slice(0, 5);
    setSavedHistory(updated);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota issues
    }
  };

  const submitForm = async () => {
    if (formData.honeypot.trim().length > 0) {
      setStatus('submitted');
      return;
    }

    if (!formData.fullName.trim() || !formData.workEmail.trim()) {
      setErrorMessage('Please enter your name and work email.');
      setStatus('error');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.workEmail.trim())) {
      setErrorMessage('Please enter a valid work email address.');
      setStatus('error');
      return;
    }

    setErrorMessage('');
    setStatus('submitting');

    const refId = `FIO-${Math.floor(1000 + Math.random() * 9000)}`;
    const submittedAt = new Date().toISOString();

    const baseEntry: SavedInquiry = {
      refId,
      fullName: formData.fullName.trim(),
      workEmail: formData.workEmail.trim(),
      organization: formData.organization.trim(),
      product: formData.product,
      roleOrEnvironment: formData.roleOrEnvironment.trim(),
      submittedAt,
      delivery: SITE_CONFIG.contactEndpoint ? 'endpoint' : 'local',
    };

    if (!SITE_CONFIG.contactEndpoint) {
      persistLocal(baseEntry);
      setLatestReceipt(baseEntry);
      trackEvent('form_submitted', { product: formData.product, delivery: 'local' });
      setStatus('submitted');
      return;
    }

    try {
      const response = await fetch(SITE_CONFIG.contactEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ ...baseEntry, source: 'fiora-website' }),
      });

      if (!response.ok) {
        throw new Error(`Submission returned status ${response.status}`);
      }

      persistLocal(baseEntry);
      setLatestReceipt(baseEntry);
      trackEvent('form_submitted', { product: formData.product, delivery: 'endpoint' });
      setStatus('submitted');
    } catch {
      setErrorMessage(
        `We could not send your request right now. Please retry or email ${SITE_CONFIG.contactEmail} directly.`
      );
      setStatus('error');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitForm();
  };

  const productLabel =
    (latestReceipt?.product || formData.product) === 'strata'
      ? 'FIORA Strata'
      : (latestReceipt?.product || formData.product) === 'iris'
      ? 'FIORA Iris'
      : 'FIORA';

  const mailtoFallback = latestReceipt
    ? `mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(
        `20-minute walkthrough request — ${productLabel} (${latestReceipt.refId})`
      )}&body=${encodeURIComponent(formatBriefText(latestReceipt))}`
    : `mailto:${SITE_CONFIG.contactEmail}`;

  return (
    <div className="bg-[#0A121F] text-[#EEF3F8] py-20">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-14">
          <div className="font-mono text-xs text-[#93A7C1] tracking-wider uppercase mb-3">
            Contact
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#EEF3F8]">
            Discuss an application.
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#B5C6DC] leading-relaxed">
            Share your institutional or operational environment for a focused 20-minute walkthrough of FIORA Strata or FIORA Iris.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Verified Direct Channels */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-6 rounded-2xl bg-[#0F1929] border border-[#EEF3F8]/10">
              <div className="flex items-center gap-2 font-mono text-xs text-[#93A7C1] mb-2">
                <Mail className="w-4 h-4 text-[#0DD3BC]" />
                Direct Email
              </div>
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="text-sm font-semibold text-[#EEF3F8] hover:text-[#0DD3BC] transition-colors break-all"
              >
                {SITE_CONFIG.contactEmail}
              </a>
              <div className="mt-3">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#93A7C1] hover:text-[#EEF3F8] transition-colors"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#0DD3BC]" />
                      Copied email address
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy email
                    </>
                  )}
                </button>
              </div>
            </div>

            <a
              href={`tel:${SITE_CONFIG.contactPhone.replace(/\s+/g, '')}`}
              className="block p-6 rounded-2xl bg-[#0F1929] border border-[#EEF3F8]/10 hover:border-[#0DD3BC]/40 transition-colors"
            >
              <div className="flex items-center gap-2 font-mono text-xs text-[#93A7C1] mb-2">
                <Phone className="w-4 h-4 text-[#E59A38]" />
                Telephone
              </div>
              <div className="text-sm font-semibold text-[#EEF3F8] font-mono tabular-nums">
                {SITE_CONFIG.contactPhone}
              </div>
            </a>

            <div className="p-6 rounded-2xl bg-[#0F1929]/60 border border-[#EEF3F8]/8 space-y-2">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#93A7C1]">
                What happens next
              </div>
              <p className="text-xs text-[#B5C6DC] leading-relaxed">
                We review your environment, align the walkthrough around either FIORA Strata or FIORA Iris, and prepare concrete architecture and workflow examples relevant to your team.
              </p>
              {SITE_CONFIG.replySla && (
                <p className="font-mono text-[11px] text-[#0DD3BC] pt-1">
                  {SITE_CONFIG.replySla}
                </p>
              )}
            </div>

            {savedHistory.length > 0 && status !== 'submitted' && (
              <div className="p-5 rounded-2xl bg-[#0F1929]/45 border border-[#EEF3F8]/8 space-y-2">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#93A7C1]">
                  Recent requests ({savedHistory.length})
                </div>
                <ul className="space-y-1.5 text-xs text-[#B5C6DC]">
                  {savedHistory.slice(0, 2).map((item) => (
                    <li key={item.refId} className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-[#EEF3F8]">{item.refId}</span>
                      <span className="truncate text-[#93A7C1]">
                        {item.product === 'strata' ? 'Strata' : item.product === 'iris' ? 'Iris' : 'Discovery'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* 5-Field Conversion Form */}
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#0F1929] border border-[#EEF3F8]/12">
            {status === 'submitted' && latestReceipt ? (
              <div className="py-4 space-y-6" role="status" aria-live="polite">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#0DD3BC] shrink-0 mt-0.5" />
                  <div className="space-y-1.5">
                    <div className="font-mono text-[11px] text-[#0DD3BC]">
                      Reference {latestReceipt.refId}
                    </div>
                    <h2 className="text-xl font-semibold text-[#EEF3F8]">
                      Walkthrough request confirmed
                    </h2>
                    <p className="text-sm text-[#B5C6DC] leading-relaxed">
                      Thank you, {latestReceipt.fullName}. Your brief for {productLabel} is ready.
                      {SITE_CONFIG.replySla ? ` ${SITE_CONFIG.replySla}` : ''}
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#0A121F] border border-[#EEF3F8]/10 text-xs space-y-1.5 font-mono">
                  <div className="flex justify-between gap-4">
                    <span className="text-[#93A7C1]">Email</span>
                    <span className="text-[#EEF3F8] break-all">{latestReceipt.workEmail}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#93A7C1]">Organisation</span>
                    <span className="text-[#EEF3F8]">{latestReceipt.organization || '—'}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#93A7C1]">Product</span>
                    <span className="text-[#EEF3F8]">{productLabel}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={mailtoFallback}
                    className="px-4 py-2.5 rounded-xl bg-[#0DD3BC] text-[#06181A] text-xs font-semibold hover:opacity-90 transition-opacity inline-flex items-center gap-2"
                  >
                    Send via email
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyBrief}
                    className="px-4 py-2.5 rounded-xl bg-[#142238] border border-[#EEF3F8]/15 text-xs text-[#EEF3F8] hover:border-[#EEF3F8]/35 transition-colors inline-flex items-center gap-1.5"
                  >
                    {copiedBrief ? <Check className="w-3.5 h-3.5 text-[#0DD3BC]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedBrief ? 'Copied brief' : 'Copy summary'}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadBrief}
                    className="px-4 py-2.5 rounded-xl bg-[#142238] border border-[#EEF3F8]/15 text-xs text-[#EEF3F8] hover:border-[#EEF3F8]/35 transition-colors inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download receipt
                  </button>
                </div>

                {SITE_CONFIG.calendarUrl && (
                  <div className="pt-4 border-t border-[#EEF3F8]/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 font-mono text-xs text-[#93A7C1] uppercase tracking-wider">
                        <Calendar className="w-3.5 h-3.5 text-[#E59A38]" />
                        Schedule directly
                      </span>
                      <a
                        href={SITE_CONFIG.calendarUrl}
                        rel="noopener noreferrer"
                        className="text-xs text-[#0DD3BC] hover:underline"
                      >
                        Direct booking link
                      </a>
                    </div>
                    <iframe
                      src={SITE_CONFIG.calendarUrl}
                      title="Schedule a 20-minute FIORA walkthrough"
                      loading="lazy"
                      className="w-full h-[380px] rounded-xl border border-[#EEF3F8]/12 bg-[#0A121F]"
                    />
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStatus('idle');
                      setLatestReceipt(null);
                      setFormData((prev) => ({ ...prev, roleOrEnvironment: '' }));
                    }}
                    className="px-4 py-2 rounded-xl bg-[#142238] border border-[#EEF3F8]/12 text-xs text-[#EEF3F8] hover:border-[#EEF3F8]/30 transition-colors"
                  >
                    Submit another request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                {/* Honeypot anti-spam field */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="contact-company-website">Website</label>
                  <input
                    id="contact-company-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData.honeypot}
                    onChange={(e) => setFormData({ ...formData, honeypot: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-full-name"
                      className="block text-xs font-medium text-[#EEF3F8] mb-1.5"
                    >
                      Name *
                    </label>
                    <input
                      id="contact-full-name"
                      type="text"
                      required
                      autoComplete="name"
                      onFocus={markStarted}
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A121F] border border-[#EEF3F8]/15 text-sm text-[#EEF3F8] placeholder-[#93A7C1]/60 focus:outline-none focus:border-[#0DD3BC] focus:ring-1 focus:ring-[#0DD3BC]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-work-email"
                      className="block text-xs font-medium text-[#EEF3F8] mb-1.5"
                    >
                      Work email *
                    </label>
                    <input
                      id="contact-work-email"
                      type="email"
                      required
                      autoComplete="email"
                      onFocus={markStarted}
                      value={formData.workEmail}
                      onChange={(e) => setFormData({ ...formData, workEmail: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A121F] border border-[#EEF3F8]/15 text-sm text-[#EEF3F8] placeholder-[#93A7C1]/60 focus:outline-none focus:border-[#0DD3BC] focus:ring-1 focus:ring-[#0DD3BC]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-organisation"
                    className="block text-xs font-medium text-[#EEF3F8] mb-1.5"
                  >
                    Organisation
                  </label>
                  <input
                    id="contact-organisation"
                    type="text"
                    autoComplete="organization"
                    onFocus={markStarted}
                    value={formData.organization}
                    onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A121F] border border-[#EEF3F8]/15 text-sm text-[#EEF3F8] placeholder-[#93A7C1]/60 focus:outline-none focus:border-[#0DD3BC] focus:ring-1 focus:ring-[#0DD3BC]"
                  />
                </div>

                <fieldset>
                  <legend className="block text-xs font-medium text-[#EEF3F8] mb-2">
                    Which product fits?
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {PRODUCT_OPTIONS.map((opt) => {
                      const active = formData.product === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            markStarted();
                            setFormData({ ...formData, product: opt.id });
                          }}
                          className="p-3 rounded-xl text-left border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC]"
                          style={{
                            backgroundColor: active ? '#142238' : '#0A121F',
                            borderColor: active ? opt.accent : 'rgba(238,243,248,0.12)',
                          }}
                        >
                          <div className="text-xs font-semibold text-[#EEF3F8]">{opt.label}</div>
                          <div className="text-[11px] text-[#93A7C1] mt-0.5">{opt.hint}</div>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div>
                  <label
                    htmlFor="contact-environment"
                    className="block text-xs font-medium text-[#EEF3F8] mb-1.5"
                  >
                    Role or environment
                  </label>
                  <textarea
                    id="contact-environment"
                    rows={3}
                    onFocus={markStarted}
                    value={formData.roleOrEnvironment}
                    onChange={(e) => setFormData({ ...formData, roleOrEnvironment: e.target.value })}
                    placeholder="Briefly describe your institution, site, or analytical question..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A121F] border border-[#EEF3F8]/15 text-sm text-[#EEF3F8] placeholder-[#93A7C1]/60 focus:outline-none focus:border-[#0DD3BC] focus:ring-1 focus:ring-[#0DD3BC] resize-none"
                  />
                </div>

                {status === 'error' && errorMessage && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-[#2A1416] border border-[#F07178]/40 text-xs text-[#FCD4D6] flex items-start gap-2.5"
                  >
                    <AlertCircle className="w-4 h-4 text-[#F07178] shrink-0 mt-0.5" />
                    <div className="flex-1 space-y-2">
                      <p>{errorMessage}</p>
                      <button
                        type="button"
                        onClick={() => void submitForm()}
                        className="inline-flex items-center gap-1.5 font-medium text-[#EEF3F8] hover:underline"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Retry submission
                      </button>
                    </div>
                  </div>
                )}

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="text-[11px] text-[#93A7C1]">
                    {SITE_CONFIG.replySla || 'Direct response from the FIORA team.'}
                  </div>
                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="px-6 py-3 rounded-xl text-xs font-semibold text-[#06181A] bg-[#0DD3BC] hover:bg-[#19E6CE] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EEF3F8]"
                  >
                    {status === 'submitting' ? 'Sending...' : 'Request a 20-minute walkthrough'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
