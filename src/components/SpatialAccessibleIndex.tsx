/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowRight, X } from 'lucide-react';
import {
  REGION_META,
  SPATIAL_NODES,
  SpatialNode,
  SpatialRegion,
} from '../data/spatialGraph.ts';
import { HonestyTag } from './HonestyTag.tsx';

interface SpatialAccessibleIndexProps {
  onClose: () => void;
  onSelectAndTravel: (node: SpatialNode) => void;
  onOpenExperience: (node: SpatialNode) => void;
}

const REGIONS: SpatialRegion[] = [
  'origin',
  'approach',
  'strata',
  'iris',
  'insights',
  'about',
  'contact',
];

export const SpatialAccessibleIndex: React.FC<SpatialAccessibleIndexProps> = ({
  onClose,
  onSelectAndTravel,
  onOpenExperience,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Structured directory of the FIORA spatial universe"
      className="fixed inset-0 z-50 bg-[#070D17]/96 overflow-y-auto"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 space-y-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#EEF3F8]/12 pb-6">
          <div className="space-y-1.5">
            <div className="font-mono text-xs uppercase tracking-wider text-[#0DD3BC]">
              Accessible Structured Index
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#EEF3F8]">
              Complete FIORA Universe Map
            </h1>
            <p className="text-sm text-[#93A7C1]">
              Every destination, concept, product, and essay — navigate in 3D or open its full view directly.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close directory"
            className="p-2.5 rounded-xl border border-[#EEF3F8]/16 text-[#EEF3F8] hover:bg-white/8 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-10">
          {REGIONS.map((regId) => {
            const meta = REGION_META[regId];
            const nodes = SPATIAL_NODES.filter((n) => n.region === regId);
            return (
              <section key={regId} className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EEF3F8]/10 pb-2">
                  <h2
                    className="font-display text-xl font-bold"
                    style={{ color: meta.accentHex }}
                  >
                    {meta.label}
                  </h2>
                  <span className="text-xs text-[#93A7C1]">{meta.tagline}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {nodes.map((node) => (
                    <div
                      key={node.id}
                      className="p-4 rounded-2xl bg-[#0C1626] border border-[#EEF3F8]/10 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] uppercase text-[#93A7C1]">
                            {node.type}
                          </span>
                          <HonestyTag status={node.statusTag} />
                        </div>
                        <div className="text-sm font-semibold text-[#EEF3F8]">
                          {node.label}
                        </div>
                        <p className="text-xs text-[#93A7C1] leading-relaxed">
                          {node.summary}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectAndTravel(node);
                          }}
                          className="px-3 py-1.5 rounded-lg text-[11px] font-medium bg-white/8 hover:bg-white/14 text-[#EEF3F8] border border-[#EEF3F8]/12 inline-flex items-center gap-1"
                        >
                          Travel in 3D <ArrowRight className="w-3 h-3" />
                        </button>
                        {node.panelKind && node.panelKind !== 'origin' && (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenExperience(node);
                            }}
                            className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-[#0DD3BC]/16 hover:bg-[#0DD3BC]/25 text-[#0DD3BC] border border-[#0DD3BC]/40"
                          >
                            Open view
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};
