// Tiny in-browser studio. Every sound is synthesized with Web Audio nodes,
// so the site ships no licensed music and needs no server.

export const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function makeNoiseBuffer(ctx) {
  const len = Math.floor(ctx.sampleRate * 2);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = 0.72 * last + 0.28 * white;
      data[i] = white * 0.72 + last * 0.28;
    }
  }
  return buf;
}

function makeImpulse(ctx, seconds = 2.4, decay = 2.6) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * (i < 400 ? i / 400 : 1);
    }
  }
  return buf;
}

function setSustain(param, t, dur, peak, a, d, s, r) {
  const attackEnd = t + Math.max(0.003, a);
  const decayEnd = attackEnd + Math.max(0.01, d);
  const sustainLevel = Math.max(0.0002, peak * s);
  param.setValueAtTime(0.0001, t);
  param.linearRampToValueAtTime(Math.max(0.0002, peak), attackEnd);
  param.linearRampToValueAtTime(sustainLevel, decayEnd);
  const holdEnd = Math.max(t + Math.max(dur, 0.01), decayEnd);
  param.setValueAtTime(sustainLevel, holdEnd);
  param.linearRampToValueAtTime(0.0001, holdEnd + Math.max(0.03, r));
}

function setDecay(param, t, peak, a, d) {
  param.setValueAtTime(0.0001, t);
  param.linearRampToValueAtTime(Math.max(0.0002, peak), t + Math.max(0.002, a));
  param.exponentialRampToValueAtTime(0.0001, t + Math.max(0.004, a) + Math.max(0.02, d));
}

export class Studio {
  constructor(ctx) {
    this.ctx = ctx;
    this.noiseBuf = makeNoiseBuffer(ctx);
    this.noiseOff = 0.13;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -15;
    comp.knee.value = 20;
    comp.ratio.value = 3.2;
    comp.attack.value = 0.004;
    comp.release.value = 0.2;

    const out = ctx.createGain();
    out.gain.value = 0.9;
    comp.connect(out);
    out.connect(ctx.destination);

    this.dry = ctx.createGain();
    this.dry.gain.value = 1;
    this.dry.connect(comp);

    this.verbIn = ctx.createGain();
    this.verbIn.gain.value = 0.9;
    const conv = ctx.createConvolver();
    conv.buffer = makeImpulse(ctx, 2.3, 2.7);
    this.verbIn.connect(conv);
    conv.connect(comp);
  }

  send(node, verb = 0, pan = 0) {
    let tail = node;
    if (pan) {
      const p = this.ctx.createStereoPanner();
      p.pan.value = clamp(pan, -1, 1);
      tail.connect(p);
      tail = p;
    }
    tail.connect(this.dry);
    if (verb > 0) {
      const g = this.ctx.createGain();
      g.gain.value = verb;
      tail.connect(g);
      g.connect(this.verbIn);
    }
  }

  noiseHit(t, dur, { type = 'highpass', f0 = 4000, f1 = null, q = 0.8, gain = 0.2, attack = 0.002, verb = 0, pan = 0 } = {}) {
    const { ctx } = this;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const flt = ctx.createBiquadFilter();
    flt.type = type;
    flt.frequency.setValueAtTime(f0, t);
    if (f1) flt.frequency.exponentialRampToValueAtTime(f1, t + dur);
    flt.Q.value = q;
    const g = ctx.createGain();
    setDecay(g.gain, t, gain, attack, dur);
    src.connect(flt);
    flt.connect(g);
    this.send(g, verb, pan);
    src.start(t, this.noiseOff);
    this.noiseOff = (this.noiseOff + 0.237) % 1.5;
    src.stop(t + dur + 0.08);
  }

