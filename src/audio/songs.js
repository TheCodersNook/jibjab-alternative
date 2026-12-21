// Six original, trend-inspired songs. No samples, no copyrighted audio.
import { Studio, createOfflineContext, mtof } from './studio.js';

export const SONG_DURATION = 24;
const SAMPLE_RATE = 48000;
const cache = new Map();

function normalizeBuffer(buffer, target = 0.92) {
  let peak = 0;
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < data.length; i++) {
      const v = Math.abs(data[i]);
      if (v > peak) peak = v;
    }
  }
  if (peak > 0.0001) {
    const scale = target / peak;
    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < data.length; i++) data[i] *= scale;
    }
  }
  return buffer;
}

// ─────────────────────────────────────────────────────────────
// 1. DISCO FEVER — nu-disco, 120 BPM, D major
// ─────────────────────────────────────────────────────────────
function disco(s) {
  const beat = 0.5;
  const bar = 2;
  const chords = [
    { root: 35, pad: [59, 62, 66, 69], top: [71, 74, 78, 81] }, // Bm7
    { root: 40, pad: [56, 59, 62, 66], top: [68, 71, 74, 78] }, // E9
    { root: 43, pad: [55, 59, 62, 66], top: [67, 71, 74, 78] }, // Gmaj7
    { root: 42, pad: [54, 58, 61, 64], top: [66, 70, 73, 76] }, // F#7
  ];
  const seq = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 0];

  for (let b = 0; b < 12; b++) {
    const t = b * bar;
    const ch = chords[seq[b]];
    const next = chords[seq[(b + 1) % 12]];
    const chorus = b >= 8;
    const groove = b >= 4;

    s.pad(t, ch.pad, bar * 0.96, chorus ? 0.13 : 0.1, {
      cutoff: chorus ? 2400 : 1600, attack: 0.06, release: 0.25, verb: 0.45, type2: 'triangle',
    });

    const pattern = [0, 12, 0, 12, 0, 12, 10, 12];
    for (let i = 0; i < 8; i++) {
      let m = ch.root + pattern[i];
      if (i === 7) {
        const diff = next.root - ch.root;
        m = ch.root + (diff > 0 ? diff - 2 : diff + 2);
      }
      s.bass(t + i * beat * 0.5, m, 0.2, i % 2 === 0 ? 0.5 : 0.42, { cutoff: 760, sub: 0.75 });
    }

    for (let q = 0; q < 4; q++) {
      s.kick(t + q * beat, b === 0 ? 0.72 : 0.86, { f0: 150, f1: 48, dur: 0.36 });
      if (q % 2 === 1) {
        s.clap(t + q * beat, chorus ? 0.5 : 0.4, { verb: 0.25 });
        if (chorus) s.snare(t + q * beat, 0.22, { verb: 0.2 });
      }
      s.hat(t + q * beat + beat * 0.5, chorus ? 0.24 : 0.2, { open: true, verb: 0.06 });
      if (b >= 1) {
        s.hat(t + q * beat + beat * 0.25, 0.1, { pan: -0.15 });
        s.hat(t + q * beat + beat * 0.75, 0.12, { pan: 0.15 });
      }
    }
    if (groove) {
      for (let i = 0; i < 16; i++) s.shaker(t + i * bar / 16, i % 4 === 2 ? 0.14 : 0.08, { pan: i % 2 ? 0.25 : -0.25 });
    }

    for (let q = 0; q < 4; q++) {
      s.pluck(t + q * beat + beat * 0.5, ch.top[1] + 12, 0.07, 0.075, { type: 'sawtooth', cutoff: 2200, verb: 0.15, pan: -0.3 });
      if (groove) s.pluck(t + q * beat + beat * 0.75, ch.top[2] + 12, 0.05, 0.05, { type: 'sawtooth', cutoff: 2000, verb: 0.12, pan: 0.3 });
    }

    if (chorus) {
      [0, 1.5, 2.5].forEach((q) => s.stab(t + q * beat, ch.top, 0.16, 0.11, { cutoff: 2600, verb: 0.3, pan: 0.1 }));
    }
  }

  const hook = [
    [0, 78, 0.5], [0.5, 81, 0.5], [1, 83, 0.75], [1.75, 81, 0.25], [2, 78, 0.5], [2.5, 76, 0.5], [3, 74, 0.5], [3.5, 76, 0.5],
    [4, 76, 0.5], [4.5, 80, 0.5], [5, 83, 0.75], [5.75, 80, 0.25], [6, 78, 0.5], [6.5, 76, 0.5], [7, 74, 0.5], [7.5, 71, 0.5],
    [8, 74, 0.5], [8.5, 78, 0.5], [9, 79, 0.75], [9.75, 78, 0.25], [10, 74, 0.5], [10.5, 71, 0.5], [11, 74, 0.5], [11.5, 78, 0.5],
    [12, 78, 0.5], [12.5, 82, 0.5], [13, 85, 0.75], [13.75, 82, 0.25], [14, 80, 0.5], [14.5, 78, 0.5], [15, 76, 0.5], [15.5, 73, 0.5],
  ];
  for (let phrase = 0; phrase < 3; phrase++) {
    const start = phrase * 8;
    const g = phrase === 0 ? 0.07 : phrase === 1 ? 0.1 : 0.13;
    hook.forEach(([bo, m, d]) => {
      const tt = start + bo * beat;
      if (tt >= 22) return;
      s.lead(tt, m, Math.min(d * beat * 0.9, 0.34), g, {
        cutoff: phrase === 2 ? 3600 : 2600, verb: 0.35, pan: 0.15, attack: 0.02, release: 0.1,
      });
      if (phrase === 2) s.bell(tt, m + 12, 0.5, 0.055, { verb: 0.4, pan: -0.2, glass: 1 });
    });
  }

  for (let b = 8; b < 11; b++) {
    for (let q = 0; q < 8; q++) {
      if ((q + b) % 3 === 0) s.bell(b * bar + q * beat * 0.5, 90 + ((q * 5 + b) % 7), 0.45, 0.035, { verb: 0.5, pan: q % 2 ? 0.4 : -0.4, glass: 1 });
    }
  }

  s.riser(6.6, 1.4, 0.16, { f0: 400, f1: 6500 });
  s.riser(14.5, 1.45, 0.22, { f0: 350, f1: 7500 });
  s.crash(8.0, 0.2, { dur: 1.4 });
  s.crash(16.0, 0.34, { dur: 2.0 });

  s.impact(22.0, 0.85);
  s.pad(22.0, [59, 62, 66, 69, 74], 1.7, 0.16, { cutoff: 2600, attack: 0.02, release: 0.6, verb: 0.5 });
  s.bass(22.0, 35, 1.5, 0.55, { cutoff: 700, sub: 0.9 });
  s.bell(22.0, 83, 1.6, 0.12, { verb: 0.55, glass: 1 });
  s.bell(22.12, 86, 1.5, 0.09, { verb: 0.55, glass: 1 });
  s.bell(22.24, 90, 1.4, 0.07, { verb: 0.55, glass: 1 });
}

