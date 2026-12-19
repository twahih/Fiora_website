/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CapabilityStatus } from '../types/index.ts';

interface HonestyTagProps {
  status: CapabilityStatus;
  className?: string;
}

const TAG_META: Record<
  CapabilityStatus,
  { label: string; srText: string; textColor: string; dotColor: string }
> = {
  live: {
    label: 'LIVE NOW',
    srText: 'Status: Live now in the current product or supplied demonstration.',
    textColor: 'text-[#0DD3BC]',
    dotColor: 'border-[#0DD3BC]/60 bg-[#0DD3BC]/10',
  },
  active: {
    label: 'IN DEVELOPMENT',
    srText: 'Status: In active development.',
    textColor: 'text-[#E59A38]',
    dotColor: 'border-[#E59A38]/55 bg-[#E59A38]/10',
  },
  module: {
    label: 'CONCEPT',
    srText: 'Status: Concept visualisation illustrating direction and analytical structure.',
    textColor: 'text-[#B5C6DC]',
    dotColor: 'border-[#93A7C1]/45 bg-[#93A7C1]/10',
  },
};

export const HonestyTag: React.FC<HonestyTagProps> = ({ status, className = '' }) => {
  const meta = TAG_META[status];
  return (
    <span
      className={`inline-flex items-center font-mono text-[10px] tracking-[0.08em] uppercase px-2 py-0.5 border rounded-sm whitespace-nowrap shrink-0 ${meta.textColor} ${meta.dotColor} ${className}`}
      title={meta.srText}
    >
      <span className="sr-only">{meta.srText} </span>
      {meta.label}
    </span>
  );
};
