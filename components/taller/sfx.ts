// 🔊 Efectos de sonido sintetizados con Web Audio (sin archivos de audio).
// El AudioContext se crea con el primer clic del usuario (política de los
// navegadores) y todo pasa por un volumen maestro que se puede silenciar.

type Mat = "madera" | "metal" | "ladrillo" | "goma";

export class Sfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private drill: { osc: OscillatorNode; lfo: OscillatorNode; gain: GainNode } | null = null;
  private hum: { osc: OscillatorNode; gain: GainNode } | null = null;
  private lastImpact = 0;
  enabled = true;

  unlock() {
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.enabled ? 0.45 : 0;
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate;
      this.noise = this.ctx.createBuffer(1, len, len);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }

  setEnabled(v: boolean) {
    this.enabled = v;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(v ? 0.45 : 0, this.ctx.currentTime, 0.02);
  }

  private ready() {
    return this.ctx && this.master && this.enabled ? this.ctx : null;
  }

  private tone(freq: number, dur: number, type: OscillatorType, vol: number, slideTo?: number, delay = 0) {
    const ctx = this.ready();
    if (!ctx || !this.master) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private burst(dur: number, vol: number, freq: number, q = 1, type: BiquadFilterType = "bandpass", delay = 0) {
    const ctx = this.ready();
    if (!ctx || !this.master || !this.noise) return;
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.02);
  }

  hammer(mat: Mat | null) {
    if (mat === "metal") {
      this.tone(1900, 0.35, "sine", 0.25);
      this.tone(2730, 0.25, "sine", 0.12);
    }
    this.tone(mat === "ladrillo" ? 120 : 170, 0.14, "triangle", 0.7, 70);
    this.burst(0.06, 0.6, mat === null ? 900 : 2200, 0.8);
  }

  pop() {
    this.tone(420, 0.09, "sine", 0.35, 880);
  }

  splat() {
    this.burst(0.14, 0.5, 700, 0.7, "lowpass");
  }

  remove() {
    this.tone(320, 0.16, "square", 0.08, 110);
    this.burst(0.12, 0.3, 500, 0.6, "lowpass");
  }

  screwIn() {
    this.tone(900, 0.05, "square", 0.08);
    this.tone(1300, 0.05, "square", 0.08, undefined, 0.06);
  }

  saw(dur = 0.6, mat: Mat = "madera") {
    const strokes = Math.max(2, Math.round(dur / 0.14));
    const freq = mat === "metal" ? 3800 : mat === "ladrillo" ? 1200 : 2200;
    for (let i = 0; i < strokes; i++) this.burst(0.11, 0.45, freq + (i % 2) * 400, 2.2, "bandpass", i * 0.13);
  }

  impact(speed: number, mat: Mat) {
    const ctx = this.ready();
    if (!ctx) return;
    const now = performance.now();
    if (now - this.lastImpact < 45) return;
    this.lastImpact = now;
    const v = Math.min(1, speed / 16) * 0.5;
    if (mat === "metal") {
      this.tone(1500 + Math.random() * 1500, 0.18, "sine", v * 0.6);
    } else if (mat === "goma") {
      this.tone(110, 0.1, "sine", v);
    } else {
      this.tone(mat === "ladrillo" ? 90 : 150 + Math.random() * 40, 0.12, "triangle", v, 60);
      this.burst(0.05, v * 0.6, mat === "ladrillo" ? 600 : 1400, 0.7);
    }
  }

  drillStart() {
    const ctx = this.ready();
    if (!ctx || !this.master || this.drill) return;
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.value = 95;
    osc.frequency.linearRampToValueAtTime(190, ctx.currentTime + 0.35);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 28;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 18;
    lfo.connect(lfoGain).connect(osc.frequency);
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 1400;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 0.05);
    osc.connect(f).connect(gain).connect(this.master);
    osc.start();
    lfo.start();
    this.drill = { osc, lfo, gain };
  }

  drillStop() {
    if (!this.drill || !this.ctx) {
      this.drill = null;
      return;
    }
    const { osc, lfo, gain } = this.drill;
    const t = this.ctx.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setTargetAtTime(0.0001, t, 0.03);
    osc.stop(t + 0.2);
    lfo.stop(t + 0.2);
    this.drill = null;
  }

  magnetStart() {
    const ctx = this.ready();
    if (!ctx || !this.master || this.hum) return;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = 62;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.1);
    osc.connect(gain).connect(this.master);
    osc.start();
    this.hum = { osc, gain };
  }

  magnetStop() {
    if (!this.hum || !this.ctx) {
      this.hum = null;
      return;
    }
    const t = this.ctx.currentTime;
    this.hum.gain.gain.setTargetAtTime(0.0001, t, 0.04);
    this.hum.osc.stop(t + 0.3);
    this.hum = null;
  }

  chime() {
    [784, 988, 1319].forEach((f, i) => this.tone(f, 0.35, "sine", 0.25, undefined, i * 0.09));
  }

  stopAll() {
    this.drillStop();
    this.magnetStop();
  }

  dispose() {
    this.stopAll();
    if (this.ctx) void this.ctx.close();
    this.ctx = null;
  }
}
