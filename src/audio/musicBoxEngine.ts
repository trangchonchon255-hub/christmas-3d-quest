export type MusicTrack = 'jingle' | 'silent' | 'wish';

export const MUSIC_TRACK_LABELS: Record<MusicTrack, string> = {
  jingle: 'Jingle Bells',
  silent: 'Silent Night',
  wish: 'We Wish You',
};

interface NoteStep {
  freq: number;
  duration: number;
  bass?: number;
}

const N = {
  REST: 0,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  C3: 130.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
};

const JINGLE_BELLS: NoteStep[] = [
  { freq: N.E5, duration: 1, bass: N.C3 },
  { freq: N.E5, duration: 1 },
  { freq: N.E5, duration: 2, bass: N.G3 },
  { freq: N.E5, duration: 1, bass: N.C3 },
  { freq: N.E5, duration: 1 },
  { freq: N.E5, duration: 2, bass: N.G3 },
  { freq: N.E5, duration: 1, bass: N.C3 },
  { freq: N.G5, duration: 1 },
  { freq: N.C5, duration: 1.5, bass: N.G3 },
  { freq: N.D5, duration: 0.5 },
  { freq: N.E5, duration: 4, bass: N.C3 },

  { freq: N.F5, duration: 1, bass: N.F3 },
  { freq: N.F5, duration: 1 },
  { freq: N.F5, duration: 1.5 },
  { freq: N.F5, duration: 0.5 },
  { freq: N.F5, duration: 1, bass: N.C3 },
  { freq: N.E5, duration: 1 },
  { freq: N.E5, duration: 1 },
  { freq: N.E5, duration: 0.5 },
  { freq: N.E5, duration: 0.5 },
  { freq: N.E5, duration: 1, bass: N.G3 },
  { freq: N.D5, duration: 1 },
  { freq: N.D5, duration: 1 },
  { freq: N.E5, duration: 1 },
  { freq: N.D5, duration: 2, bass: N.G3 },
  { freq: N.G5, duration: 2 },
];

const SILENT_NIGHT: NoteStep[] = [
  { freq: N.G4, duration: 1.5, bass: N.C3 },
  { freq: N.A4, duration: 0.5 },
  { freq: N.G4, duration: 1 },
  { freq: N.E4, duration: 3, bass: N.G3 },

  { freq: N.G4, duration: 1.5, bass: N.C3 },
  { freq: N.A4, duration: 0.5 },
  { freq: N.G4, duration: 1 },
  { freq: N.E4, duration: 3, bass: N.G3 },

  { freq: N.D5, duration: 2, bass: N.G3 },
  { freq: N.D5, duration: 1 },
  { freq: N.B4, duration: 3, bass: N.G3 },

  { freq: N.C5, duration: 2, bass: N.C3 },
  { freq: N.C5, duration: 1 },
  { freq: N.G4, duration: 3, bass: N.C3 },

  { freq: N.A4, duration: 2, bass: N.F3 },
  { freq: N.A4, duration: 1 },
  { freq: N.C5, duration: 1.5, bass: N.F3 },
  { freq: N.B4, duration: 0.5 },
  { freq: N.A4, duration: 1 },
  { freq: N.G4, duration: 1.5, bass: N.C3 },
  { freq: N.A4, duration: 0.5 },
  { freq: N.G4, duration: 1 },
  { freq: N.E4, duration: 3, bass: N.C3 },

  { freq: N.D5, duration: 2, bass: N.G3 },
  { freq: N.D5, duration: 1 },
  { freq: N.F5, duration: 1.5, bass: N.G3 },
  { freq: N.D5, duration: 0.5 },
  { freq: N.B4, duration: 1 },
  { freq: N.C5, duration: 3, bass: N.C3 },
  { freq: N.E5, duration: 3, bass: N.G3 },

  { freq: N.C5, duration: 1.5, bass: N.C3 },
  { freq: N.G4, duration: 0.5 },
  { freq: N.E4, duration: 1 },
  { freq: N.G4, duration: 1.5, bass: N.G3 },
  { freq: N.F4, duration: 0.5 },
  { freq: N.D4, duration: 1 },
  { freq: N.C4, duration: 4, bass: N.C3 },
];

const WE_WISH_YOU: NoteStep[] = [
  { freq: N.G4, duration: 1, bass: N.C3 },
  { freq: N.C5, duration: 1, bass: N.C3 },
  { freq: N.C5, duration: 0.5 },
  { freq: N.D5, duration: 0.5 },
  { freq: N.C5, duration: 0.5 },
  { freq: N.B4, duration: 0.5 },
  { freq: N.A4, duration: 1, bass: N.F3 },
  { freq: N.A4, duration: 1 },

  { freq: N.A4, duration: 1, bass: N.F3 },
  { freq: N.D5, duration: 1, bass: N.G3 },
  { freq: N.D5, duration: 0.5 },
  { freq: N.E5, duration: 0.5 },
  { freq: N.D5, duration: 0.5 },
  { freq: N.C5, duration: 0.5 },
  { freq: N.B4, duration: 1, bass: N.G3 },
  { freq: N.G4, duration: 1 },

  { freq: N.G4, duration: 1, bass: N.G3 },
  { freq: N.E5, duration: 1, bass: N.C3 },
  { freq: N.E5, duration: 0.5 },
  { freq: N.F5, duration: 0.5 },
  { freq: N.E5, duration: 0.5 },
  { freq: N.D5, duration: 0.5 },
  { freq: N.C5, duration: 1, bass: N.A3 },
  { freq: N.A4, duration: 1 },

  { freq: N.G4, duration: 0.5, bass: N.F3 },
  { freq: N.G4, duration: 0.5 },
  { freq: N.A4, duration: 1 },
  { freq: N.D5, duration: 1, bass: N.G3 },
  { freq: N.B4, duration: 1 },
  { freq: N.C5, duration: 3, bass: N.C3 },
];

class MusicBoxEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private asmrGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private windSource: AudioBufferSourceNode | null = null;
  private crackleTimerId: number | null = null;

  private muted = false;
  private asmrEnabled = false;
  private running = false;
  private unlocked = false;
  private pendingStartTrack: MusicTrack | null = null;
  private track: MusicTrack = 'jingle';
  private stepIdx = 0;
  private timerId: number | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.72;
        this.masterGain.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.45;

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.72;
        this.sfxGain.connect(this.masterGain);

        this.asmrGain = this.ctx.createGain();
        this.asmrGain.gain.value = this.asmrEnabled ? 0.25 : 0;
        this.asmrGain.connect(this.masterGain);

        this.delayNode = this.ctx.createDelay(1.0);
        this.delayNode.delayTime.value = 0.28;
        const feedback = this.ctx.createGain();
        feedback.gain.value = 0.22;
        const wetGain = this.ctx.createGain();
        wetGain.gain.value = 0.3;

        this.musicGain.connect(this.masterGain);
        this.musicGain.connect(this.delayNode);
        this.delayNode.connect(feedback);
        feedback.connect(this.delayNode);
        this.delayNode.connect(wetGain);
        wetGain.connect(this.masterGain);
      }

      if (
        this.ctx.state === 'suspended' ||
        (this.ctx.state as string) === 'interrupted'
      ) {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public unlock(): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;

    if (
      ctx.state === 'suspended' ||
      (ctx.state as string) === 'interrupted'
    ) {
      void ctx.resume().catch(() => {});
    }

    if (!this.unlocked) {
      try {
        const silentBuf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(ctx.destination);
        src.start(0);
      } catch {
        // ignore unlock silent buffer errors
      }
      this.unlocked = true;
    }

    if (this.pendingStartTrack !== null && !this.running) {
      const pending = this.pendingStartTrack;
      this.pendingStartTrack = null;
      this.start(pending);
    }

    return true;
  }

  public handleVisibilityChange(hidden: boolean) {
    if (!this.ctx) return;
    if (hidden) {
      if (this.ctx.state === 'running') {
        void this.ctx.suspend().catch(() => {});
      }
    } else if (this.running && !this.muted) {
      if (
        this.ctx.state === 'suspended' ||
        (this.ctx.state as string) === 'interrupted'
      ) {
        void this.ctx.resume().catch(() => {});
      }
    }
  }

  public start(track: MusicTrack = this.track) {
    this.track = track;
    this.stepIdx = 0;
    if (!this.unlocked) {
      this.pendingStartTrack = track;
      this.unlock();
      if (!this.unlocked) return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.pendingStartTrack = null;
    if (this.running) {
      this.reschedule();
      return;
    }
    this.running = true;
    this.scheduleNext();
  }

  public setTrack(track: MusicTrack) {
    if (this.track === track && this.running) return;
    this.track = track;
    this.stepIdx = 0;
    if (this.running) {
      this.reschedule();
    } else {
      this.start(track);
    }
  }

  public cycleTrack(): MusicTrack {
    const order: MusicTrack[] = ['jingle', 'silent', 'wish'];
    const next = order[(order.indexOf(this.track) + 1) % order.length];
    this.setTrack(next);
    return next;
  }

  public getTrack(): MusicTrack {
    return this.track;
  }

  public switchMode(mode: 'adventure' | 'reunion') {
    this.setTrack(mode === 'reunion' ? 'silent' : 'jingle');
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : 0.72,
        this.ctx.currentTime,
        0.05
      );
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setAsmrEnabled(enabled: boolean) {
    this.asmrEnabled = enabled;
    const ctx = this.ensureContext();
    if (!ctx || !this.asmrGain) return;

    this.asmrGain.gain.setTargetAtTime(
      enabled ? 0.28 : 0,
      ctx.currentTime,
      0.15
    );

    if (enabled) {
      this.startAsmrNodes(ctx);
    } else {
      this.stopAsmrNodes();
    }
  }

  private startAsmrNodes(ctx: AudioContext) {
    if (!this.asmrGain) return;

    if (!this.windSource) {
      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 2.2;
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 380;
      filter.Q.value = 1.6;

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.14;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 140;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      const windGain = ctx.createGain();
      windGain.gain.value = 0.28;

      src.connect(filter);
      filter.connect(windGain);
      windGain.connect(this.asmrGain);
      src.start();
      this.windSource = src;
    }

    if (this.crackleTimerId === null) {
      const triggerCrackle = () => {
        if (!this.asmrEnabled || !this.ctx || !this.asmrGain) return;
        if (!this.muted) {
          this.playCampfireCrackle();
        }
        this.crackleTimerId = window.setTimeout(
          triggerCrackle,
          140 + Math.random() * 480
        );
      };
      this.crackleTimerId = window.setTimeout(triggerCrackle, 220);
    }
  }

  private stopAsmrNodes() {
    if (this.windSource) {
      try {
        this.windSource.stop();
        this.windSource.disconnect();
      } catch {
        // ignore
      }
      this.windSource = null;
    }
    if (this.crackleTimerId !== null) {
      window.clearTimeout(this.crackleTimerId);
      this.crackleTimerId = null;
    }
  }

  private playCampfireCrackle() {
    if (!this.ctx || !this.asmrGain) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.024);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1800 + Math.random() * 1600;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.18 + Math.random() * 0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

    src.connect(hp);
    hp.connect(g);
    g.connect(this.asmrGain);
    src.start(now);
  }

  private reschedule() {
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.scheduleNext();
  }

  private scheduleNext() {
    if (!this.running) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const melody =
      this.track === 'silent'
        ? SILENT_NIGHT
        : this.track === 'wish'
        ? WE_WISH_YOU
        : JINGLE_BELLS;
    const beatSec =
      this.track === 'silent' ? 0.72 : this.track === 'wish' ? 0.52 : 0.43;

    const step = melody[this.stepIdx % melody.length];
    this.stepIdx = (this.stepIdx + 1) % melody.length;

    if (!this.muted && ctx.state === 'running' && step.freq > 0) {
      this.playBellNote(
        step.freq,
        step.duration * beatSec,
        this.track === 'silent' ? 0.22 : 0.16
      );
      if (step.bass && step.bass > 0) {
        this.playBassNote(step.bass, step.duration * beatSec * 1.4, 0.08);
      }
    }

    const waitMs = Math.max(80, step.duration * beatSec * 1000);
    this.timerId = window.setTimeout(() => this.scheduleNext(), waitMs);
  }

  private playBellNote(freq: number, durSec: number, volume: number) {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overGain = this.ctx.createGain();

    osc.type = this.track === 'silent' ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + Math.max(0.35, durSec * 1.35)
    );

    overGain.gain.setValueAtTime(0.0001, now);
    overGain.gain.exponentialRampToValueAtTime(volume * 0.22, now + 0.01);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

    osc.connect(gain);
    overtone.connect(overGain);
    gain.connect(this.musicGain);
    overGain.connect(this.musicGain);

    const stopAt = now + Math.max(0.4, durSec * 1.4);
    osc.start(now);
    overtone.start(now);
    osc.stop(stopAt);
    overtone.stop(stopAt);
  }

  private playBassNote(freq: number, durSec: number, volume: number) {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.5, durSec));

    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + Math.max(0.55, durSec));
  }

  public playDiceRoll() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const offsets = [0, 0.08, 0.17, 0.28, 0.42, 0.6, 0.82];
    offsets.forEach((offset, i) => {
      const t = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320 + (i % 3) * 90 + Math.random() * 40, t);
      osc.frequency.exponentialRampToValueAtTime(160, t + 0.055);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.14 - i * 0.012, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.07);
    });
  }

  public playDiceImpact(value: number) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const notes = [523.25, 659.25, 783.99, 1046.5];
    const count = Math.min(4, Math.max(2, Math.ceil(value / 2)));
    for (let i = 0; i < count; i++) {
      const t = ctx.currentTime + i * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(notes[i], t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.18, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.45);
    }
  }

  public playRewardChime() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const notes = [659.25, 783.99, 987.77, 1318.51];
    notes.forEach((f, idx) => {
      const t = ctx.currentTime + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.16, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  }

  public playSealBreak() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chord.forEach((f, i) => {
      const t = ctx.currentTime + i * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.15, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.68);
    });
  }

  public playHop(stepIndex: number) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const t = ctx.currentTime;
    const base = 420 + (stepIndex % 7) * 45;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.exponentialRampToValueAtTime(base * 1.45, t + 0.12);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.exponentialRampToValueAtTime(0.16, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.19);
  }

  public playLanternLaunch() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const notes = [N.C5, N.E5, N.G5, N.C5 * 2];
    notes.forEach((freq, idx) => {
      const t = ctx.currentTime + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.15, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.5);
    });
  }

  public playShootingStar() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const notes = [1046.5, 1318.5, 1567.98, 2093.0];
    notes.forEach((freq, idx) => {
      const t = ctx.currentTime + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.06, t + 0.25);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.12, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  public playChestOpen() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const chord = [N.C4, N.E4, N.G4, N.C5, N.E5, N.G5, N.C5 * 2];
    chord.forEach((freq, idx) => {
      const t = ctx.currentTime + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.17, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.9);
    });
  }
}

export const musicBoxEngine = new MusicBoxEngine();
