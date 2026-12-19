/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  REGION_META,
  SPATIAL_EDGES,
  SPATIAL_NODES,
  SpatialRegion,
  getNodeById,
} from '../data/spatialGraph.ts';

interface SpatialMinimapProps {
  selectedNodeId: string;
  cameraTarget: [number, number, number];
  onSelectRegion: (nodeId: string) => void;
}

const REGIONS_ORDER: SpatialRegion[] = [
  'origin',
  'approach',
  'strata',
  'iris',
  'insights',
  'about',
  'contact',
];

function mapXZ(x: number, z: number): { sx: number; sy: number } {
  const sx = 96 + (x / 62) * 80;
  const sy = 70 + (z / 62) * 54;
  return { sx, sy };
}

export const SpatialMinimap: React.FC<SpatialMinimapProps> = React.memo(({
  selectedNodeId,
  cameraTarget,
  onSelectRegion,
}) => {
  const targetPt = mapXZ(cameraTarget[0], cameraTarget[2]);

  return (
    <div
      className="w-[196px] rounded-2xl border border-[#EEF3F8]/14 p-2.5 text-[#EEF3F8]"
      style={{ backgroundColor: 'rgba(10, 18, 31, 0.92)' }}
      aria-label="Spatial topology minimap"
    >
      <div className="flex items-center justify-between px-1 pb-1.5">
        <span className="font-mono text-[9.5px] uppercase tracking-wider text-[#93A7C1]">
          Topology Map
        </span>
        <span className="font-mono text-[9px] text-[#0DD3BC]">X · Z</span>
      </div>
      <svg
        viewBox="0 0 192 140"
        className="w-full h-auto block rounded-lg border border-[#EEF3F8]/8 bg-[#070D17]"
      >
        {/* Cross-domain + primary edges */}
        {SPATIAL_EDGES.filter(
          (e) => e.relationshipType === 'cross-domain' || e.source === 'fiora'
        ).map((edge) => {
          const a = getNodeById(edge.source);
          const b = getNodeById(edge.target);
          if (!a || !b) return null;
          const pa = mapXZ(a.position[0], a.position[2]);
          const pb = mapXZ(b.position[0], b.position[2]);
          return (
            <line
              key={edge.id}
              x1={pa.sx}
              y1={pa.sy}
              x2={pb.sx}
              y2={pb.sy}
              stroke={edge.relationshipType === 'cross-domain' ? '#E59A38' : '#93A7C1'}
              strokeOpacity={edge.relationshipType === 'cross-domain' ? 0.35 : 0.25}
              strokeWidth={edge.relationshipType === 'cross-domain' ? 0.9 : 1}
              strokeDasharray={edge.relationshipType === 'cross-domain' ? '2 2' : undefined}
            />
          );
        })}

        {/* All nodes projected */}
        {SPATIAL_NODES.map((node) => {
          const p = mapXZ(node.position[0], node.position[2]);
          const isSel = node.id === selectedNodeId;
          return (
            <circle
              key={node.id}
              cx={p.sx}
              cy={p.sy}
              r={isSel ? 3.2 : node.id === 'fiora' ? 2.6 : 1.5}
              fill={node.accentHex}
              fillOpacity={isSel ? 1 : 0.6}
            />
          );
        })}

        {/* Clickable major region targets */}
        {REGIONS_ORDER.map((regId) => {
          const reg = REGION_META[regId];
          const nodeId = regId === 'origin' ? 'fiora' : regId;
          const p = mapXZ(reg.center[0], reg.center[2]);
          return (
            <g
              key={regId}
              onClick={() => onSelectRegion(nodeId)}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={`Jump to ${reg.label}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectRegion(nodeId);
                }
              }}
            >
              <circle cx={p.sx} cy={p.sy} r={9} fill="transparent" />
              <text
                x={p.sx}
                y={p.sy + (regId === 'origin' ? 11 : -6)}
                textAnchor="middle"
                fill={reg.accentHex}
                fontSize="7.2"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="600"
              >
                {reg.label.toUpperCase()}
              </text>
            </g>
          );
        })}

        {/* Live camera focus reticle */}
        <g transform={`translate(${Math.max(8, Math.min(184, targetPt.sx))}, ${Math.max(8, Math.min(132, targetPt.sy))})`}>
          <circle r="5.5" fill="none" stroke="#EEF3F8" strokeWidth="1.2" />
          <line x1="-8" y1="0" x2="-4" y2="0" stroke="#EEF3F8" strokeWidth="0.9" />
          <line x1="4" y1="0" x2="8" y2="0" stroke="#EEF3F8" strokeWidth="0.9" />
          <line x1="0" y1="-8" x2="0" y2="-4" stroke="#EEF3F8" strokeWidth="0.9" />
          <line x1="0" y1="4" x2="0" y2="8" stroke="#EEF3F8" strokeWidth="0.9" />
        </g>
      </svg>
    </div>
  );
});
SpatialMinimap.displayName = 'SpatialMinimap';
