// The stereo. An original lo-fi loop synthesised live with the Web Audio API: electric
// piano chords, a sine bass, drums from noise, a sparse pentatonic melody, vinyl crackle
// and tape wobble. No samples, no recordings. The sound is placed at the boombox in the
// room, so it pans and fades as the camera moves.

const BPM = 76;
const SPB = 60 / BPM; // seconds per beat
const STEP = SPB / 4; // sixteenth
const SWING = 0.16;

// Fmaj7 · Em7 · Dm9 · Cmaj9, voiced close; bass roots below
const CHORDS = [
  [53, 57, 60, 64],
  [52, 55, 59, 62],
  [50, 53, 57, 60, 64],
  [48, 52, 55, 59, 62],
];
const BASS = [41, 40, 38, 36];
const PENTA = [72, 74, 76, 79, 81, 84];
const KICK = [0, 7, 10];
const SNARE = [4, 12];

const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export class Stereo {
  playing = false;
  private ctx?: AudioContext;
  private bus!: GainNode;
  private master!: GainNode;
  private panner!: PannerNode;
  private analyser!: AnalyserNode;
  private wobble!: GainNode;
  private noise!: AudioBuffer;
  private crackle?: AudioBufferSourceNode;
  private timer = 0;
  private step = 0;
  private next = 0;
  private freq = new Uint8Array(64);
  private seed = 7;

  private rnd() {
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 2147483647;
  }

  private build() {
    const ctx = new AudioContext({ latencyHint: 'playback' });
    this.ctx = ctx;
    // noise buffer shared by drums and crackle
    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    this.bus = ctx.createGain();
    this.bus.gain.value = 0.9;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3200;
    lp.Q.value = 0.4;
    const sat = ctx.createWaveShaper();
    const curve = new Float32Array(1024);
    for (let i = 0; i < curve.length; i++) {
      const x = (i / (curve.length - 1)) * 2 - 1;
      curve[i] = Math.tanh(x * 1.6) / Math.tanh(1.6);
    }
    sat.curve = curve;
    this.panner = new PannerNode(ctx, {
      panningModel: 'HRTF',
      distanceModel: 'inverse',
      refDistance: 1.4,
      rolloffFactor: 0.7,
    });
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 128;
    this.analyser.smoothingTimeConstant = 0.78;
    this.bus.connect(lp).connect(sat).connect(this.panner).connect(this.master).connect(ctx.destination);
    sat.connect(this.analyser);

    // tape wobble: a slow LFO on every pitched voice's detune
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.55;
    this.wobble = ctx.createGain();
    this.wobble.gain.value = 7;
    lfo.connect(this.wobble);
    lfo.start();
  }

  private startCrackle() {
    const ctx = this.ctx!;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * 0.06;
      if (Math.random() < 0.0004) d[i] += (Math.random() - 0.5) * 1.6;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 2400;
    hp.Q.value = 0.6;
    const g = ctx.createGain();
    g.gain.value = 0.22;
    src.connect(hp).connect(g).connect(this.bus);
    src.start();
    this.crackle = src;
  }

  private ep(midi: number, t: number, dur: number, vel: number) {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vel, t + 0.015);
    g.gain.exponentialRampToValueAtTime(vel * 0.35, t + 0.9);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    for (const [type, det, lvl] of [
      ['sine', -4, 1],
      ['triangle', 4, 0.35],
      ['sine', 1200, 0.08],
    ] as const) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = hz(midi);
      o.detune.value = det;
      this.wobble.connect(o.detune);
      o.onended = () => this.wobble.disconnect(o.detune);
      const og = ctx.createGain();
      og.gain.value = lvl;
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + dur + 0.05);
    }
    g.connect(this.bus);
  }

  private bass(midi: number, t: number, dur: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = hz(midi);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.5, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.18, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private kick(t: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.13);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.95, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    o.connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + 0.4);
  }

  private hit(t: number, type: BiquadFilterType, f: number, q: number, level: number, len: number) {
    const ctx = this.ctx!;
    const s = ctx.createBufferSource();
    s.buffer = this.noise;
    const flt = ctx.createBiquadFilter();
    flt.type = type;
    flt.frequency.value = f;
    flt.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    s.connect(flt).connect(g).connect(this.bus);
    s.start(t, Math.random() * 1.5);
    s.stop(t + len + 0.02);
  }

  private lead(midi: number, t: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.value = hz(midi);
    this.wobble.connect(o.detune);
    o.onended = () => this.wobble.disconnect(o.detune);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.09, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + SPB * 1.6);
    o.connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + SPB * 1.7);
  }

  private schedule(i: number, t: number) {
    const bar = Math.floor(i / 16) % 4;
    const s = i % 16;
    const phrase = Math.floor(i / 64);
    if (s === 0) {
      CHORDS[bar].forEach((m) => this.ep(m, t + this.rnd() * 0.012, SPB * 4, 0.075));
      this.bass(BASS[bar], t, SPB * 2.6);
      // a new melody seed per 4-bar phrase, repeated once, so it feels written
      if (bar === 0) this.seed = 11 + (phrase % 2 === 0 ? phrase : phrase - 1) * 97;
    }
    if (s === 10) {
      CHORDS[bar].slice(1).forEach((m) => this.ep(m, t, SPB * 1.6, 0.04));
      this.bass(BASS[bar] + 7, t, SPB * 1.2);
    }
    if (KICK.includes(s)) this.kick(t);
    if (SNARE.includes(s)) {
      this.hit(t, 'bandpass', 1900, 0.9, 0.42, 0.2);
      this.hit(t, 'lowpass', 300, 0.5, 0.2, 0.08);
    }
    if (s % 2 === 0) this.hit(t, 'highpass', 7600, 0.7, s % 4 === 2 ? 0.07 : 0.11, 0.05);
    if (s % 2 === 0 && this.rnd() < 0.2 && phrase > 0) this.lead(PENTA[Math.floor(this.rnd() * PENTA.length)], t);
  }

  private tick = () => {
    const ctx = this.ctx!;
    while (this.next < ctx.currentTime + 0.15) {
      const swing = this.step % 2 === 1 ? STEP * SWING : 0;
      this.schedule(this.step, this.next + swing);
      this.next += STEP;
      this.step++;
    }
  };

  async play() {
    if (!this.ctx) this.build();
    const ctx = this.ctx!;
    await ctx.resume();
    if (!this.crackle) this.startCrackle();
    this.step = 0;
    this.next = ctx.currentTime + 0.08;
    clearInterval(this.timer);
    this.timer = window.setInterval(this.tick, 25);
    this.master.gain.cancelScheduledValues(ctx.currentTime);
    this.master.gain.setTargetAtTime(0.55, ctx.currentTime, 0.25);
    this.playing = true;
  }

  stop() {
    if (!this.ctx || !this.playing) return;
    const ctx = this.ctx;
    this.master.gain.cancelScheduledValues(ctx.currentTime);
    this.master.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    clearInterval(this.timer);
    this.playing = false;
    setTimeout(() => !this.playing && ctx.suspend(), 900);
  }

  /** Place the sound at the boombox and the ears at the camera. */
  place(src: { x: number; y: number; z: number }, cam: { x: number; y: number; z: number }, fwd: { x: number; y: number; z: number }) {
    if (!this.ctx) return;
    const p = this.panner;
    p.positionX.value = src.x;
    p.positionY.value = src.y;
    p.positionZ.value = src.z;
    const l = this.ctx.listener;
    if (l.positionX) {
      l.positionX.value = cam.x;
      l.positionY.value = cam.y;
      l.positionZ.value = cam.z;
      l.forwardX.value = fwd.x;
      l.forwardY.value = fwd.y;
      l.forwardZ.value = fwd.z;
      l.upX.value = 0;
      l.upY.value = 1;
      l.upZ.value = 0;
    }
  }

  /** Eight levels 0..1 for the boombox display. */
  bands(out: number[]) {
    if (!this.ctx || !this.playing) {
      out.fill(0);
      return out;
    }
    this.analyser.getByteFrequencyData(this.freq);
    const edges = [1, 2, 3, 5, 8, 12, 18, 26, 40];
    for (let b = 0; b < 8; b++) {
      let m = 0;
      for (let i = edges[b]; i < edges[b + 1]; i++) m = Math.max(m, this.freq[i]);
      out[b] = m / 255;
    }
    return out;
  }
}
