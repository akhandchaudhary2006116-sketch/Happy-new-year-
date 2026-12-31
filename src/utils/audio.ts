/**
 * Romantic Winter Music Box & Soft Sound Effects Engine
 *
 * - OFF by default (never autoplays).
 * - Uses Web Audio API to play a gentle, royalty-free winter music-box / felt-piano lullaby.
 * - OPTIONAL CUSTOM TRACK: If you want to play your own audio file instead,
 *   place it at `/public/audio/our-song.mp3` and set `CUSTOM_AUDIO_URL = '/audio/our-song.mp3'`.
 */

export const CUSTOM_AUDIO_URL: string | null = null;

// Gentle romantic F-major / D-minor music box chord & melody progression (in Hz)
const CHORD_SEQUENCE: { bass: number; notes: number[] }[] = [
  { bass: 174.61, notes: [349.23, 440.0, 523.25, 659.25, 523.25, 440.0] }, // Fmaj7
  { bass: 146.83, notes: [293.66, 349.23, 440.0, 523.25, 440.0, 349.23] }, // Dm7
  { bass: 116.54, notes: [233.08, 293.66, 349.23, 440.0, 523.25, 440.0] }, // Bbmaj7
  { bass: 130.81, notes: [261.63, 329.63, 392.0, 493.88, 523.25, 392.0] }, // C6/maj7 feel
  { bass: 174.61, notes: [349.23, 440.0, 523.25, 698.46, 659.25, 523.25] }, // Fmaj7
  { bass: 164.81, notes: [329.63, 392.0, 493.88, 587.33, 493.88, 392.0] }, // Em7
  { bass: 146.83, notes: [293.66, 349.23, 440.0, 587.33, 523.25, 440.0] }, // Dm9
  { bass: 130.81, notes: [261.63, 349.23, 392.0, 440.0, 392.0, 329.63] }, // Csus4 -> C
];

class RomanticAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timer: number | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private isPlaying = false;
  private step = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playBellNote(freq: number, startTime: number, duration: number, volume: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, startTime);

    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.value = 0.14;

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    harmonic.start(startTime);
    osc.stop(startTime + duration + 0.05);
    harmonic.stop(startTime + duration + 0.05);
  }

  public start(): boolean {
    if (CUSTOM_AUDIO_URL) {
      if (!this.audioEl) {
        this.audioEl = new Audio(CUSTOM_AUDIO_URL);
        this.audioEl.loop = true;
        this.audioEl.volume = 0.45;
      }
      this.audioEl.play().catch(() => {});
      this.isPlaying = true;
      return true;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
    this.masterGain.gain.linearRampToValueAtTime(0.24, now + 0.9);

    if (this.timer !== null) {
      window.clearInterval(this.timer);
    }

    const tick = () => {
      if (!this.ctx || !this.isPlaying) return;
      const barIdx = Math.floor(this.step / 6) % CHORD_SEQUENCE.length;
      const noteIdx = this.step % 6;
      const bar = CHORD_SEQUENCE[barIdx];
      const t = this.ctx.currentTime + 0.03;

      if (noteIdx === 0) {
        this.playBellNote(bar.bass, t, 3.8, 0.16);
      }
      const freq = bar.notes[noteIdx];
      this.playBellNote(freq, t, 2.2, 0.14);

      if (noteIdx === 3 && barIdx % 2 === 0) {
        this.playBellNote(freq * 2, t + 0.12, 1.5, 0.055);
      }

      this.step += 1;
    };

    this.isPlaying = true;
    tick();
    this.timer = window.setInterval(tick, 580);
    return true;
  }

  public stop() {
    this.isPlaying = false;
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
    }
  }

  public playEnvelopeChime(soundEnabled: boolean) {
    if (!soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime + 0.02;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playBellNote(f, t + i * 0.08, 1.1, 0.11);
    });
  }

  public playGiftSparkle(soundEnabled: boolean) {
    if (!soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime + 0.02;
    [587.33, 739.99, 880.0, 1174.66, 1318.51].forEach((f, i) => {
      this.playBellNote(f, t + i * 0.07, 1.35, 0.12);
    });
  }
}

export const audioEngine = new RomanticAudioEngine();