// ─────────────────────────────────────────────────────────────
// 2. THE LAST SLICE — festive pop, 120 BPM, C major
// ─────────────────────────────────────────────────────────────
function lastSlice(s) {
  const beat = 0.5;
  const bar = 2;
  const chords = [
    { root: 36, pad: [60, 64, 67, 71], comp: [60, 64, 67, 72], top: [72, 76, 79, 84] }, // Cmaj7
    { root: 45, pad: [57, 60, 64, 67], comp: [57, 60, 64, 69], top: [69, 72, 76, 81] }, // Am7
    { root: 41, pad: [53, 57, 60, 64], comp: [53, 57, 60, 65], top: [65, 69, 72, 77] }, // Fmaj7
    { root: 43, pad: [55, 59, 62, 65], comp: [55, 59, 62, 67], top: [67, 71, 74, 79] }, // G7
  ];
  const seq = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 0];

  for (let b = 0; b < 12; b++) {
    const t = b * bar;
    const ch = chords[seq[b]];
    const chorus = b >= 8;
    const mid = b >= 4;

    s.pad(t, ch.pad, bar * 0.95, chorus ? 0.14 : 0.09, {
      wave: 'triangle', type2: 'sawtooth', cutoff: chorus ? 2200 : 1400, attack: 0.08, release: 0.3, verb: 0.45,
    });

    const jingleAccent = [0.13, 0.04, 0.075, 0.04];
    for (let i = 0; i < 16; i++) {
      s.jingle(t + i * bar / 16, jingleAccent[i % 4] * (chorus ? 1.25 : 1), { pan: i % 2 ? 0.35 : -0.35 });
    }

    const compSteps = chorus ? [0, 2, 4, 6, 8, 10, 12, 14] : [0, 4, 8, 12, 14];
    compSteps.forEach((st, idx) => {
      s.piano(t + st * bar / 16, ch.comp[idx % ch.comp.length], 0.32, chorus ? 0.17 : 0.13, {
        verb: 0.3, pan: idx % 2 ? 0.2 : -0.2, bright: 1.1,
      });
    });

    if (b >= 1) {
      const pat = [0, 0, 12, 0, 0, 12, 7, 12];
      for (let i = 0; i < 8; i++) {
        s.bass(t + i * beat * 0.5, ch.root + pat[i], 0.2, i % 2 === 0 ? 0.44 : 0.34, { cutoff: 650, wave: 'triangle', sub: 0.9 });
      }
    }

    if (b >= 1) {
      for (let q = 0; q < 4; q++) {
        if (b >= 2 || q % 2 === 0) s.kick(t + q * beat, chorus ? 0.84 : 0.7, { f0: 150, f1: 48, dur: 0.34 });
        if (q % 2 === 1) {
          if (mid) s.clap(t + q * beat, chorus ? 0.5 : 0.36, { verb: 0.28 });
          else s.snare(t + q * beat, 0.26, { verb: 0.22 });
        }
        if (mid) s.hat(t + q * beat + beat * 0.5, 0.16, { open: true });
      }
      if (mid) for (let i = 0; i < 16; i++) s.shaker(t + i * bar / 16, i % 4 === 2 ? 0.12 : 0.07, { pan: i % 2 ? 0.3 : -0.3 });
    }

    if (chorus) s.bell(t, ch.top[3], 0.7, 0.08, { glass: 1, verb: 0.45 });
  }

  const melody = [
    [0, 76, 0.5], [0.5, 79, 0.5], [1, 84, 0.75], [1.75, 83, 0.25], [2, 81, 0.5], [2.5, 84, 0.5], [3, 88, 0.5], [3.5, 86, 0.5],
    [4, 84, 0.5], [4.5, 81, 0.5], [5, 76, 0.75], [5.75, 79, 0.25], [6, 81, 0.5], [6.5, 84, 0.5], [7, 83, 0.5], [7.5, 79, 0.5],
    [8, 81, 0.5], [8.5, 84, 0.5], [9, 89, 0.75], [9.75, 88, 0.25], [10, 84, 0.5], [10.5, 81, 0.5], [11, 77, 0.5], [11.5, 81, 0.5],
    [12, 79, 0.5], [12.5, 83, 0.5], [13, 86, 0.75], [13.75, 83, 0.25], [14, 81, 0.5], [14.5, 79, 0.5], [15, 74, 0.5], [15.5, 79, 0.5],
  ];
  for (let phrase = 0; phrase < 3; phrase++) {
    const start = phrase * 8;
    const g = [0.085, 0.1, 0.12][phrase];
    melody.forEach(([bo, m, d]) => {
      const tt = start + bo * beat;
      if (tt >= 22) return;
      s.bell(tt, m, 0.55, g, { glass: 1, verb: 0.45, pan: 0.1 });
      if (phrase === 2) s.lead(tt, m, d * beat * 0.85, 0.055, { type: 'triangle', cutoff: 3200, verb: 0.35, pan: -0.15 });
    });
  }

  s.bell(0, 72, 1.8, 0.1, { verb: 0.5 });
  s.bell(8, 84, 1.8, 0.09, { verb: 0.5 });
  s.bell(16, 84, 2.0, 0.12, { verb: 0.5 });
  s.riser(6.7, 1.3, 0.15, { f0: 500, f1: 6000 });
  s.riser(14.5, 1.5, 0.2, { f0: 400, f1: 7000 });
  s.crash(8, 0.18, { dur: 1.4 });
  s.crash(16, 0.32, { dur: 2.0 });

  s.impact(22, 0.8);
  s.pad(22, [60, 64, 67, 72, 76], 1.7, 0.16, { wave: 'triangle', type2: 'sawtooth', cutoff: 2400, attack: 0.02, release: 0.6, verb: 0.5 });
  s.piano(22, 36, 1.6, 0.3, { verb: 0.4 });
  [72, 76, 79, 84].forEach((m, i) => s.piano(22.02 + i * 0.02, m, 1.5, 0.18, { verb: 0.4 }));
  s.bell(22.0, 84, 1.7, 0.12, { glass: 1, verb: 0.5 });
  s.bell(22.15, 88, 1.5, 0.09, { glass: 1, verb: 0.5 });
  s.bell(22.3, 91, 1.3, 0.07, { glass: 1, verb: 0.5 });
  for (let i = 0; i < 8; i++) s.jingle(22.0 + i * 0.12, 0.11 * (1 - i / 10), { pan: i % 2 ? 0.4 : -0.4 });
}