  blip(t, f0, f1, dur, gain, type = 'sine', { verb = 0, pan = 0 } = {}) {
    const { ctx } = this;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + Math.max(0.02, dur * 0.8));
    setDecay(g.gain, t, gain, 0.003, dur);
    o.connect(g);
    this.send(g, verb, pan);
    o.start(t);
    o.stop(t + dur + 0.08);
  }

  // ---------- Drums ----------
  kick(t, gain = 0.9, { f0 = 155, f1 = 45, dur = 0.42, click = 0.25, verb = 0.02 } = {}) {
    const { ctx } = this;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + 0.11);
    o.frequency.exponentialRampToValueAtTime(f1 * 0.86, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    this.send(g, verb);
    o.start(t);
    o.stop(t + dur + 0.05);
    if (click) this.noiseHit(t, 0.025, { type: 'highpass', f0: 1700, gain: gain * click, attack: 0.001 });
  }

  snare(t, gain = 0.6, { verb = 0.22, pan = 0.05, dur = 0.19, tone = 185 } = {}) {
    this.noiseHit(t, dur, { type: 'bandpass', f0: 1900, q: 0.9, gain, attack: 0.002, verb, pan });
    this.noiseHit(t, 0.09, { type: 'highpass', f0: 4200, q: 0.7, gain: gain * 0.45, attack: 0.001, verb: verb * 0.6, pan });
    this.blip(t, tone, tone * 0.62, 0.13, gain * 0.55, 'triangle', { verb: verb * 0.5 });
  }

  clap(t, gain = 0.55, { verb = 0.28, pan = 0 } = {}) {
    const k = [0, 0.011, 0.024];
    k.forEach((off, i) => {
      this.noiseHit(t + off, i === 2 ? 0.19 : 0.035, {
        type: 'bandpass', f0: i === 2 ? 1400 : 1650, q: 1.1, gain: gain * (i === 2 ? 0.85 : 0.55), attack: 0.001, verb, pan,
      });
    });
  }

  hat(t, gain = 0.22, { open = false, verb = 0.03, pan = 0.12 } = {}) {
    this.noiseHit(t, open ? 0.27 : 0.038, {
      type: 'highpass', f0: open ? 7600 : 8800, q: 0.85, gain, attack: 0.001, verb, pan,
    });
  }

  shaker(t, gain = 0.14, { pan = -0.22, verb = 0.04 } = {}) {
    this.noiseHit(t, 0.055, { type: 'bandpass', f0: 6800, q: 1.3, gain, attack: 0.006, verb, pan });
  }

  crash(t, gain = 0.32, { dur = 1.8, verb = 0.2, pan = 0 } = {}) {
    this.noiseHit(t, dur, { type: 'highpass', f0: 5200, q: 0.6, gain, attack: 0.004, verb, pan });
    this.noiseHit(t, dur * 0.7, { type: 'bandpass', f0: 8200, q: 0.8, gain: gain * 0.45, attack: 0.004, verb, pan });
  }

  tom(t, gain = 0.4, { f0 = 180, f1 = 92, dur = 0.3, verb = 0.12, pan = 0 } = {}) {
    this.blip(t, f0, f1, dur, gain, 'sine', { verb, pan });
    this.noiseHit(t, 0.03, { type: 'lowpass', f0: 900, gain: gain * 0.25, attack: 0.001 });
  }

  cowbell(t, gain = 0.22, { freq = 560, dur = 0.24, verb = 0.08, pan = -0.1 } = {}) {
    const { ctx } = this;
    const g = ctx.createGain();
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq * 1.75;
    bp.Q.value = 1.1;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 380;
    [freq, freq * 1.48].forEach((f) => {
      const o = ctx.createOscillator();
      o.type = 'square';
      o.frequency.setValueAtTime(f, t);
      const og = ctx.createGain();
      og.gain.value = 0.5;
      o.connect(og);
      og.connect(bp);
      o.start(t);
      o.stop(t + dur + 0.05);
    });
    bp.connect(hp);
    hp.connect(g);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.003);
    g.gain.exponentialRampToValueAtTime(gain * 0.35, t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    this.send(g, verb, pan);
  }

  rim(t, gain = 0.3, { verb = 0.1, pan = 0.2 } = {}) {
    this.noiseHit(t, 0.028, { type: 'bandpass', f0: 2600, q: 2.5, gain, attack: 0.001, verb, pan });
    this.blip(t, 830, 560, 0.04, gain * 0.45, 'triangle', { verb: verb * 0.5, pan });
  }

  jingle(t, gain = 0.12, { pan = 0.25, verb = 0.2, bright = 1 } = {}) {
    this.noiseHit(t, 0.085, { type: 'highpass', f0: 5600, q: 0.6, gain, attack: 0.001, verb, pan });
    this.blip(t, 3300 * bright, 3100 * bright, 0.07, gain * 0.6, 'sine', { verb, pan });
    this.blip(t, 4600 * bright, 4300 * bright, 0.055, gain * 0.35, 'sine', { verb, pan });
  }

  riser(t, dur, gain = 0.22, { f0 = 320, f1 = 7200, verb = 0.25 } = {}) {
    const { ctx } = this;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.Q.value = 1.4;
    flt.frequency.setValueAtTime(f0, t);
    flt.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain * 0.25, t + dur * 0.35);
    g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.97);
    g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.06);
    src.connect(flt);
    flt.connect(g);
    this.send(g, verb);
    src.start(t, this.noiseOff);
    this.noiseOff = (this.noiseOff + 0.31) % 1.5;
    src.stop(t + dur + 0.1);

    const o = ctx.createOscillator();
    const og = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(160, t);
    o.frequency.exponentialRampToValueAtTime(920, t + dur);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(500, t);
    lp.frequency.exponentialRampToValueAtTime(5000, t + dur);
    og.gain.setValueAtTime(0.0001, t);
    og.gain.linearRampToValueAtTime(gain * 0.3, t + dur * 0.95);
    og.gain.linearRampToValueAtTime(0.0001, t + dur + 0.08);
    o.connect(lp);
    lp.connect(og);
    this.send(og, verb);
    o.start(t);
    o.stop(t + dur + 0.12);
  }

  impact(t, gain = 0.8) {
    this.kick(t, gain, { f0: 120, f1: 34, dur: 0.9, click: 0.5, verb: 0.2 });
    this.crash(t, gain * 0.36, { dur: 2.2 });
    this.blip(t, 62, 30, 1.3, gain * 0.5, 'sine', { verb: 0.15 });
  }

  // ---------- Tonal instruments ----------
  bass(t, midi, dur, gain = 0.45, { cutoff = 620, q = 0.9, wave = 'sawtooth', sub = 0.8, slideFrom = null, drive = 0, verb = 0.02 } = {}) {
    const { ctx } = this;
    const f = mtof(midi);
    const g = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff * 1.7, t);
    lp.frequency.exponentialRampToValueAtTime(cutoff, t + Math.min(0.22, dur * 0.6));
    lp.Q.value = q;

    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    const mainOsc = ctx.createOscillator();
    mainOsc.type = wave;

    for (const o of [subOsc, mainOsc]) {
      if (slideFrom != null) {
        o.frequency.setValueAtTime(mtof(slideFrom), t);
        o.frequency.exponentialRampToValueAtTime(f, t + 0.11);
      } else {
        o.frequency.setValueAtTime(f, t);
      }
    }
    const subG = ctx.createGain();
    subG.gain.value = sub;
    const mainG = ctx.createGain();
    mainG.gain.value = 0.6;
    subOsc.connect(subG);
    mainOsc.connect(lp);
    lp.connect(mainG);
    if (drive > 0) {
      const shaper = ctx.createWaveShaper();
      const curve = new Float32Array(512);
      const k = 2 + drive * 10;
      for (let i = 0; i < 512; i++) {
        const x = (i / 511) * 2 - 1;
        curve[i] = Math.tanh(k * x) / Math.tanh(k);
      }
      shaper.curve = curve;
      shaper.oversample = '2x';
      mainG.connect(shaper);
      shaper.connect(g);
    } else {
      mainG.connect(g);
    }
    subG.connect(g);

    const end = t + dur + 0.1;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.012);
    g.gain.linearRampToValueAtTime(gain * 0.82, t + Math.min(0.18, Math.max(0.05, dur * 0.5)));
    g.gain.setValueAtTime(gain * 0.82, t + Math.max(dur, 0.05));
    g.gain.linearRampToValueAtTime(0.0001, end);
    this.send(g, verb);
    subOsc.start(t);
    mainOsc.start(t);
    subOsc.stop(end + 0.03);
    mainOsc.stop(end + 0.03);
  }

  pad(t, midis, dur, gain = 0.16, { wave = 'sawtooth', cutoff = 1500, attack = 0.35, release = 0.5, verb = 0.45, detune = 8, q = 0.8, pan = 0, type2 = null } = {}) {
    const { ctx } = this;
    const env = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff * 0.75, t);
    lp.frequency.linearRampToValueAtTime(cutoff, t + Math.min(attack + 0.25, dur * 0.6));
    lp.Q.value = q;
    const per = gain / Math.sqrt(Math.max(1, midis.length));
    midis.forEach((m, i) => {
      const f = mtof(m);
      const spec = [[wave, -detune, 0.55, pan + (i % 2 ? 0.18 : -0.18)], [wave, detune, 0.55, pan + (i % 2 ? -0.18 : 0.18)]];
      if (type2) spec.push([type2, 0, 0.5, pan]);
      spec.forEach(([ty, det, amp, p]) => {
        const o = ctx.createOscillator();
        o.type = ty;
        o.frequency.setValueAtTime(f, t);
        o.detune.value = det;
        const og = ctx.createGain();
        og.gain.value = amp * per;
        o.connect(og);
        if (p) {
          const sp = ctx.createStereoPanner();
          sp.pan.value = clamp(p, -1, 1);
          og.connect(sp);
          sp.connect(lp);
        } else og.connect(lp);
        o.start(t);
        o.stop(t + dur + release + 0.12);
      });
    });
    lp.connect(env);
    setSustain(env.gain, t, dur, 1, attack, 0.3, 0.88, release);
    this.send(env, verb);
  }

  stab(t, midis, dur, gain = 0.18, { wave = 'sawtooth', cutoff = 1900, verb = 0.22, pan = 0, attack = 0.008, release = 0.12, type2 = null } = {}) {
    const { ctx } = this;
    const env = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff * 2, t);
    lp.frequency.exponentialRampToValueAtTime(cutoff, t + Math.min(0.25, dur + 0.08));
    lp.Q.value = 1;
    const per = (gain / Math.sqrt(Math.max(1, midis.length))) * 0.85;
    midis.forEach((m) => {
      [[wave, -5], [wave, 5], ...(type2 ? [[type2, 0]] : [])].forEach(([ty, det]) => {
        const o = ctx.createOscillator();
        o.type = ty;
        o.frequency.setValueAtTime(mtof(m), t);
        o.detune.value = det;
        const og = ctx.createGain();
        og.gain.value = 0.55;
        o.connect(og);
        og.connect(lp);
        o.start(t);
        o.stop(t + dur + release + 0.15);
      });
    });
    lp.connect(env);
    setSustain(env.gain, t, dur, 1, attack, 0.1, 0.55, release);
    this.send(env, verb, pan);
  }

  lead(t, midi, dur, gain = 0.2, { type = 'sawtooth', cutoff = 2600, q = 1.4, attack = 0.012, release = 0.12, verb = 0.25, pan = 0, detune = 6, slideFrom = null } = {}) {
    const { ctx } = this;
    const env = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff * 1.6, t);
    lp.frequency.exponentialRampToValueAtTime(cutoff, t + Math.min(0.2, dur * 0.6 + 0.03));
    lp.Q.value = q;
    [[type, -detune], [type, detune]].forEach(([ty, det]) => {
      const o = ctx.createOscillator();
      o.type = ty;
      o.detune.value = det;
      if (slideFrom != null) {
        o.frequency.setValueAtTime(mtof(slideFrom), t);
        o.frequency.exponentialRampToValueAtTime(mtof(midi), t + 0.09);
      } else o.frequency.setValueAtTime(mtof(midi), t);
      const og = ctx.createGain();
      og.gain.value = 0.5;
      o.connect(og);
      og.connect(lp);
      o.start(t);
      o.stop(t + dur + release + 0.1);
    });
    lp.connect(env);
    setSustain(env.gain, t, dur, gain, attack, 0.09, 0.72, release);
    this.send(env, verb, pan);
  }

  pluck(t, midi, dur = 0.2, gain = 0.22, { type = 'triangle', cutoff = 2600, verb = 0.18, pan = 0, q = 1 } = {}) {
    const { ctx } = this;
    const o = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(mtof(midi), t);
    o2.type = 'sine';
    o2.frequency.setValueAtTime(mtof(midi) * 2, t);
    const g2 = ctx.createGain();
    g2.gain.value = 0.25;
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff, t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(300, cutoff * 0.35), t + dur + 0.04);
    lp.Q.value = q;
    o.connect(lp);
    o2.connect(g2);
    g2.connect(lp);
    lp.connect(g);
    setDecay(g.gain, t, gain, 0.004, Math.max(dur, 0.08));
    this.send(g, verb, pan);
    const end = t + Math.max(dur, 0.08) + 0.12;
    o.start(t);
    o2.start(t);
    o.stop(end);
    o2.stop(end);
  }

  piano(t, midi, dur = 0.6, gain = 0.22, { verb = 0.32, pan = 0, bright = 1 } = {}) {
    const { ctx } = this;
    const f = mtof(midi);
    const g = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1200 + 4500 * bright, t);
    lp.frequency.exponentialRampToValueAtTime(700 + 900 * bright, t + Math.min(1.4, dur + 0.2));
    const total = Math.max(0.25, dur) + 0.5;
    setDecay(g.gain, t, gain, 0.004, total);
    const specs = [
      ['triangle', 1, 1],
      ['sine', 2, 0.34 * bright],
      ['sine', 3, 0.14 * bright],
      ['sine', 4.01, 0.07 * bright],
    ];
    specs.forEach(([ty, ratio, amp]) => {
      const fr = f * ratio;
      if (fr > 9000) return;
      const o = ctx.createOscillator();
      o.type = ty;
      o.frequency.setValueAtTime(fr, t);
      const og = ctx.createGain();
      og.gain.value = amp;
      o.connect(og);
      og.connect(lp);
      o.start(t);
      o.stop(t + total + 0.15);
    });
    lp.connect(g);
    this.send(g, verb, pan);
    this.noiseHit(t, 0.02, { type: 'bandpass', f0: Math.min(3000, Math.max(600, f * 2)), q: 1.2, gain: gain * 0.12, attack: 0.001, pan: pan * 0.5 });
  }

  bell(t, midi, dur = 1.2, gain = 0.18, { verb = 0.45, pan = 0, glass = 0 } = {}) {
    const { ctx } = this;
    const f = mtof(midi);
    const env = ctx.createGain();
    setDecay(env.gain, t, 1, 0.004, Math.max(0.15, dur));
    const partials = glass
      ? [[1, 1], [2.0, 0.32], [3.01, 0.2], [4.2, 0.1]]
      : [[1, 1], [2.01, 0.42], [2.76, 0.26], [5.4, 0.12]];
    partials.forEach(([ratio, amp]) => {
      const fr = f * ratio;
      if (fr > 11000) return;
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(fr, t);
      const og = ctx.createGain();
      og.gain.value = amp;
      o.connect(og);
      og.connect(env);
      o.start(t);
      o.stop(t + Math.max(0.15, dur) + 0.25);
    });
    const out = ctx.createGain();
    out.gain.value = gain;
    env.connect(out);
    this.send(out, verb, pan);
  }

  organ(t, midis, dur, gain = 0.14, { verb = 0.3, pan = 0, release = 0.1 } = {}) {
    const { ctx } = this;
    const g = ctx.createGain();
    setSustain(g.gain, t, dur, gain / Math.sqrt(Math.max(1, midis.length)), 0.012, 0.08, 0.85, release);
    midis.forEach((m, i) => {
      const f = mtof(m);
      [[1, 1], [2, 0.45], [3, 0.22], [4, 0.1]].forEach(([ratio, amp]) => {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(f * ratio, t);
        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 6.1 + i * 0.24;
        const lg = ctx.createGain();
        lg.gain.value = 4 + i;
        lfo.connect(lg);
        lg.connect(o.detune);
        lfo.start(t);
        lfo.stop(t + dur + release + 0.1);
        const og = ctx.createGain();
        og.gain.value = amp;
        o.connect(og);
        og.connect(g);
        o.start(t);
        o.stop(t + dur + release + 0.1);
      });
    });
    this.send(g, verb, pan);
  }

  // Brassy synth sax with a formant edge, vibrato, and breath noise.
  sax(t, midi, dur, gain = 0.24, { verb = 0.32, pan = 0, scoop = 0, bright = 1, rate = 5.4, vib = 1, fall = 0 } = {}) {
    const { ctx } = this;
    const f = mtof(midi);
    const end = t + dur + 0.16;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(gain, t + 0.032);
    env.gain.linearRampToValueAtTime(gain * 0.86, t + 0.095);
    const holdEnd = Math.max(t + dur, t + 0.1);
    env.gain.setValueAtTime(gain * 0.86, holdEnd);
    env.gain.linearRampToValueAtTime(0.0001, end);

    const sum = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3600 + 1900 * bright;
    lp.Q.value = 0.7;
    const bp1 = ctx.createBiquadFilter();
    bp1.type = 'bandpass';
    bp1.frequency.value = 1050;
    bp1.Q.value = 1.3;
    const bp2 = ctx.createBiquadFilter();
    bp2.type = 'bandpass';
    bp2.frequency.value = 2350;
    bp2.Q.value = 1.8;
    const bg1 = ctx.createGain();
    bg1.gain.value = 0.95;
    const bg2 = ctx.createGain();
    bg2.gain.value = 0.6;
    sum.connect(lp);
    lp.connect(env);
    sum.connect(bp1);
    bp1.connect(bg1);
    bg1.connect(env);
    sum.connect(bp2);
    bp2.connect(bg2);
    bg2.connect(env);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = rate;
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(0, t);
    lfoGain.gain.linearRampToValueAtTime(14 * vib, t + Math.min(0.3, Math.max(0.1, dur * 0.5)));
    lfo.connect(lfoGain);
    lfo.start(t);
    lfo.stop(end + 0.05);

    const voices = [
      ['sawtooth', -5, 0.5, 0],
      ['sawtooth', 6, 0.4, 0],
      ['square', 0, 0.22, -1200],
    ];
    voices.forEach(([ty, det, amp, oct]) => {
      const o = ctx.createOscillator();
      o.type = ty;
      o.detune.value = det;
      const base = oct ? f / 2 : f;
      if (scoop > 0) {
        o.frequency.setValueAtTime(base * Math.pow(2, -scoop / 12), t);
        o.frequency.exponentialRampToValueAtTime(base, t + 0.09);
      } else {
        o.frequency.setValueAtTime(base, t);
      }
      if (fall > 0) {
        o.frequency.setValueAtTime(base, t + Math.max(0.01, dur * 0.55));
        o.frequency.exponentialRampToValueAtTime(base * Math.pow(2, -fall / 12), t + dur);
      }
      lfoGain.connect(o.detune);
      const og = ctx.createGain();
      og.gain.value = amp;
      o.connect(og);
      og.connect(sum);
      o.start(t);
      o.stop(end + 0.05);
    });

    this.send(env, verb, pan);
    // air / breath
    this.noiseHit(t, Math.min(0.18, Math.max(0.06, dur)), { type: 'bandpass', f0: 2500, q: 1.2, gain: gain * 0.045, attack: 0.01, verb, pan });
  }

  vocalChop(t, midi, dur = 0.24, gain = 0.22, { verb = 0.25, pan = 0, slide = 0, formant = 1 } = {}) {
    const { ctx } = this;
    const f = mtof(midi);
    const end = t + dur + 0.11;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(gain, t + 0.015);
    env.gain.linearRampToValueAtTime(gain * 0.8, t + 0.07);
    env.gain.setValueAtTime(gain * 0.8, t + Math.max(dur, 0.08));
    env.gain.linearRampToValueAtTime(0.0001, end);
    const sum = ctx.createGain();
    [[760 * formant, 1.1, 1], [1180 * formant, 1.4, 0.65], [2650 * formant, 2, 0.28]].forEach(([freq, q, amp]) => {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = freq;
      bp.Q.value = q;
      const bg = ctx.createGain();
      bg.gain.value = amp;
      sum.connect(bp);
      bp.connect(bg);
      bg.connect(env);
    });
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3200;
    sum.connect(lp);
    const lpg = ctx.createGain();
    lpg.gain.value = 0.45;
    lp.connect(lpg);
    lpg.connect(env);

    [['sawtooth', 0, 0.65], ['square', 7, 0.25], ['sawtooth', -7, 0.35]].forEach(([ty, det, amp]) => {
      const o = ctx.createOscillator();
      o.type = ty;
      o.detune.value = det;
      o.frequency.setValueAtTime(f, t);
      if (slide) {
        o.frequency.exponentialRampToValueAtTime(f * Math.pow(2, slide / 12), t + dur);
      }
      const og = ctx.createGain();
      og.gain.value = amp;
      o.connect(og);
      og.connect(sum);
      o.start(t);
      o.stop(end + 0.04);
    });
    this.send(env, verb, pan);
  }
}

export function createOfflineContext(seconds = 24, sampleRate = 48000) {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  return new OAC(2, Math.ceil(seconds * sampleRate), sampleRate);
}
