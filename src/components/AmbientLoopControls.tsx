/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';

export const AMBIENT_PHASE_CAPTIONS = [
  'Reports, dashboards, cameras, spreadsheets. Each tells part of the story.',
  'Signals start to connect.',
  'One system you can observe, explore and decide on.',
];

interface AmbientLoopControlsProps {
  paused: boolean;
  onTogglePause: () => void;
  currentPhaseIndex: number;
}

export const AmbientLoopControls: React.FC<AmbientLoopControlsProps> = ({
  paused,
  onTogglePause,
  currentPhaseIndex,
}) => {
  const [captionIndex, setCaptionIndex] = useState(0);

  useEffect(() => {
    if (currentPhaseIndex === 0) setCaptionIndex(0);
    else if (currentPhaseIndex === 1) setCaptionIndex(1);
    else if (currentPhaseIndex >= 2) setCaptionIndex(2);
  }, [currentPhaseIndex]);

  return (
    <aside
      aria-label="Ambient transition loop status"
      className="fixed bottom-3 left-4 z-20 pointer-events-auto flex items-center gap-3 bg-[#08111D]/85 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#EEF3F8]/16 shadow-lg"
    >
      <button
        type="button"
        onClick={onTogglePause}
        aria-label={paused ? 'Resume ambient loop animation' : 'Pause ambient loop animation'}
        className="p-1 rounded-full text-[#A6B9D1] hover:text-[#EEF3F8] hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
      >
        {paused ? <Play className="w-3.5 h-3.5 text-[#0DD3BC]" /> : <Pause className="w-3.5 h-3.5 text-[#A6B9D1]" />}
      </button>
      <span className="font-mono text-[11.5px] text-[#CBD8E8] max-w-[280px] sm:max-w-[360px] truncate">
        {AMBIENT_PHASE_CAPTIONS[captionIndex]}
      </span>
    </aside>
  );
};