// ─────────────────────────────────────────────────────────────
// 3. BREAKROOM BANGER — funky office pop, 120 BPM, E minor
// ─────────────────────────────────────────────────────────────
function breakroom(s) {
  const beat = 0.5;
  const bar = 2;
  const chords = [
    { root: 40, pad: [52, 55, 59, 62, 66], comp: [55, 59, 62, 66], top: [64, 67, 71, 74] }, // Em9
    { root: 45, pad: [57, 61, 64, 66, 67], comp: [57, 61, 64, 67], top: [64, 67, 69, 73] }, // A13
    { root: 40, pad: [52, 55, 59, 62, 66], comp: [55, 59, 62, 66], top: [64, 67, 71, 74] }, // Em9
    { root: 47, pad: [59, 63, 66, 69, 72], comp: [59, 63, 66, 69], top: [66, 69, 72, 75] }, // B7#9
  ];
  const seq = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 0];

  for (let b = 0; b < 12; b++) {
    const t = b * bar;
    const ch = chords[seq[b]];
    const chorus = b >= 8;
    const mid = b >= 4;
    const st16 = bar / 16;

    const kicks = chorus ? [0, 3, 6, 10, 12] : [0, 6, 10];
    kicks.forEach((st) => s.kick(t + st * st16, st === 0 ? 0.86 : 0.7, { f0: 150, f1: 46, dur: 0.3 }));
    [4, 12].forEach((st) => {
      s.snare(t + st * st16, chorus ? 0.5 : 0.42, { verb: 0.22 });
      if (mid) s.clap(t + st * st16, 0.25, { verb: 0.22 });
    });
    if (mid) s.snare(t + 15 * st16, 0.16, { verb: 0.15, dur: 0.1 });
    for (let i = 0; i < 8; i++) s.hat(t + i * beat * 0.5, i % 2 ? 0.17 : 0.1, { open: i === 7, pan: 0.15 });
    if (mid) for (let i = 0; i < 16; i++) s.shaker(t + i * st16, i % 4 === 0 ? 0.11 : 0.06, { pan: -0.25 });
    if (mid) [2, 6, 10, 14].forEach((st, i) => s.cowbell(t + st * st16, 0.11, { freq: 620, pan: i % 2 ? 0.3 : -0.3, dur: 0.16 }));

    const bassSteps = [0, 3, 6, 8, 11, 14];
    const bassNotes = [0, 0, 7, 10, 12, 7];
    bassSteps.forEach((st, i) => {
      let m = ch.root + bassNotes[i];
      if (i === 5) {
        const next = chords[seq[(b + 1) % 12]];
        const diff = next.root - ch.root;
        m = ch.root + (diff > 0 ? diff - 2 : diff + 2);
      }
      s.bass(t + st * st16, m, 0.2, i === 0 ? 0.5 : 0.4, { cutoff: 900, sub: 0.7, q: 1.2 });
    });

    const stabSteps = chorus ? [0, 3, 6, 10, 12, 14] : [0, 6, 10, 14];
    stabSteps.forEach((st, i) => s.organ(t + st * st16, ch.comp.slice(1), 0.11, chorus ? 0.12 : 0.085, {
      verb: 0.25, pan: i % 2 ? 0.25 : -0.25,
    }));

    s.pad(t, ch.pad, bar * 0.95, chorus ? 0.09 : 0.06, { wave: 'triangle', cutoff: 1300, attack: 0.08, release: 0.25, verb: 0.3 });
    for (let q = 0; q < 4; q++) s.pluck(t + q * beat + beat * 0.5, ch.top[q % 4], 0.08, 0.07, { type: 'sawtooth', cutoff: 1900, verb: 0.15, pan: 0.3 });

    if (chorus) [0, 1.5, 2.5, 3.5].forEach((q) => s.stab(t + q * beat, ch.top, 0.12, 0.12, { cutoff: 2000, verb: 0.25, pan: 0.1 }));
  }

  const riff = [
    [0, 64, 0.5], [0.5, 67, 0.25], [0.75, 69, 0.25], [1, 71, 0.5], [1.5, 74, 0.5], [2, 71, 0.25], [2.25, 69, 0.25], [2.5, 67, 0.5], [3, 64, 0.5], [3.5, 67, 0.5],
    [4, 69, 0.5], [4.5, 73, 0.25], [4.75, 76, 0.25], [5, 73, 0.5], [5.5, 69, 0.5], [6, 67, 0.5], [6.5, 64, 0.5], [7, 67, 0.25], [7.25, 69, 0.25], [7.5, 71, 0.5],
    [8, 64, 0.5], [8.5, 67, 0.25], [8.75, 69, 0.25], [9, 71, 0.5], [9.5, 74, 0.5], [10, 76, 0.5], [10.5, 74, 0.25], [10.75, 71, 0.25], [11, 69, 0.5], [11.5, 67, 0.5],
    [12, 66, 0.5], [12.5, 69, 0.25], [12.75, 72, 0.25], [13, 75, 0.5], [13.5, 72, 0.5], [14, 69, 0.5], [14.5, 66, 0.5], [15, 63, 0.25], [15.25, 66, 0.25], [15.5, 69, 0.5],
  ];
  for (let phrase = 0; phrase < 3; phrase++) {
    const start = phrase * 8;
    const g = [0.08, 0.1, 0.12][phrase];
    riff.forEach(([bo, m, d]) => {
      const tt = start + bo * beat;
      if (tt >= 22) return;
      s.lead(tt, m, d * beat * 0.85, g, { type: 'square', cutoff: 2200, verb: 0.22, pan: -0.15, attack: 0.008, release: 0.08 });
      if (phrase === 2) s.sax(tt, m, d * beat * 0.85, 0.085, { verb: 0.25, pan: 0.25, vib: 0.6 });
    });
  }

  s.bell(0.05, 88, 0.9, 0.08, { glass: 1, verb: 0.4, pan: 0.3 });
  s.riser(6.8, 1.2, 0.14, { f0: 400, f1: 6000 });
  s.riser(14.6, 1.4, 0.2, { f0: 350, f1: 7000 });
  s.crash(8, 0.18, { dur: 1.4 });
  s.crash(16, 0.3, { dur: 1.8 });

  s.impact(22, 0.8);
  s.organ(22, [52, 55, 59, 62, 66, 71], 1.5, 0.2, { verb: 0.35 });
  s.bass(22, 40, 1.5, 0.55, { cutoff: 800, sub: 0.85 });
  s.cowbell(22.0, 0.16, { freq: 620, dur: 0.5 });
  s.cowbell(22.25, 0.12, { freq: 620, dur: 0.5 });
  s.bell(22.0, 88, 1.5, 0.11, { glass: 1, verb: 0.45 });
}

