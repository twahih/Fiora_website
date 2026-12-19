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

const STORAGE_KEY = 'fiora_walkthrough_requests';

const PRODUCT_OPTIONS: {
  id: InquiryFormData['product'];
  label: string;
  accent: string;
}[] = [
  { id: 'strata', label: 'Strata', accent: '#E59A38' },
  { id: 'iris', label: 'Iris', accent: '#0DD3BC' },
  { id: 'not_sure', label: 'Not sure', accent: '#EEF3F8' },
];

function loadSavedRequests(): SavedInquiry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedInquiry[]) : [];
  } catch {
    return [];
  }
}

interface PhysicalContactFormBodyProps {
  prefill?: ContactPrefill;
}

export const PhysicalContactFormBody: React.FC<PhysicalContactFormBodyProps> = ({ prefill }) => {
  const [formData, setFormData] = useState<InquiryFormData>({
    fullName: '',
    workEmail: '',
    organization: '',
    product: prefill?.product || 'not_sure',
    roleOrEnvironment: prefill?.environment || '',
    honeypot: '',
  });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'submitted' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [latestReceipt, setLatestReceipt] = useState<SavedInquiry | null>(null);
  const startedRef = useRef(false);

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

  const persistLocal = (entry: SavedInquiry) => {
    const updated = [entry, ...loadSavedRequests()].slice(0, 5);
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
    const baseEntry: SavedInquiry = {
      refId,
      fullName: formData.fullName.trim(),
      workEmail: formData.workEmail.trim(),
      organization: formData.organization.trim(),
      product: formData.product,
      roleOrEnvironment: formData.roleOrEnvironment.trim(),
      submittedAt: new Date().toISOString(),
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
      const res = await fetch(SITE_CONFIG.contactEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...baseEntry, source: 'fiora-website-spatial' }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      persistLocal(baseEntry);
      setLatestReceipt(baseEntry);
      trackEvent('form_submitted', { product: formData.product, delivery: 'endpoint' });
      setStatus('submitted');
    } catch {
      setErrorMessage(
        `Could not send right now. Please retry or email ${SITE_CONFIG.contactEmail} directly.`
      );
      setStatus('error');
    }
  };

  if (status === 'submitted' && latestReceipt) {
    const productLabel =
      latestReceipt.product === 'strata'
        ? 'FIORA Strata'
        : latestReceipt.product === 'iris'
        ? 'FIORA Iris'
        : 'FIORA';
    const mailtoHref = `mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(
      `20-minute walkthrough request — ${productLabel} (${latestReceipt.refId})`
    )}&body=${encodeURIComponent(formatBriefText(latestReceipt))}`;

    return (
      <div className="space-y-4 py-1" role="status" aria-live="polite">
        <div className="flex items-start gap-2.5">
          <CheckCircle2 className="w-5 h-5 text-[#0DD3BC] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-mono text-[10px] text-[#0DD3BC]">
              Reference {latestReceipt.refId}
            </div>
            <h2 className="font-display text-[20px] font-bold text-[#EEF3F8] leading-tight">
              Walkthrough brief ready
            </h2>
            <p className="text-[11.5px] text-[#B5C6DC] leading-relaxed">
              Thank you, {latestReceipt.fullName}. Your brief for {productLabel} has been saved.
            </p>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-[#070D17] border border-[#EEF3F8]/10 text-[10.5px] font-mono space-y-1">
          <div className="flex justify-between gap-3">
            <span className="text-[#93A7C1]">Email</span>
            <span className="text-[#EEF3F8] truncate">{latestReceipt.workEmail}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#93A7C1]">Organisation</span>
            <span className="text-[#EEF3F8] truncate">{latestReceipt.organization || '—'}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#93A7C1]">Focus</span>
            <span className="text-[#EEF3F8]">{productLabel}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={mailtoHref}
            className="px-3.5 py-2 rounded-[5px] bg-[#0DD3BC] text-[#06181A] text-[11px] font-semibold inline-flex items-center gap-1.5"
          >
            Send via email <ArrowRight className="w-3 h-3" />
          </a>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(formatBriefText(latestReceipt));
                setCopiedBrief(true);
                window.setTimeout(() => setCopiedBrief(false), 2000);
              } catch {
                // Clipboard may be blocked in sandboxed iframe
              }
            }}
            className="px-3 py-2 rounded-[5px] bg-[#142238] border border-[#EEF3F8]/14 text-[11px] text-[#EEF3F8] inline-flex items-center gap-1"
          >
            {copiedBrief ? <Check className="w-3 h-3 text-[#0DD3BC]" /> : <Copy className="w-3 h-3" />}
            {copiedBrief ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={() => {
              const blob = new Blob([formatBriefText(latestReceipt)], {
                type: 'text/plain;charset=utf-8',
              });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `${latestReceipt.refId.toLowerCase()}-fiora-request.txt`;
              document.body.appendChild(a);
              a.click();
              a.remove();
              URL.revokeObjectURL(url);
            }}
            className="px-3 py-2 rounded-[5px] bg-[#142238] border border-[#EEF3F8]/14 text-[11px] text-[#EEF3F8] inline-flex items-center gap-1"
          >
            <Download className="w-3 h-3" />
            Receipt
          </button>
        </div>

        {SITE_CONFIG.calendarUrl && (
          <a
            href={SITE_CONFIG.calendarUrl}
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[11px] text-[#0DD3BC] hover:underline pt-1"
          >
            <Calendar className="w-3 h-3" />
            Schedule directly on calendar
          </a>
        )}

        <div className="pt-1">
          <button
            type="button"
            onClick={() => {
              setStatus('idle');
              setLatestReceipt(null);
            }}
            className="text-[11px] text-[#93A7C1] hover:text-[#EEF3F8] inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            Submit another request
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void submitForm();
      }}
      className="space-y-3"
      noValidate
    >
      <header className="space-y-1">
        <h1 className="font-display text-[25px] font-bold tracking-tight leading-tight text-[#EEF3F8]">
          Discuss an application.
        </h1>
        <p className="text-[15px] text-[#C5D5E8] leading-snug">
          Share your environment for a 20-minute walkthrough of Strata or Iris.
        </p>
      </header>

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="spatial-contact-hp">Website</label>
        <input
          id="spatial-contact-hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={formData.honeypot}
          onChange={(e) => setFormData({ ...formData, honeypot: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label
            htmlFor="spatial-contact-name"
            className="block text-[14px] font-medium text-[#CBD8E8] mb-1"
          >
            Name *
          </label>
          <input
            id="spatial-contact-name"
            type="text"
            required
            autoComplete="name"
            onFocus={markStarted}
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            className="w-full px-3 py-1.5 rounded-[5px] bg-[#070D17] border border-[#EEF3F8]/18 text-[15px] text-[#EEF3F8] focus:outline-none focus:border-[#0DD3BC]"
          />
        </div>
        <div>
          <label
            htmlFor="spatial-contact-email"
            className="block text-[14px] font-medium text-[#CBD8E8] mb-1"
          >
            Work email *
          </label>
          <input
            id="spatial-contact-email"
            type="email"
            required
            autoComplete="email"
            onFocus={markStarted}
            value={formData.workEmail}
            onChange={(e) => setFormData({ ...formData, workEmail: e.target.value })}
            className="w-full px-3 py-1.5 rounded-[5px] bg-[#070D17] border border-[#EEF3F8]/18 text-[15px] text-[#EEF3F8] focus:outline-none focus:border-[#0DD3BC]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="spatial-contact-org"
          className="block text-[14px] font-medium text-[#CBD8E8] mb-1"
        >
          Organisation
        </label>
        <input
          id="spatial-contact-org"
          type="text"
          autoComplete="organization"
          onFocus={markStarted}
          value={formData.organization}
          onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
          className="w-full px-3 py-1.5 rounded-[5px] bg-[#070D17] border border-[#EEF3F8]/18 text-[15px] text-[#EEF3F8] focus:outline-none focus:border-[#0DD3BC]"
        />
      </div>

      <fieldset>
        <legend className="block text-[14px] font-medium text-[#CBD8E8] mb-1">
          Focus area
        </legend>
        <div className="grid grid-cols-3 gap-1.5">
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
                className="py-1.5 px-2 rounded-[5px] border text-[14px] font-medium transition-colors"
                style={{
                  backgroundColor: active ? '#142238' : '#070D17',
                  borderColor: active ? opt.accent : 'rgba(238,243,248,0.16)',
                  color: active ? '#EEF3F8' : '#A6B9D1',
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label
          htmlFor="spatial-contact-env"
          className="block text-[14px] font-medium text-[#CBD8E8] mb-1"
        >
          Role or environment
        </label>
        <textarea
          id="spatial-contact-env"
          rows={2}
          onFocus={markStarted}
          value={formData.roleOrEnvironment}
          onChange={(e) => setFormData({ ...formData, roleOrEnvironment: e.target.value })}
          placeholder="Institution, site, or question..."
          className="w-full px-3 py-1.5 rounded-[5px] bg-[#070D17] border border-[#EEF3F8]/18 text-[15px] text-[#EEF3F8] placeholder-[#8094AE] focus:outline-none focus:border-[#0DD3BC] resize-none"
        />
      </div>

      {status === 'error' && errorMessage && (
        <div
          role="alert"
          className="p-2.5 rounded-[5px] bg-[#2A1416] border border-[#F07178]/40 text-[14px] text-[#FCD4D6] flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 text-[#F07178] shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="pt-1 flex items-center justify-between gap-2">
        <span className="text-[13.5px] text-[#9BB0CB]">
          {SITE_CONFIG.replySla || 'Direct response from FIORA.'}
        </span>
        <button
          type="submit"
          disabled={status === 'submitting'}
          className="px-4 py-2 rounded-[5px] bg-[#0DD3BC] text-[#06181A] hover:bg-[#24E3CE] disabled:opacity-60 text-[14.5px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          {status === 'submitting' ? 'Sending...' : 'Request walkthrough'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
};

export const PhysicalContactChannelsCard: React.FC = () => {
  const [copied, setCopied] = useState(false);

  return (
    <div className="w-full h-full flex flex-col justify-between text-[#EEF3F8]">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[13px] uppercase tracking-wider text-[#E59A38]">
          Direct Channels
        </span>
        <span className="w-2 h-2 rounded-full bg-[#0DD3BC]" aria-hidden="true" />
      </div>

      <div className="space-y-2.5 my-auto py-1">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[14.5px] font-mono text-[#A6B9D1]">
            <Mail className="w-3.5 h-3.5 text-[#0DD3BC]" /> Email
          </div>
          <a
            href={`mailto:${SITE_CONFIG.contactEmail}`}
            className="block text-[16.5px] font-medium text-[#EEF3F8] hover:text-[#0DD3BC] break-all leading-snug"
          >
            {SITE_CONFIG.contactEmail}
          </a>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(SITE_CONFIG.contactEmail);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1800);
              } catch {
                // Ignore if clipboard blocked
              }
            }}
            className="text-[14.8px] font-mono text-[#A6B9D1] hover:text-[#EEF3F8] inline-flex items-center gap-1 pt-0.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#0DD3BC]" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy address'}
          </button>
        </div>

        <div className="border-t border-[#EEF3F8]/10 pt-2 space-y-0.5">
          <div className="flex items-center gap-1.5 text-[14.5px] font-mono text-[#A6B9D1]">
            <Phone className="w-3.5 h-3.5 text-[#E59A38]" /> Telephone
          </div>
          <a
            href={`tel:${SITE_CONFIG.contactPhone.replace(/\s+/g, '')}`}
            className="block text-[16.5px] font-mono tabular-nums text-[#EEF3F8] hover:text-[#E59A38]"
          >
            {SITE_CONFIG.contactPhone}
          </a>
        </div>
      </div>

      <p className="text-[16.5px] text-[#CBD8E8] leading-snug border-t border-[#EEF3F8]/10 pt-1.5">
        20-minute walkthrough.
      </p>
    </div>
  );
};
