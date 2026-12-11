/**
 * Web Audio API Acoustic Engine & Polyphonic Synthesizer
 * Produces authentic warm harmonic timbres (harmonic overtone series)
 * and provides real-time FFT frequency / oscilloscope data.
 */

import { midiToFrequency } from './musicTheory';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private activeVoices: Map<number, { oscs: OscillatorNode[]; gain: GainNode }> = new Map();
  private isMuted: boolean = false;
  private volume: number = 0.7;
  private filterCutoff: number = 4200;
  private analogDetune: number = 3;
  private attackTime: number = 0.015;
  private releaseTime: number = 0.35;

  private initContext() {
    if (!this.ctx) {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtxClass();

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 512;
      this.analyser.smoothingTimeConstant = 0.8;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public getAnalyser(): AnalyserNode | null {
    this.initContext();
    return this.analyser;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && !this.isMuted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.05);
    }
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public setFilterCutoff(hz: number) {
    this.filterCutoff = Math.max(300, Math.min(12000, hz));
  }

  public getFilterCutoff(): number {
    return this.filterCutoff;
  }

  public setAnalogDetune(cents: number) {
    this.analogDetune = Math.max(0, Math.min(25, cents));
  }

  public getAnalogDetune(): number {
    return this.analogDetune;
  }

  public setAttackTime(sec: number) {
    this.attackTime = Math.max(0.005, Math.min(0.2, sec));
  }

  public setReleaseTime(sec: number) {
    this.releaseTime = Math.max(0.05, Math.min(1.5, sec));
  }

  /**
   * Synthesize a single note with acoustic overtones (warm electric piano / celesta timbre)
   */
  public startNote(midi: number, velocity: number = 0.8) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    this.stopNote(midi);

    const freq = midiToFrequency(midi);
    const now = this.ctx.currentTime;

    const voiceGain = this.ctx.createGain();
    voiceGain.gain.setValueAtTime(0, now);
    // Fast attack
    voiceGain.gain.linearRampToValueAtTime(0.28 * velocity, now + 0.015);
    // Decay down to sustain level
    voiceGain.gain.exponentialRampToValueAtTime(0.18 * velocity, now + 0.2);

    const oscs: OscillatorNode[] = [];

    // Fundamental (sine + triangle warm blend)
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);

    // 2nd harmonic (octave overtone 2:1)
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);
    const gain2 = this.ctx.createGain();
    gain2.gain.setValueAtTime(0.35, now);
    osc2.connect(gain2);
    gain2.connect(voiceGain);
    oscs.push(osc2);

    // 3rd harmonic (perfect 5th overtone 3:1)
    const osc3 = this.ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 3, now);
    const gain3 = this.ctx.createGain();
    gain3.gain.setValueAtTime(0.15, now);
    osc3.connect(gain3);
    gain3.connect(voiceGain);
    oscs.push(osc3);

    // Filter to roll off harsh frequencies (warm acoustic curve)
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(freq * 6, 4200), now);
    filter.Q.setValueAtTime(1.2, now);

    osc1.connect(voiceGain);
    voiceGain.connect(filter);
    filter.connect(this.masterGain);

    oscs.push(osc1);

    oscs.forEach(osc => osc.start(now));
    this.activeVoices.set(midi, { oscs, gain: voiceGain });
  }

  public stopNote(midi: number, releaseDuration: number = 0.25) {
    if (!this.ctx) return;
    const voice = this.activeVoices.get(midi);
    if (!voice) return;

    const now = this.ctx.currentTime;
    try {
      voice.gain.gain.cancelScheduledValues(now);
      voice.gain.gain.setValueAtTime(voice.gain.gain.value, now);
      voice.gain.gain.exponentialRampToValueAtTime(0.0001, now + releaseDuration);

      setTimeout(() => {
        voice.oscs.forEach(osc => {
          try {
            osc.stop();
            osc.disconnect();
          } catch {
            // Ignored if already stopped
          }
        });
        voice.gain.disconnect();
      }, releaseDuration * 1000 + 50);
    } catch {
      // Ignored
    }

    this.activeVoices.delete(midi);
  }

  public stopAllNotes() {
    this.activeVoices.forEach((_, midi) => this.stopNote(midi, 0.05));
    this.activeVoices.clear();
  }

  /**
   * Play a chord (array of MIDI notes) for a specified duration
   */
  public playChord(midis: number[], durationSeconds: number = 1.4, staggerMs: number = 15) {
    this.initContext();
    this.stopAllNotes();

    midis.forEach((midi, index) => {
      setTimeout(() => {
        this.startNote(midi, 0.85);
      }, index * staggerMs);
    });

    setTimeout(() => {
      midis.forEach(midi => this.stopNote(midi, 0.35));
    }, durationSeconds * 1000);
  }

  /**
   * Play an arpeggio note-by-note
   */
  public playArpeggio(midis: number[], noteDurationSeconds: number = 0.28) {
    this.initContext();
    this.stopAllNotes();

    midis.forEach((midi, index) => {
      setTimeout(() => {
        this.startNote(midi, 0.9);
        setTimeout(() => this.stopNote(midi, 0.2), noteDurationSeconds * 900);
      }, index * noteDurationSeconds * 1000);
    });
  }

  /**
   * Play an authentic tactile guitar / harp strum (fast progressive roll)
   */
  public playStrum(
    midis: number[],
    durationSeconds: number = 1.6,
    strumSpeedMs: number = 32,
    direction: 'up' | 'down' = 'up'
  ) {
    this.initContext();
    this.stopAllNotes();

    const sorted = [...midis].sort((a, b) => (direction === 'up' ? a - b : b - a));
    sorted.forEach((midi, idx) => {
      setTimeout(() => {
        this.startNote(midi, 0.88);
      }, idx * strumSpeedMs);
    });

    const totalHold = durationSeconds + (sorted.length * strumSpeedMs) / 1000;
    setTimeout(() => {
      sorted.forEach(midi => this.stopNote(midi, 0.4));
    }, totalHold * 1000);
  }

  private latchedMidis: number[] = [];

  /**
   * Latch / Hold a chord indefinitely (Elektron / TE drone mode)
   */
  public toggleLatch(midis: number[]): boolean {
    this.initContext();
    if (this.latchedMidis.length > 0) {
      this.releaseLatch();
      return false;
    }

    this.stopAllNotes();
    this.latchedMidis = [...midis];
    midis.forEach((m, idx) => {
      setTimeout(() => {
        this.startNote(m, 0.65);
      }, idx * 18);
    });
    return true;
  }

  public releaseLatch() {
    if (this.latchedMidis.length > 0) {
      this.latchedMidis.forEach(m => this.stopNote(m, 0.5));
      this.latchedMidis = [];
    }
  }

  public isLatchActive(): boolean {
    return this.latchedMidis.length > 0;
  }

  /**
   * Play chord with octave transposition (-1, 0, +1)
   */
  public playChordOctave(midis: number[], octaveShift: number = 0, durationSeconds: number = 1.4) {
    const shifted = midis.map(m => Math.max(12, Math.min(127, m + octaveShift * 12)));
    this.playChord(shifted, durationSeconds);
  }

  /**
   * Play an A/B cadence:
   * First Chord 1 (e.g. V7/x), brief pause, then Chord 2 (Target x)
   */
  public playCadence(
    chord1Midis: number[],
    chord2Midis: number[],
    onStepChange?: (step: 1 | 2 | 'done') => void
  ) {
    this.initContext();
    this.stopAllNotes();

    onStepChange?.(1);
    this.playChord(chord1Midis, 1.2);

    setTimeout(() => {
      onStepChange?.(2);
      this.playChord(chord2Midis, 1.5);
    }, 1300);

    setTimeout(() => {
      onStepChange?.('done');
    }, 2900);
  }

  /**
   * Play an exact progression sequence with real-time step notifications
   */
  public playProgression(
    chords: { midis: number[]; durationSec?: number; onStart?: () => void }[],
    onComplete?: () => void
  ) {
    this.initContext();
    this.stopAllNotes();

    let accumulatedDelay = 0;
    chords.forEach((chord, index) => {
      const dur = chord.durationSec || 1.1;
      setTimeout(() => {
        chord.onStart?.();
        this.playChord(chord.midis, dur);
        if (index === chords.length - 1) {
          setTimeout(() => {
            onComplete?.();
          }, dur * 1000 + 80);
        }
      }, accumulatedDelay * 1000);
      accumulatedDelay += dur + 0.15;
    });
  }

  /**
   * Play an uplifting success chord chime for gamification rewards
   */
  public playSuccessChime() {
    this.initContext();
    if (!this.ctx || !this.masterGain || this.isMuted) return;
    // Ascending arpeggio: C5, E5, G5, C6
    const notes = [72, 76, 79, 84];
    notes.forEach((midi, idx) => {
      setTimeout(() => {
        this.startNote(midi, 0.7);
        setTimeout(() => this.stopNote(midi, 0.25), 320);
      }, idx * 75);
    });
  }

  /**
   * Play a gentle auditory buzz / dissonance for incorrect guesses
   */
  public playFailureBuzz() {
    this.initContext();
    if (!this.ctx || !this.masterGain || this.isMuted) return;
    // Diminished dyad: F4 and B4 (tritone tension)
    const notes = [65, 71];
    notes.forEach(midi => this.startNote(midi, 0.5));
    setTimeout(() => {
      notes.forEach(midi => this.stopNote(midi, 0.3));
    }, 350);
  }
}

export const audioEngine = new AudioEngine();