// ─────────────────────────────────────────────────────────────
// 4. FUNK IT UP — slowed funk / phonk, 130 BPM, F minor
// ─────────────────────────────────────────────────────────────
function funk(s) {
  const beat = 60 / 130;
  const bar = beat * 4;
  const st16 = bar / 16;
  const chords = [
    { root: 41, pad: [53, 56, 60, 63], stab: [56, 60, 63, 68] }, // Fm7
    { root: 37, pad: [49, 53, 56, 60], stab: [53, 56, 60, 65] }, // Dbmaj7
    { root: 44, pad: [56, 60, 63, 67], stab: [60, 63, 67, 72] }, // Abmaj7
    { root: 39, pad: [51, 55, 58, 62], stab: [55, 58, 62, 67] }, // Ebmaj7
  ];
  const seq = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 0, 0];

  for (let b = 0; b < 13; b++) {
    const t = b * bar;
    const ch = chords[seq[b]];
    const isIntro = b < 2;
    const isBreak = b >= 6 && b <= 8;
    const isDropB = b >= 9 && b < 12;
    const isFinal = b === 12;
    const stopAt = b === 8 ? 12 : 16;

    if (isBreak || isDropB || isFinal) {
      s.pad(t, ch.pad, bar * 0.95, isDropB ? 0.1 : 0.08, {
        cutoff: isDropB ? 1500 : 900, attack: 0.1, release: 0.25, verb: 0.35,
      });
    }

    if (!isFinal) {
      const kicks = isIntro ? [0, 6, 10] : isBreak ? [0, 10] : [0, 3, 6, 10, 12];
      kicks.filter((st) => st < stopAt).forEach((st, i) => s.kick(t + st * st16, i === 0 ? 0.95 : 0.78, { f0: 135, f1: 40, dur: 0.42, click: 0.35 }));

      if (isBreak) {
        [4, 12].filter((st) => st < stopAt).forEach((st) => s.clap(t + st * st16, 0.5, { verb: 0.3 }));
      } else {
        [4, 12].filter((st) => st < stopAt).forEach((st) => {
          s.snare(t + st * st16, 0.5, { verb: 0.2, tone: 170 });
          s.clap(t + st * st16, 0.32, { verb: 0.25 });
        });
      }

      for (let i = 0; i < stopAt; i++) {
        const g = i % 4 === 0 ? 0.18 : i % 2 === 0 ? 0.12 : 0.07;
        s.hat(t + i * st16, g, { pan: i % 2 ? 0.2 : -0.2, verb: 0.02 });
        if (isDropB && i % 4 === 2) s.hat(t + i * st16, 0.14, { open: true, pan: 0.25 });
      }

      if (isDropB || isIntro) {
        const rimSteps = (isDropB ? [1, 2, 3, 5, 7, 8, 9, 11, 13, 14, 15] : [2, 5, 7, 10, 13]).filter((st) => st < stopAt);
        rimSteps.forEach((st, i) => {
          s.rim(t + st * st16, 0.16, { pan: i % 2 ? 0.35 : -0.35, verb: 0.08 });
          if (isDropB && i % 3 === 0) s.tom(t + st * st16, 0.22, { f0: 190, f1: 110, dur: 0.16, pan: -0.2 });
        });
      }

      const cowPattern = isBreak ? [[0, 0], [6, 0], [10, 3], [14, 0]] : [[0, 0], [2, 0], [3, 3], [6, 0], [8, 7], [10, 3], [11, 0], [14, 3]];
      cowPattern.filter(([st]) => st < stopAt).forEach(([st, off], i) => {
        s.cowbell(t + st * st16, isBreak ? 0.1 : 0.16, { freq: mtof(77 + off), dur: 0.2, pan: i % 2 ? 0.3 : -0.3, verb: 0.1 });
      });

      const bassPat = isIntro
        ? [[0, 0, 0.8], [10, 0, 0.5]]
        : isBreak
          ? [[0, 0, 1.4], [10, 0, 0.7]]
          : [[0, 0, 0.7], [3, 0, 0.35], [6, 0, 0.5], [10, 7, 0.4], [12, 12, 0.45]];
      bassPat.filter(([st]) => st < stopAt).forEach(([st, off, durB], i) => {
        const slide = isDropB && i === 3 ? ch.root : null;
        s.bass(t + st * st16, ch.root + off, durB * beat, 0.62, {
          cutoff: 260, sub: 1.0, drive: 0.55, slideFrom: slide, q: 1.4, verb: 0.02,
        });
      });
    }

    if (!isIntro && !isFinal) {
      const stabSteps = (isBreak ? [0, 8] : [0, 6, 10, 14]).filter((st) => st < stopAt);
      stabSteps.forEach((st, i) => s.stab(t + st * st16, ch.stab, 0.12, isBreak ? 0.08 : 0.13, {
        cutoff: 1500, verb: 0.22, pan: i % 2 ? 0.25 : -0.25,
      }));
    }

    if (isDropB || isIntro) {
      const voxPattern = isIntro
        ? [[0, 0, 0.4], [6, 3, 0.3], [10, 0, 0.35]]
        : [[2, 0, 0.25], [5, 3, 0.25], [8, 7, 0.3], [11, 3, 0.25], [13, 0, 0.3]];
      voxPattern.forEach(([st, off, durB], i) => s.vocalChop(t + st * st16, 65 + off, durB * beat, 0.17, {
        verb: 0.25, pan: i % 2 ? 0.3 : -0.3, slide: i % 2 ? -1 : 1,
      }));
    }
  }

  s.riser(11.0, 1.6, 0.16, { f0: 300, f1: 5000 });
  s.riser(14.9, 1.65, 0.24, { f0: 300, f1: 7500 });
  s.crash(2 * bar, 0.26, { dur: 1.6 });
  s.crash(9 * bar, 0.34, { dur: 1.8 });
  s.impact(9 * bar, 0.75);

  const ft = 12 * bar;
  s.impact(ft, 0.9);
  s.pad(ft, [41, 53, 56, 60, 63, 68], 1.7, 0.18, { cutoff: 1800, attack: 0.02, release: 0.6, verb: 0.4 });
  s.bass(ft, 41, 1.6, 0.68, { cutoff: 300, sub: 1, drive: 0.6 });
  s.cowbell(ft, 0.2, { freq: mtof(77), dur: 0.5 });
  s.cowbell(ft + 0.23, 0.16, { freq: mtof(80), dur: 0.5 });
  s.vocalChop(ft + 0.02, 65, 0.5, 0.2, { slide: -2, verb: 0.3 });
  s.vocalChop(ft + 0.3, 68, 0.5, 0.18, { slide: -3, verb: 0.3 });
}

