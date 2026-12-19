/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Subtle Web Audio API observatory ambient drone. Zero network/asset byte cost.
// Strictly off by default; starts only on explicit user interaction.

class AmbientAudioController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;

  toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    return this.start();
  }

  start(): boolean {
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();

        const master = this.ctx.createGain();
        master.gain.value = 0.0;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 210;

        // Calm observatory fifth chord (A1 + E2 + subtle detuned shimmer)
        const osc1 = this.ctx.createOscillator();
        osc1.type = 'sine';
        osc1.frequency.value = 55;

        const osc2 = this.ctx.createOscillator();
        osc2.type = 'triangle';
        osc2.frequency.value = 82.41;

        const osc3 = this.ctx.createOscillator();
        osc3.type = 'sine';
        osc3.frequency.value = 110.2;

        const g1 = this.ctx.createGain();
        g1.gain.value = 0.16;
        const g2 = this.ctx.createGain();
        g2.gain.value = 0.06;
        const g3 = this.ctx.createGain();
        g3.gain.value = 0.03;

        osc1.connect(g1).connect(filter);
        osc2.connect(g2).connect(filter);
        osc3.connect(g3).connect(filter);
        filter.connect(master).connect(this.ctx.destination);

        osc1.start();
        osc2.start();
        osc3.start();

        this.masterGain = master;
      }

      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      if (this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.linearRampToValueAtTime(0.18, now + 0.6);
      }

      this.isPlaying = true;
      return true;
    } catch {
      return false;
    }
  }

  stop(): void {
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(0.0, now + 0.35);
    }
    this.isPlaying = false;
  }
}

export const ambientAudio = new AmbientAudioController();
