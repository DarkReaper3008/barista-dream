/** Procedural Web Audio SFX + gentle café music loop. No audio files. */
class AudioEngine {
  private ctx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private musicTimer: number | null = null;
  private pourNode: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
  sfxEnabled = true;
  musicEnabled = true;

  private ensure(): AudioContext | null {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.5;
        this.sfxGain.connect(this.ctx.destination);
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.16;
        this.musicGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return this.ctx;
    } catch {
      return null;
    }
  }

  unlock(): void {
    const ctx = this.ensure();
    if (ctx && this.musicEnabled) this.startMusic();
  }

  setSfx(on: boolean): void {
    this.sfxEnabled = on;
    if (!on) this.stopPour();
  }

  setMusic(on: boolean): void {
    this.musicEnabled = on;
    if (on) {
      this.ensure();
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  private tone(freq: number, dur: number, type: OscillatorType, vol: number, delay = 0, dest?: GainNode): void {
    const ctx = this.ensure();
    if (!ctx || !this.sfxGain) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(dest ?? this.sfxGain);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  private noise(dur: number, freq: number, vol: number, delay = 0): void {
    const ctx = this.ensure();
    if (!ctx || !this.sfxGain) return;
    if (!this.noiseBuf) {
      const len = ctx.sampleRate * 1.2;
      this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = freq;
    filt.Q.value = 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filt).connect(g).connect(this.sfxGain);
    src.start(t);
    src.stop(t + dur + 0.05);
  }

  click(): void { if (this.sfxEnabled) this.tone(620, 0.07, 'triangle', 0.12); }
  pop(): void { if (this.sfxEnabled) this.tone(380, 0.09, 'sine', 0.18); }
  bell(): void { if (this.sfxEnabled) { this.tone(1318, 0.35, 'sine', 0.14); this.tone(1760, 0.3, 'sine', 0.08, 0.02); } }
  coin(): void { if (this.sfxEnabled) { this.tone(988, 0.09, 'square', 0.07); this.tone(1318, 0.22, 'square', 0.07, 0.07); } }
  perfect(): void {
    if (!this.sfxEnabled) return;
    [659, 880, 1108, 1318].forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.16, i * 0.07));
  }
  good(): void { if (this.sfxEnabled) { this.tone(784, 0.15, 'triangle', 0.14); this.tone(1046, 0.2, 'triangle', 0.12, 0.08); } }
  mediocre(): void { if (this.sfxEnabled) this.tone(440, 0.18, 'triangle', 0.12); }
  angry(): void { if (this.sfxEnabled) { this.tone(160, 0.22, 'sawtooth', 0.14); this.tone(130, 0.3, 'sawtooth', 0.12, 0.12); } }
  steam(): void { if (this.sfxEnabled) this.noise(0.7, 2600, 0.16); }
  clean(): void { if (this.sfxEnabled) { this.noise(0.35, 900, 0.12); this.tone(1175, 0.2, 'sine', 0.1, 0.15); } }
  error(): void { if (this.sfxEnabled) this.tone(220, 0.16, 'square', 0.1); }
  levelUp(): void {
    if (!this.sfxEnabled) return;
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.35, 'triangle', 0.16, i * 0.09));
  }
  dayEnd(): void {
    if (!this.sfxEnabled) return;
    [392, 523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.45, 'triangle', 0.15, i * 0.11));
  }

  pourStart(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensure();
    if (!ctx || !this.sfxGain || this.pourNode) return;
    try {
      if (!this.noiseBuf) this.noise(0.1, 1200, 0.001);
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      src.loop = true;
      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = 1400;
      filt.Q.value = 0.6;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.12);
      src.connect(filt).connect(g).connect(this.sfxGain);
      src.start();
      this.pourNode = { src, gain: g };
    } catch { /* ignore */ }
  }

  stopPour(): void {
    const ctx = this.ctx;
    if (!ctx || !this.pourNode) return;
    try {
      const { src, gain } = this.pourNode;
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
      src.stop(ctx.currentTime + 0.12);
    } catch { /* ignore */ }
    this.pourNode = null;
  }

  private startMusic(): void {
    if (this.musicTimer !== null) return;
    const chords = [
      [261.6, 329.6, 392.0],
      [220.0, 261.6, 329.6],
      [174.6, 220.0, 261.6],
      [196.0, 246.9, 293.7],
    ];
    const melody = [523.3, 659.3, 587.3, 783.99, 659.3, 523.3, 440.0, 587.3];
    let step = 0;
    const tick = () => {
      if (!this.musicEnabled) return;
      const ctx = this.ensure();
      if (!ctx || !this.musicGain) return;
      const chord = chords[Math.floor(step / 2) % chords.length];
      chord.forEach((f) => this.tone(f, 2.4, 'triangle', 0.05, 0, this.musicGain ?? undefined));
      if (step % 2 === 0) {
        this.tone(melody[step % melody.length], 1.1, 'sine', 0.05, 0.3, this.musicGain ?? undefined);
      }
      step += 1;
    };
    tick();
    this.musicTimer = window.setInterval(tick, 2400);
  }

  private stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const sfx = new AudioEngine();
