/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { HonestyTag } from './HonestyTag.tsx';
import { MoveHorizontal } from 'lucide-react';

interface IrisSplitVisualProps {
  videoSrc: string;
  fallbackVideoSrc?: string;
  posterSrc: string;
  compact?: boolean;
  onPlay?: () => void;
}

interface TrackState {
  id: string;
  x: number;
  y: number;
  baseDwell: number;
}

// Well-spaced inside the Waiting Zone polygon so labels never collide with zone headers or divider
const INITIAL_TRACKS: TrackState[] = [
  { id: 'T-01', x: 59, y: 46, baseDwell: 134 },
  { id: 'T-02', x: 75, y: 61, baseDwell: 48 },
  { id: 'T-03', x: 80, y: 39, baseDwell: 92 },
];

function formatDwell(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const IrisSplitVisual: React.FC<IrisSplitVisualProps> = ({
  videoSrc,
  fallbackVideoSrc,
  posterSrc,
  compact = false,
  onPlay,
}) => {
  const [splitPct, setSplitPct] = useState<number>(48);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [showZones, setShowZones] = useState<boolean>(true);
  const [showTracks, setShowTracks] = useState<boolean>(true);
  const [showFlow, setShowFlow] = useState<boolean>(true);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [hovered, setHovered] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Pause video automatically when scrolled off-screen or under reduced motion
  useEffect(() => {
    const video = videoRef.current;
    const el = containerRef.current;
    if (!video || !el) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      video.pause();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
          } else {
            video.pause();
            setIsPlaying(false);
          }
        });
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Animate track positions & live dwell counters while playing (respects reduced motion)
  useEffect(() => {
    if (!isPlaying) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 0.5);
    }, 500);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().then(() => {
        setIsPlaying(true);
        onPlay?.();
      }).catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 4.0, ry: nx * 5.0 });
  };

  const liveTracks = INITIAL_TRACKS.map((t, idx) => ({
    id: t.id,
    x: t.x + Math.sin(elapsedSec * 0.65 + idx * 1.9) * 2.4,
    y: t.y + Math.cos(elapsedSec * 0.5 + idx * 1.4) * 2.0,
    dwell: formatDwell(t.baseDwell + elapsedSec),
  }));

  const avgDwellSec =
    INITIAL_TRACKS.reduce((sum, t) => sum + t.baseDwell + elapsedSec, 0) /
    INITIAL_TRACKS.length;

  return (
    <div
      ref={containerRef}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false);
        setTilt({ rx: 0, ry: 0 });
      }}
      onPointerMove={handlePointerMove}
      style={{
        transform: `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: hovered
          ? 'transform 140ms ease-out, border-color 300ms ease, box-shadow 300ms ease'
          : 'transform 500ms cubic-bezier(0.16, 1, 0.3, 1), border-color 300ms ease, box-shadow 300ms ease',
        boxShadow: hovered
          ? '0 24px 70px -28px rgba(13, 211, 188, 0.35)'
          : '0 20px 60px -32px rgba(0, 0, 0, 0.65)',
        borderColor: hovered ? 'rgba(13, 211, 188, 0.45)' : 'rgba(238, 243, 248, 0.12)',
      }}
      className="rounded-2xl border bg-[#0A121F]/90 backdrop-blur-md overflow-hidden flex flex-col"
    >
      {/* Top Bar */}
      <div className="px-5 py-3 border-b border-[#EEF3F8]/10 bg-[#0F1929]/90 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <HonestyTag status="module" />
          <span className="text-xs text-[#93A7C1]">
            Camera footage vs. structured overlay
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!compact &&
            [
              { label: 'Zones', active: showZones, toggle: () => setShowZones((v) => !v) },
              { label: 'Tracks', active: showTracks, toggle: () => setShowTracks((v) => !v) },
              { label: 'Flow', active: showFlow, toggle: () => setShowFlow((v) => !v) },
              { label: 'Heatmap', active: showHeatmap, toggle: () => setShowHeatmap((v) => !v) },
            ].map((layer) => (
              <button
                key={layer.label}
                type="button"
                aria-pressed={layer.active}
                onClick={layer.toggle}
                className={`px-2.5 py-1 rounded text-[11px] font-mono border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC] ${
                  layer.active
                    ? 'bg-[#0DD3BC]/15 border-[#0DD3BC]/55 text-[#0DD3BC]'
                    : 'bg-[#0A121F] border-[#EEF3F8]/12 text-[#93A7C1] hover:text-[#EEF3F8]'
                }`}
              >
                {layer.label}
              </button>
            ))}

          <button
            type="button"
            onClick={handleTogglePlay}
            className="text-xs font-mono text-[#0DD3BC] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC] rounded ml-1"
          >
            {isPlaying ? 'Pause clip' : 'Play clip'}
          </button>
        </div>
      </div>

      {/* Split Frame */}
      <div className={`relative w-full bg-[#050A12] overflow-hidden select-none ${compact ? 'aspect-video' : 'aspect-video'}`}>
        {/* Base Layer: Real Iris Product Video (Left = raw view) */}
        <video
          ref={videoRef}
          poster={posterSrc}
          muted
          loop
          playsInline
          preload="metadata"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          className="w-full h-full object-cover"
        >
          <source src={videoSrc} type="video/mp4" />
          {fallbackVideoSrc && <source src={fallbackVideoSrc} type="video/mp4" />}
        </video>

        {/* Right Clipped Layer: Clearly Labelled Structured Concept Overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            clipPath: `inset(0 0 0 ${splitPct}%)`,
            backgroundColor: 'rgba(6, 20, 28, 0.72)',
          }}
        >
          <div className="bg-observatory-grid absolute inset-0" />

          {/* Heatmap bloom */}
          {showHeatmap && (
            <div
              className="absolute rounded-full blur-2xl"
              style={{
                width: '34%',
                height: '44%',
                left: '57%',
                top: '28%',
                background:
                  'radial-gradient(circle, rgba(13,211,188,0.48) 0%, rgba(229,154,56,0.20) 58%, transparent 80%)',
              }}
            />
          )}

          {/* Directional flow arrows SVG */}
          {showFlow && (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full opacity-90"
              aria-hidden="true"
            >
              <defs>
                <marker
                  id="iris-flow-arrow"
                  viewBox="0 0 8 8"
                  refX="6"
                  refY="4"
                  markerWidth="4.5"
                  markerHeight="4.5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 0 L 8 4 L 0 8 z" fill="#0DD3BC" />
                </marker>
              </defs>
              <path
                d="M 28 52 Q 44 49 58 47"
                fill="none"
                stroke="#0DD3BC"
                strokeWidth="0.6"
                strokeDasharray="2.5 2.5"
                markerEnd="url(#iris-flow-arrow)"
                style={{ animation: 'iris-flow-dash 2.2s linear infinite' }}
              />
              <path
                d="M 62 49 Q 68 56 74 62"
                fill="none"
                stroke="#E59A38"
                strokeWidth="0.5"
                strokeDasharray="2.2 2.2"
                markerEnd="url(#iris-flow-arrow)"
                style={{ animation: 'iris-flow-dash 2.8s linear infinite' }}
              />
              <path
                d="M 76 58 Q 78 50 80 42"
                fill="none"
                stroke="#0DD3BC"
                strokeWidth="0.5"
                strokeDasharray="2.2 2.2"
                markerEnd="url(#iris-flow-arrow)"
                style={{ animation: 'iris-flow-dash 2.5s linear infinite' }}
              />
            </svg>
          )}

          {/* Zone polygon */}
          {showZones && (
            <>
              <div
                className="absolute border border-[#0DD3BC]/85 bg-[#0DD3BC]/12 rounded-md"
                style={{ left: '53%', top: '22%', width: '40%', height: '54%' }}
              >
                <div className="px-2 py-0.5 font-mono text-[9px] sm:text-[10px] text-[#0DD3BC] bg-[#06181A]/90 inline-block rounded-br">
                  WAITING ZONE
                </div>
              </div>

              <div
                className="absolute border-l-2 border-dashed border-[#E59A38]"
                style={{ left: '26%', top: '16%', height: '68%' }}
              >
                <span className="ml-2 font-mono text-[9px] sm:text-[10px] text-[#E59A38] bg-[#1A1004]/90 px-1.5 py-0.5 rounded whitespace-nowrap">
                  Entry line
                </span>
              </div>
            </>
          )}

          {/* Well-spaced tracking reticles with ticking dwell timers */}
          {showTracks &&
            liveTracks.map((track) => (
              <div
                key={track.id}
                className="absolute w-6 h-6 sm:w-7 sm:h-7 border border-[#0DD3BC] rounded-sm transition-all duration-500 ease-linear"
                style={{ left: `${track.x}%`, top: `${track.y}%` }}
              >
                <span className="absolute -top-4 left-0 font-mono text-[9px] text-[#EEF3F8] bg-[#0A121F]/92 px-1 rounded whitespace-nowrap tabular-nums">
                  {track.id} · {track.dwell}
                </span>
              </div>
            ))}

          {/* Live structured readout footer (shown cleanly in both compact & full) */}
          <div className="absolute bottom-2.5 right-2.5 flex items-center gap-2.5 px-2.5 py-1 rounded-lg bg-[#06181A]/92 border border-[#0DD3BC]/40 font-mono text-[9px] sm:text-[10px] text-[#EEF3F8] tabular-nums">
            <span>Zone: <strong className="text-[#0DD3BC]">{liveTracks.length}</strong></span>
            <span>Dwell: <strong className="text-[#E59A38]">{formatDwell(avgDwellSec)}</strong></span>
            {!compact && (
              <span>Entries/hr: <strong className="text-[#EEF3F8]">{42 + Math.floor(elapsedSec / 6)}</strong></span>
            )}
          </div>
        </div>

        {/* Left & Right Labels */}
        <div className="absolute top-3 left-3 px-2 py-1 rounded bg-[#0A121F]/85 font-mono text-[10px] text-[#EEF3F8] pointer-events-none">
          Camera Footage
        </div>
        <div className="absolute top-3 right-3 px-2 py-1 rounded bg-[#06181A]/90 border border-[#0DD3BC]/45 font-mono text-[10px] text-[#0DD3BC] pointer-events-none">
          Structured Layer (Concept)
        </div>

        {/* Divider Handle */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-[#0DD3BC] pointer-events-none"
          style={{ left: `${splitPct}%` }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#0A121F] border border-[#0DD3BC] text-[#0DD3BC] flex items-center justify-center shadow-lg">
            <MoveHorizontal className="w-4 h-4" />
          </div>
        </div>

        {/* Fully Accessible Range Control Across Frame */}
        <input
          type="range"
          min={10}
          max={90}
          value={splitPct}
          onChange={(e) => setSplitPct(Number(e.target.value))}
          aria-label="Adjust split between raw camera footage and structured analytics overlay"
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-10"
        />
      </div>

      {/* Caption */}
      <div className="px-5 py-3.5 border-t border-[#EEF3F8]/10 bg-[#0F1929]/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#93A7C1]">
        <span>
          Drag or use arrow keys to compare raw footage with zones, flow arrows, tracks, and dwell timers.
        </span>
        <span className="font-mono text-[10px] text-[#0DD3BC] shrink-0">
          Concept overlay &middot; No video stored
        </span>
      </div>
    </div>
  );
};
