import type { TrapSound } from './types';

/**
 * Procedural retro Web Audio API synthesizer.
 * Zero external audio assets; unlocked automatically on first user gesture.
 */
// Note frequencies (Hz) for a cozy, playful platformer loop in F major / D minor (108 BPM)
const NOTE_FREQS: Record<string, number> = {
  D2: 73.42,
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  Bb2: 116.54,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
};

const BPM = 108;
const STEP_DUR = 60 / BPM / 2; // Eighth-note grid
const TOTAL_STEPS = 64; // 8 bars loop

// Gentle melody line (sparse, warm, non-fatiguing)
const MELODY_PATTERN: Record<number, { note: string; len: number }> = {
  0: { note: 'A4', len: 1.8 },
  2: { note: 'F4', len: 1.2 },
  4: { note: 'C4', len: 1.6 },
  6: { note: 'D4', len: 1.4 },
  8: { note: 'F4', len: 2.2 },
  12: { note: 'G4', len: 1.8 },
  14: { note: 'A4', len: 1.6 },

  16: { note: 'C5', len: 2.0 },
  19: { note: 'A4', len: 1.4 },
  22: { note: 'G4', len: 1.6 },
  24: { note: 'F4', len: 2.6 },
  28: { note: 'E4', len: 1.6 },
  30: { note: 'D4', len: 1.6 },

  32: { note: 'Bb4', len: 1.8 },
  34: { note: 'A4', len: 1.2 },
  36: { note: 'G4', len: 1.8 },
  38: { note: 'F4', len: 1.4 },
  40: { note: 'G4', len: 2.4 },
  44: { note: 'A4', len: 1.6 },
  46: { note: 'C5', len: 1.6 },

  48: { note: 'D5', len: 2.0 },
  51: { note: 'C5', len: 1.4 },
  54: { note: 'A4', len: 1.5 },
  56: { note: 'G4', len: 2.0 },
  59: { note: 'F4', len: 1.4 },
  61: { note: 'E4', len: 1.2 },
  62: { note: 'F4', len: 1.8 },
};

// Warm plucked bassline following F - Dm - Bb - C - Gm - C - F
const BASS_PATTERN: Record<number, { note: string; len: number }> = {
  0: { note: 'F2', len: 2.2 },
  4: { note: 'C3', len: 1.6 },
  8: { note: 'F2', len: 2.2 },
  12: { note: 'A2', len: 1.6 },

  16: { note: 'D2', len: 2.2 },
  20: { note: 'A2', len: 1.6 },
  24: { note: 'D2', len: 2.2 },
  28: { note: 'F2', len: 1.6 },

  32: { note: 'Bb2', len: 2.2 },
  36: { note: 'F2', len: 1.6 },
  40: { note: 'G2', len: 2.2 },
  44: { note: 'C3', len: 1.6 },

  48: { note: 'Bb2', len: 2.2 },
  52: { note: 'C3', len: 1.6 },
  56: { note: 'C3', len: 2.0 },
  60: { note: 'F2', len: 2.6 },
};

// Soft off-beat harmony sparkle
const CHORD_PATTERN: Record<number, string[]> = {
  2: ['A3', 'C4'],
  6: ['A3', 'C4'],
  10: ['A3', 'C4'],
  14: ['A3', 'C4'],
  18: ['F3', 'A3'],
  22: ['F3', 'A3'],
  26: ['F3', 'A3'],
  30: ['F3', 'A3'],
  34: ['D4', 'F4'],
  38: ['D4', 'F4'],
  42: ['Bb3', 'D4'],
  46: ['G3', 'C4'],
  50: ['D4', 'F4'],
  54: ['C4', 'E4'],
  58: ['G3', 'C4'],
  62: ['A3', 'C4'],
};