// ─────────────────────────────────────────────────────────────
// 5. NOCTURNE FOR LEFTOVERS — dramatic piano, 80 BPM, C minor
// ─────────────────────────────────────────────────────────────
function nocturne(s) {
  const beat = 0.75;
  const bar = 3;
  const chords = [
    { tones: [48, 51, 55, 60, 63, 67, 72], pad: [48, 51, 55, 60], bass: 36 }, // Cm
    { tones: [44, 48, 51, 55, 60, 63, 67], pad: [44, 48, 51, 55], bass: 32 }, // Abmaj7
    { tones: [41, 44, 48, 51, 56, 60, 63], pad: [41, 44, 48, 51], bass: 29 }, // Fm
    { tones: [43, 47, 50, 53, 55, 59, 62], pad: [43, 47, 50, 53], bass: 31 }, // G7
  ];
  const arpIdx = [1, 2, 3, 4, 5, 4, 3, 2, 1, 2, 3, 4, 5, 6, 5, 4];
  const melodies = [
    [[0, 75, 1.5], [1.5, 74, 0.5], [2, 72, 1], [3, 67, 1]],
    [[0, 68, 1.5], [1.5, 67, 0.5], [2, 65, 1], [3, 63, 1]],
    [[0, 65, 1], [1, 68, 0.5], [1.5, 72, 0.5], [2, 70, 1], [3, 68, 1]],
    [[0, 67, 1.5], [1.5, 71, 0.5], [2, 74, 1], [3, 79, 1]],
  ];

  for (let b = 0; b < 8; b++) {
    const t = b * bar;
    const ch = chords[b % 4];
    const phase = b < 2 ? 0 : b < 4 ? 1 : b < 6 ? 2 : 3;

    s.piano(t, ch.tones[0], 2.2, 0.34 + phase * 0.025, { verb: 0.35, bright: 0.8 });
    s.piano(t + beat * 2, ch.tones[2], 1.2, 0.24 + phase * 0.02, { verb: 0.35, bright: 0.8 });

    for (let i = 0; i < 16; i++) {
      const tt = t + i * bar / 16;
      const m = ch.tones[arpIdx[i]];
      const accent = i % 4 === 0;
      const g = [0.17, 0.19, 0.2, 0.21][phase] * (accent ? 1.25 : 0.85);
      s.piano(tt, m, 0.42, g, { verb: 0.42, pan: i % 2 ? 0.22 : -0.22, bright: 1.15 });
    }

    melodies[b % 4].forEach(([bo, m, d]) => {
      s.piano(t + bo * beat, m + (b >= 4 ? 12 : 0), d * beat + 0.25, b >= 4 ? 0.26 : 0.23, { verb: 0.45, pan: 0.08, bright: 1.3 });
    });

    if (b >= 1) {
      s.pad(t, ch.pad, bar * 0.96, 0.06 + (b >= 2 ? 0.025 : 0) + (b >= 4 ? 0.05 : 0) + (b >= 6 ? 0.03 : 0), {
        cutoff: b >= 4 ? 1500 : 1000, attack: 0.6, release: 0.7, verb: 0.55, detune: 10,
      });
    }
    if (b >= 4) {
      s.pad(t, ch.pad.map((m) => m + 12), bar * 0.95, 0.06, {
        wave: 'triangle', type2: 'sine', cutoff: 1800, attack: 0.5, release: 0.6, verb: 0.6, detune: 12,
      });
      const kicks = b >= 6 ? [0, 2.5, 3.25] : [0, 2.5];
      kicks.forEach((bo, i) => s.kick(t + bo * beat, i === 0 ? 0.85 : 0.65, { f0: 110, f1: 36, dur: 0.7, click: 0.15, verb: 0.12 }));
      s.snare(t + 2 * beat, b >= 6 ? 0.5 : 0.4, { verb: 0.35, tone: 150, dur: 0.24 });
      if (b >= 6) s.clap(t + 2 * beat, 0.3, { verb: 0.35 });
      for (let i = 0; i < 8; i++) s.hat(t + i * beat * 0.5, i % 2 ? 0.07 : 0.11, { pan: 0.15, verb: 0.08 });
      s.bass(t, ch.bass, beat * 1.8, 0.5, { cutoff: 220, sub: 1, wave: 'sine', drive: 0.2, verb: 0.05 });
      s.bass(t + 2.5 * beat, ch.bass, beat * 1.2, 0.42, { cutoff: 220, sub: 1, wave: 'sine', drive: 0.2, verb: 0.05 });
    }

    if (b === 2 || b === 4 || b === 6) s.tom(t, 0.5, { f0: 95, f1: 48, dur: 0.9, verb: 0.35 });
    if (b === 6) {
      for (let i = 0; i < 8; i++) s.tom(t + bar - 0.9 + i * 0.11, 0.12 + i * 0.035, { f0: 120, f1: 70, dur: 0.25, verb: 0.3 });
    }
  }

  // Low fridge hum.
  const hum = s.ctx.createOscillator();
  const humG = s.ctx.createGain();
  hum.type = 'sine';
  hum.frequency.value = 58;
  humG.gain.value = 0.035;
  hum.connect(humG);
  humG.connect(s.dry);
  hum.start(0);
  hum.stop(24);

  s.riser(10.6, 1.35, 0.16, { f0: 200, f1: 3500 });
  s.riser(16.8, 1.15, 0.2, { f0: 250, f1: 5000 });
  s.crash(12.0, 0.24, { dur: 2.2, verb: 0.35 });
  s.crash(18.0, 0.3, { dur: 2.2, verb: 0.35 });

  const ft = 22.4;
  s.impact(ft, 0.95);
  [36, 48, 55, 60, 63, 72].forEach((m, i) => s.piano(ft + i * 0.012, m, 1.5, i === 0 ? 0.34 : 0.2, { verb: 0.45, bright: i === 0 ? 0.8 : 1.1 }));
  s.pad(ft, [48, 51, 55, 60, 63, 67, 72], 1.35, 0.18, { cutoff: 1900, attack: 0.03, release: 0.5, verb: 0.55 });
  s.bass(ft, 36, 1.3, 0.55, { cutoff: 240, sub: 1, drive: 0.25 });
  s.bell(ft, 84, 1.4, 0.1, { verb: 0.55, glass: 1 });
  s.bell(ft + 0.12, 87, 1.3, 0.07, { verb: 0.55, glass: 1 });
}

