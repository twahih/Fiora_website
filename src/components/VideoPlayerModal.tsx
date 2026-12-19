/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { X, Clock, RotateCcw } from 'lucide-react';
import { Product, ProductChapter } from '../types/index.ts';
import { trackEvent } from '../lib/analytics.ts';

interface VideoPlayerModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  initialChapterTime?: number;
}

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({
  product,
  isOpen,
  onClose,
  initialChapterTime = 0,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeChapterIndex, setActiveChapterIndex] = useState<number>(0);
  const [autoplayMutedNote, setAutoplayMutedNote] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<boolean>(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || !product) return;
    setActiveChapterIndex(0);
    setAutoplayMutedNote(false);
    setLoadError(false);

    trackEvent('video_played', { product: product.id, surface: 'modal' });

    const video = videoRef.current;
    if (!video) return;

    const startPlayback = async () => {
      try {
        if (initialChapterTime > 0) {
          video.currentTime = initialChapterTime;
        }
        await video.play();
      } catch {
        // Cross-origin iframe autoplay policy may block unmuted play(); retry muted so playback starts reliably.
        try {
          video.muted = true;
          setAutoplayMutedNote(true);
          await video.play();
        } catch {
          // Native controls allow explicit user play click.
        }
      }
    };

    void startPlayback();
  }, [isOpen, initialChapterTime, product]);

  if (!isOpen || !product) return null;

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    const time = video.currentTime;

    const currentChapterIdx = product.chapters.findIndex((chap, idx) => {
      const nextChap = product.chapters[idx + 1];
      if (nextChap) {
        return time >= chap.time && time < nextChap.time;
      }
      return time >= chap.time;
    });

    if (currentChapterIdx !== -1) {
      setActiveChapterIndex(currentChapterIdx);
    }
  };

  const handleJumpToChapter = (chapterTime: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = chapterTime;
    video.play().catch(() => {
      video.muted = true;
      setAutoplayMutedNote(true);
      video.play().catch(() => {});
    });
  };

  const handleRetry = () => {
    const video = videoRef.current;
    if (!video) return;
    setLoadError(false);
    video.load();
    video.play().catch(() => {});
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#050A12]/90 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${product.fullName} overview video`}
    >
      <div
        className="relative w-full max-w-6xl max-h-[92vh] flex flex-col bg-[#0A121F] border border-[#EEF3F8]/12 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EEF3F8]/10 bg-[#0F1929]">
          <div className="flex items-center gap-3">
            <img
              src={product.logoSrc}
              alt={`${product.fullName} mark`}
              referrerPolicy="no-referrer"
              className="w-7 h-7 object-contain rounded-md shrink-0"
            />
            <div>
              <h2 className="text-sm sm:text-base font-semibold text-[#EEF3F8] tracking-tight">
                {product.fullName} &mdash; Product Overview
              </h2>
              <div className="text-[11px] font-mono" style={{ color: product.accentHex }}>
                {product.categoryLabel}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#93A7C1] hover:text-[#EEF3F8] rounded-lg hover:bg-[#142238] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC]"
            aria-label="Close video overview"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video & Chapters Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 overflow-y-auto">
          {/* Native Controls Video Viewport */}
          <div className="lg:col-span-8 bg-[#050A12] flex flex-col justify-center relative min-h-[260px] sm:min-h-[420px]">
            {loadError ? (
              <div className="p-8 text-center space-y-4">
                <p className="text-sm text-[#B5C6DC]">
                  Unable to load the video stream right now.
                </p>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-[#EEF3F8] bg-[#142238] hover:bg-[#1B2E4B] border border-[#EEF3F8]/15 inline-flex items-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Retry playback
                </button>
              </div>
            ) : (
              <video
                ref={videoRef}
                key={product.id}
                poster={product.posterSrc}
                controls
                preload="auto"
                playsInline
                onTimeUpdate={handleTimeUpdate}
                onVolumeChange={() => {
                  if (videoRef.current && !videoRef.current.muted) {
                    setAutoplayMutedNote(false);
                  }
                }}
                onError={() => setLoadError(true)}
                className="w-full aspect-video max-h-[68vh] object-contain bg-[#050A12]"
              >
                <source src={product.videoSrc} type="video/mp4" />
                {product.videoFallbackSrc && (
                  <source src={product.videoFallbackSrc} type="video/mp4" />
                )}
              </video>
            )}

            {autoplayMutedNote && !loadError && (
              <div className="px-4 py-2 bg-[#0F1929] border-t border-[#EEF3F8]/10 text-[11px] text-[#93A7C1] flex items-center justify-between">
                <span>Started muted due to browser iframe autoplay rules.</span>
                <button
                  type="button"
                  onClick={() => {
                    if (videoRef.current) {
                      videoRef.current.muted = false;
                      setAutoplayMutedNote(false);
                    }
                  }}
                  className="text-[#0DD3BC] hover:underline font-medium"
                >
                  Unmute audio
                </button>
              </div>
            )}
          </div>

          {/* Chapters Sidebar */}
          <div className="lg:col-span-4 bg-[#0F1929] border-t lg:border-t-0 lg:border-l border-[#EEF3F8]/10 p-5 flex flex-col justify-between overflow-y-auto max-h-[68vh]">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs uppercase tracking-wider font-mono text-[#93A7C1] flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5" />
                  Chapters
                </h3>
                <span className="text-xs text-[#93A7C1] font-mono tabular-nums">
                  {activeChapterIndex + 1} of {product.chapters.length}
                </span>
              </div>

              <div className="space-y-1.5 pr-1">
                {product.chapters.map((chapter: ProductChapter, idx: number) => {
                  const isActive = idx === activeChapterIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleJumpToChapter(chapter.time)}
                      className={`w-full text-left p-2.5 rounded-lg text-xs transition-all flex items-start gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0DD3BC] ${
                        isActive
                          ? 'bg-[#142238] text-[#EEF3F8] border border-[#EEF3F8]/18'
                          : 'text-[#93A7C1] hover:text-[#EEF3F8] hover:bg-[#142238]/60 border border-transparent'
                      }`}
                    >
                      <span
                        className="font-mono shrink-0 px-1.5 py-0.5 rounded text-[10px] tabular-nums"
                        style={
                          isActive
                            ? {
                                backgroundColor: product.accentHex,
                                color: product.accentTextOnFill,
                                fontWeight: 600,
                              }
                            : {
                                backgroundColor: 'rgba(238,243,248,0.06)',
                                color: '#93A7C1',
                              }
                        }
                      >
                        {formatTime(chapter.time)}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div
                          className={`font-medium truncate ${
                            isActive ? 'text-[#EEF3F8]' : 'text-[#B5C6DC]'
                          }`}
                        >
                          {chapter.title}
                        </div>
                        <div className="text-[11px] text-[#93A7C1] truncate mt-0.5">
                          {chapter.description}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#EEF3F8]/10">
              <div className="p-3 rounded-lg bg-[#0A121F] border border-[#EEF3F8]/8">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#93A7C1] mb-1">
                  Core Proposition
                </div>
                <p className="text-xs text-[#EEF3F8] leading-relaxed font-sans">
                  &ldquo;{product.centralProposition}&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