class GameAudio {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private schedulerId: number | null = null;
  private nextNoteTime = 0;
  private currentStep = 0;
  private musicWanted = false;

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(muted ? 0 : 0.42, this.ctx.currentTime, 0.06);
    }
    if (!muted && this.musicWanted) {
      this.startMusic();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx) {
      this.ensureMusicBus(this.ctx);
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().then(() => {
          if (this.musicWanted) this.startMusic();
        }).catch(() => {});
      } else if (this.musicWanted) {
        this.startMusic();
      }
    }
  }

  private ensureMusicBus(ctx: AudioContext): void {
    if (this.musicGain && this.musicFilter) return;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1850;
    filter.Q.value = 0.7;

    const gain = ctx.createGain();
    gain.gain.value = this.muted ? 0 : 0.42;

    filter.connect(gain);
    gain.connect(ctx.destination);
    this.musicFilter = filter;
    this.musicGain = gain;
  }

  public startMusic(): void {
    if (typeof window === 'undefined') return;
    this.musicWanted = true;
    if (!this.ctx || this.ctx.state === 'suspended') return;
    this.ensureMusicBus(this.ctx);
    if (this.schedulerId !== null) return;

    this.nextNoteTime = Math.max(this.nextNoteTime, this.ctx.currentTime + 0.06);
    this.schedulerId = window.setInterval(() => {
      if (!this.ctx || !this.musicFilter) return;
      if (this.ctx.state !== 'running') return;

      // Reset cleanly if tab was backgrounded
      if (this.nextNoteTime < this.ctx.currentTime - 0.5) {
        this.nextNoteTime = this.ctx.currentTime + 0.05;
      }

      const lookAhead = 0.22;
      while (this.nextNoteTime < this.ctx.currentTime + lookAhead) {
        this.scheduleStep(this.ctx, this.musicFilter, this.currentStep, this.nextNoteTime);
        this.nextNoteTime += STEP_DUR;
        this.currentStep = (this.currentStep + 1) % TOTAL_STEPS;
      }
    }, 65);
  }

  public stopMusic(): void {
    this.musicWanted = false;
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
  }

  private scheduleStep(ctx: AudioContext, dest: AudioNode, step: number, time: number): void {
    if (this.muted) return;

    // 1. Melody (warm triangle voice)
    const mel = MELODY_PATTERN[step];
    if (mel) {
      const freq = NOTE_FREQS[mel.note];
      if (freq) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);
        const dur = mel.len * STEP_DUR;
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(0.11, time + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0008, time + dur);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(time);
        osc.stop(time + dur + 0.02);
      }
    }

    // 2. Bass (soft warm sine pluck)
    const bass = BASS_PATTERN[step];
    if (bass) {
      const freq = NOTE_FREQS[bass.note];
      if (freq) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        const dur = bass.len * STEP_DUR;
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(0.15, time + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0008, time + dur);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(time);
        osc.stop(time + dur + 0.02);
      }
    }

    // 3. Gentle off-beat chord pad tick
    const chord = CHORD_PATTERN[step];
    if (chord) {
      chord.forEach((n) => {
        const freq = NOTE_FREQS[n];
        if (!freq) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        const dur = STEP_DUR * 0.9;
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(0.032, time + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0008, time + dur);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(time);
        osc.stop(time + dur + 0.02);
      });
    }
  }

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      this.unlock();
    }
    if (!this.ctx || this.ctx.state === 'suspended') return null;
    return this.ctx;
  }

  public playJump(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, t);
    osc.frequency.exponentialRampToValueAtTime(520, t + 0.085);
    gain.gain.setValueAtTime(0.11, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  public playLand(intensity = 1): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const clamped = Math.min(1.4, Math.max(0.3, intensity));
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115 * clamped, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.07);
    gain.gain.setValueAtTime(0.09 * clamped, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.085);
  }

  public playDeath(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    // Dramatic crunch: filtered noise burst
    const bufferSize = Math.floor(ctx.sampleRate * 0.18);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(680, t);
    filter.frequency.exponentialRampToValueAtTime(120, t + 0.17);
    filter.Q.value = 1.1;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.24, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(t);

    // Punchy low drop
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.22);
    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.23);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.24);
  }

  public playRespawn(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.06);
    gain.gain.setValueAtTime(0.055, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  public playTrap(sound: TrapSound = 'click'): void {
    if (sound === 'none') return;
    const ctx = this.getContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    if (sound === 'click') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(760, t);
      osc.frequency.exponentialRampToValueAtTime(260, t + 0.035);
      gain.gain.setValueAtTime(0.07, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.05);
      return;
    }

    if (sound === 'spike') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, t);
      osc.frequency.exponentialRampToValueAtTime(980, t + 0.04);
      osc.frequency.exponentialRampToValueAtTime(320, t + 0.09);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.11);
      return;
    }

    if (sound === 'whoosh') {
      const bufferSize = Math.floor(ctx.sampleRate * 0.14);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(950, t);
      filter.frequency.exponentialRampToValueAtTime(180, t + 0.13);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(t);
      return;
    }

    if (sound === 'slide') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180, t);
      osc.frequency.exponentialRampToValueAtTime(110, t + 0.14);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.17);
      return;
    }

    if (sound === 'slam') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(120, t);
      osc.frequency.exponentialRampToValueAtTime(34, t + 0.16);
      gain.gain.setValueAtTime(0.19, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.19);
      return;
    }

    if (sound === 'flip') {
      const notes = [440, 330, 520];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        const start = t + idx * 0.045;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.06, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.09);
      });
    }
  }

  public playLevelComplete(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = t + i * 0.065;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.11, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.25);
    });
  }

  public playVictory(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = t + i * 0.08;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.11, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  }

  public playUiClick(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(480, t);
    osc.frequency.exponentialRampToValueAtTime(320, t + 0.035);
    gain.gain.setValueAtTime(0.055, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.05);
  }
}

export const gameAudio = new GameAudio();