// ─────────────────────────────────────────────────────────────
// 6. SAXOPHONE SITUATION — sax house, 120 BPM, A-flat major
// ─────────────────────────────────────────────────────────────
function saxSong(s) {
  const beat = 0.5;
  const bar = 2;
  const chords = [
    { root: 44, pad: [56, 60, 63, 67], comp: [56, 60, 63, 67] }, // Abmaj7
    { root: 41, pad: [53, 56, 60, 63], comp: [53, 56, 60, 63] }, // Fm7
    { root: 37, pad: [49, 53, 56, 60], comp: [49, 53, 56, 60] }, // Dbmaj7
    { root: 39, pad: [51, 55, 58, 62, 65], comp: [51, 55, 58, 62] }, // Eb9
  ];
  const seq = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 0];

  for (let b = 0; b < 12; b++) {
    const t = b * bar;
    const ch = chords[seq[b]];
    const chorus = b >= 8;
    const mid = b >= 4;

    for (let q = 0; q < 4; q++) {
      s.kick(t + q * beat, chorus ? 0.88 : 0.82, { f0: 150, f1: 47, dur: 0.36 });
      if (q % 2 === 1) {
        s.clap(t + q * beat, chorus ? 0.52 : 0.42, { verb: 0.25 });
        if (mid) s.snare(t + q * beat, 0.2, { verb: 0.2 });
      }
      s.hat(t + q * beat + beat * 0.5, chorus ? 0.25 : 0.2, { open: true, verb: 0.06 });
      if (mid) {
        s.hat(t + q * beat + beat * 0.25, 0.1, { pan: -0.2 });
        s.hat(t + q * beat + beat * 0.75, 0.12, { pan: 0.2 });
      }
    }
    if (mid) for (let i = 0; i < 16; i++) s.shaker(t + i * bar / 16, i % 4 === 2 ? 0.13 : 0.07, { pan: i % 2 ? 0.3 : -0.3 });

    [0.5, 1.5, 2.5, 3.5].forEach((bo, i) => s.bass(t + bo * beat, ch.root + (i === 3 ? 12 : 0), 0.22, 0.5, { cutoff: 700, sub: 0.8 }));
    if (chorus) s.bass(t, ch.root, 0.2, 0.35, { cutoff: 600, wave: 'triangle', sub: 0.9 });

    const stabs = chorus ? [0, 1.5, 2.5, 3.5] : [0, 1.5, 2.5];
    stabs.forEach((bo, i) => s.stab(t + bo * beat, ch.comp, 0.14, chorus ? 0.15 : 0.11, {
      cutoff: 2300, verb: 0.28, pan: i % 2 ? 0.25 : -0.25, type2: 'triangle',
    }));
    s.pad(t, ch.pad, bar * 0.95, chorus ? 0.1 : 0.07, {
      cutoff: chorus ? 2200 : 1500, attack: 0.08, release: 0.25, verb: 0.45, type2: 'triangle',
    });
  }

  const riff = [
    [0, 72, 0.5], [0.5, 75, 0.5], [1, 77, 0.5], [1.5, 75, 0.5], [2, 72, 0.75], [2.75, 70, 0.25], [3, 72, 0.9],
    [4, 68, 0.5], [4.5, 72, 0.5], [5, 75, 0.5], [5.5, 77, 0.5], [6, 80, 0.9], [7, 79, 0.5], [7.5, 75, 0.5],
    [8, 77, 0.5], [8.5, 73, 0.5], [9, 77, 0.5], [9.5, 80, 0.5], [10, 77, 0.5], [10.5, 75, 0.5], [11, 73, 0.9],
    [12, 75, 0.5], [12.5, 79, 0.5], [13, 82, 0.5], [13.5, 79, 0.5], [14, 77, 0.75], [14.75, 75, 0.25], [15, 73, 0.5], [15.5, 70, 0.5],
  ];
  for (let phrase = 0; phrase < 3; phrase++) {
    const start = phrase * 8;
    const baseGain = [0.17, 0.25, 0.34][phrase];
    riff.forEach(([bo, m, d], i) => {
      const tt = start + bo * beat;
      if (tt >= 22) return;
      const barInPhrase = Math.floor(bo / 4);
      const localGain = baseGain * (1 + barInPhrase * 0.08);
      s.sax(tt, m, d * beat * 0.92, localGain, {
        verb: 0.35, pan: 0.05, scoop: i % 4 === 0 ? 1.2 : 0, bright: 0.9 + phrase * 0.12, vib: 1,
      });
      if (phrase === 2) s.sax(tt, m + 12, d * beat * 0.9, localGain * 0.35, { verb: 0.4, pan: -0.25, bright: 1.2, vib: 0.8 });
    });
    if (phrase >= 1) {
      const stabsAt = phrase === 1 ? [14.5, 15.25] : [2.5, 6.5, 10.5, 14.5, 15.25];
      stabsAt.forEach((bo) => {
        const tt = start + bo * beat;
        if (tt >= 22) return;
        [68, 72, 75].forEach((m, j) => s.sax(tt, m, 0.16, phrase === 2 ? 0.16 : 0.11, {
          verb: 0.35, pan: (j - 1) * 0.35, bright: 1.1, vib: 0.4,
        }));
      });
    }
  }

  [8.0, 16.0].forEach((tt) => {
    s.vocalChop(tt, 68, 0.22, 0.2, { verb: 0.3, pan: 0.2, slide: -2 });
    s.vocalChop(tt + 0.25, 72, 0.3, 0.2, { verb: 0.3, pan: -0.2, slide: -3 });
  });

  s.riser(6.8, 1.2, 0.14, { f0: 400, f1: 6000 });
  s.riser(14.5, 1.5, 0.22, { f0: 350, f1: 7500 });
  s.crash(8, 0.2, { dur: 1.4 });
  s.crash(16, 0.34, { dur: 2.0 });

  s.impact(22, 0.85);
  s.pad(22, [56, 60, 63, 67, 72, 75], 1.7, 0.16, { cutoff: 2400, attack: 0.02, release: 0.6, verb: 0.5 });
  s.bass(22, 44, 1.5, 0.55, { cutoff: 700, sub: 0.9 });
  [56, 60, 63, 67, 72].forEach((m, i) => s.piano(22 + i * 0.012, m + 12, 1.4, 0.15, { verb: 0.4, pan: (i - 2) * 0.15 }));
  s.sax(22.0, 80, 1.1, 0.34, { verb: 0.45, bright: 1.2, fall: 5, vib: 1.2 });
  s.sax(22.05, 84, 1.0, 0.22, { verb: 0.45, bright: 1.2, fall: 4, vib: 1.2 });
  s.sax(22.1, 87, 0.9, 0.16, { verb: 0.45, bright: 1.2, fall: 3, vib: 1.2 });
  s.crash(22.0, 0.3, { dur: 2.0 });
}

const composers = { disco, lastSlice, breakroom, funk, nocturne, sax: saxSong };

export const SONG_IDS = Object.keys(composers);

export async function renderBuiltInSong(id) {
  const composer = composers[id];
  if (!composer) throw new Error(`Unknown song: ${id}`);
  const ctx = createOfflineContext(SONG_DURATION, SAMPLE_RATE);
  const studio = new Studio(ctx);
  composer(studio, ctx);
  const buffer = await ctx.startRendering();
  return normalizeBuffer(buffer, 0.92);
}

export function getBuiltInSong(id) {
  if (!cache.has(id)) {
    const p = renderBuiltInSong(id).catch((err) => {
      cache.delete(id);
      throw err;
    });
    cache.set(id, p);
  }
  return cache.get(id);
}
