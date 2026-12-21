// Live fallback synth for the six carols. The bundled clips in public/audio/ are not
// produced by this module: they are 24-second excerpts from Wikimedia Commons recordings
// (see src/data/templates.js for credits). This synth runs only if a clip fails to load.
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

// Play a melody written as [offsetSeconds, midi, durationSeconds, gainMultiplier?].
function playNotes(start, notes, voice, scale = 1, maxTime = 23.4) {
  for (const [dt, midi, dur, mul = 1] of notes) {
    const t = start + dt;
    if (t >= maxTime) continue;
    voice(t, midi, dur, scale * mul);
  }
}

function strumPiano(s, t, midis, dur, gain, opts = {}) {
  midis.forEach((m, i) => s.piano(t + i * 0.008, m, dur, gain, opts));
}

// ─────────────────────────────────────────────────────────────
// 1. DECK THE HALLS — carol disco, 120 BPM, C major
// Traditional Welsh melody "Nos Galan" (16th c.) · English words Thomas Oliphant, 1862 · public domain
// ─────────────────────────────────────────────────────────────
function disco(s) {
  const beat = 0.5;
  const bar = 2;
  const CH = {
    C: { root: 36, pad: [48, 55, 60, 64], top: [60, 64, 67, 72], stab: [55, 60, 64, 67, 72] },
    F: { root: 41, pad: [53, 57, 60, 65], top: [65, 69, 72, 77], stab: [57, 60, 65, 69, 72] },
    G: { root: 43, pad: [50, 55, 59, 62], top: [62, 67, 71, 74], stab: [55, 59, 62, 67, 71] },
  };
  // One chord per second (24 seconds). 0–2 intro, 2–18 verse, 18–22 final chorus, 22–24 button.
  const prog = [
    'C', 'C',
    'C', 'C', 'F', 'G', 'C', 'C', 'F', 'G', 'F', 'G', 'G', 'G', 'C', 'C', 'F', 'G',
    'C', 'C', 'F', 'G',
    'C', 'C',
  ];

  for (let i = 0; i < 22; i++) {
    const t = i;
    const ch = CH[prog[i]];
    const intro = i < 2;
    const chorus = i >= 18;

    s.pad(t, ch.pad, 0.95, intro ? 0.08 : chorus ? 0.13 : 0.1, {
      cutoff: chorus ? 2500 : 1800, attack: 0.05, release: 0.2, verb: 0.42, type2: 'triangle',
    });

    // Octave disco bass on eighth notes.
    const bassPat = [0, 12, 0, 12];
    for (let k = 0; k < 4; k++) {
      s.bass(t + k * 0.25, ch.root + bassPat[k], 0.21, intro ? 0.14 : k % 2 === 0 ? 0.21 : 0.17, {
        cutoff: 760, sub: 0.75, verb: 0.02,
      });
    }

    if (!intro) {
      // Sparkling disco plucks.
      const arp = [ch.top[1] + 12, ch.top[2] + 12, ch.top[0] + 12, ch.top[2]];
      for (let k = 0; k < 4; k++) {
        s.pluck(t + k * 0.25, arp[k], 0.075, 0.055, {
          type: 'sawtooth', cutoff: 2300, verb: 0.18, pan: k % 2 ? 0.3 : -0.3,
        });
        if (chorus) s.bell(t + k * 0.25, ch.top[k % 4] + 24, 0.32, 0.035, { glass: 1, verb: 0.42, pan: k % 2 ? -0.35 : 0.35 });
      }
    }

    if (i >= 4 && (prog[i] !== prog[i - 1] || chorus)) {
      s.stab(t, ch.stab, 0.14, chorus ? 0.14 : 0.1, { cutoff: 2600, verb: 0.3, pan: 0.08, type2: 'triangle' });
      if (chorus) s.stab(t + 0.75, ch.stab, 0.12, 0.08, { cutoff: 2200, verb: 0.3, pan: -0.2, type2: 'triangle' });
    }
  }

  // Disco drums: 11 groove bars + final hit.
  for (let b = 0; b < 11; b++) {
    const t = b * bar;
    const intro = b === 0;
    const big = b >= 9;
    for (let q = 0; q < 4; q++) {
      s.kick(t + q * beat, intro ? 0.72 : 0.86, { f0: 150, f1: 48, dur: 0.36 });
      if (q % 2 === 1) {
        s.clap(t + q * beat, big ? 0.5 : 0.4, { verb: 0.25 });
        if (big) s.snare(t + q * beat, 0.22, { verb: 0.2 });
      }
      s.hat(t + q * beat + beat * 0.5, big ? 0.24 : 0.2, { open: true, verb: 0.06 });
      if (b >= 1) {
        s.hat(t + q * beat + beat * 0.25, 0.1, { pan: -0.15 });
        s.hat(t + q * beat + beat * 0.75, 0.12, { pan: 0.15 });
      }
    }
    if (b >= 2) {
      for (let k = 0; k < 16; k++) s.shaker(t + k * bar / 16, k % 4 === 2 ? 0.13 : 0.075, { pan: k % 2 ? 0.25 : -0.25 });
    }
  }

  // Melody: G F E D C D E C | D E F D E D C B C  (in C major)
  const lineA = [
    [0, 67, 0.22], [0.25, 65, 0.22], [0.5, 64, 0.22], [0.75, 62, 0.22],
    [1, 60, 0.22], [1.25, 62, 0.22], [1.5, 64, 0.22], [1.75, 60, 0.22],
  ];
  const faLa = [
    [0, 62, 0.22], [0.25, 64, 0.22], [0.5, 65, 0.22], [0.75, 62, 0.22],
    [1, 64, 0.34], [1.375, 62, 0.11], [1.5, 60, 0.11], [1.625, 59, 0.11], [1.75, 60, 0.25],
  ];
  const lineC = [
    [0, 62, 0.22], [0.25, 64, 0.22], [0.5, 65, 0.22], [0.75, 62, 0.22],
    [1, 64, 0.22], [1.25, 65, 0.22], [1.5, 67, 0.22], [1.75, 62, 0.22],
  ];
  const faLaC = [
    [0, 64, 0.11], [0.125, 65, 0.11], [0.25, 67, 0.11], [0.375, 69, 0.11],
    [0.5, 71, 0.22], [0.75, 72, 0.22], [1, 71, 0.22], [1.25, 69, 0.22], [1.5, 67, 0.5],
  ];
  const faLaD = [
    [0, 69, 0.22], [0.25, 69, 0.22], [0.5, 69, 0.22], [0.75, 69, 0.22],
    [1, 67, 0.22], [1.25, 65, 0.22], [1.5, 64, 0.11], [1.625, 62, 0.11], [1.75, 60, 0.25],
  ];

  const voice = (t, m, dur, g) => {
    s.lead(t, m, Math.min(dur * 0.88, 0.42), g, {
      type: 'sawtooth', cutoff: 3000, verb: 0.34, pan: 0.12, attack: 0.015, release: 0.08,
    });
    s.bell(t, m + 12, Math.min(dur + 0.25, 0.7), g * 0.42, { glass: 1, verb: 0.42, pan: -0.18 });
  };

  playNotes(2.0, lineA, voice, 0.1);
  playNotes(4.0, faLa, voice, 0.1);
  playNotes(6.0, lineA, voice, 0.11);
  playNotes(8.0, faLa, voice, 0.11);
  playNotes(10.0, lineC, voice, 0.11);
  playNotes(12.0, faLaC, voice, 0.11);
  playNotes(14.0, lineA, voice, 0.115);
  playNotes(16.0, faLaD, voice, 0.12);
  playNotes(18.0, lineA, voice, 0.135);
  playNotes(20.0, faLa, voice, 0.135);

  s.riser(8.8, 1.2, 0.16, { f0: 400, f1: 6500 });
  s.riser(16.7, 1.3, 0.2, { f0: 380, f1: 7200 });
  s.crash(2.0, 0.16, { dur: 1.2 });
  s.crash(10.0, 0.22, { dur: 1.4 });
  s.crash(18.0, 0.34, { dur: 2.0 });

  // Button: big C major hit on "fa la la".
  s.impact(22.0, 0.85);
  s.pad(22.0, [48, 55, 60, 64, 67, 72, 76], 1.8, 0.17, { cutoff: 2600, attack: 0.02, release: 0.6, verb: 0.5, type2: 'triangle' });
  s.bass(22.0, 36, 1.6, 0.55, { cutoff: 700, sub: 0.9 });
  strumPiano(s, 22.0, [48, 55, 60, 64, 67, 72], 1.5, 0.16, { verb: 0.4 });
  s.bell(22.0, 84, 1.6, 0.12, { verb: 0.55, glass: 1 });
  s.bell(22.12, 88, 1.5, 0.09, { verb: 0.55, glass: 1 });
  s.bell(22.24, 91, 1.4, 0.075, { verb: 0.55, glass: 1 });
  s.crash(22.0, 0.3, { dur: 2.0 });
}

// ─────────────────────────────────────────────────────────────
// 2. JINGLE BELLS — festive pop, 120 BPM, C major
// Words & music James Lord Pierpont, 1857 · public domain
// ─────────────────────────────────────────────────────────────
function lastSlice(s) {
  const beat = 0.5;
  const bar = 2;
  const CH = {
    C: { root: 36, pad: [48, 55, 60, 64], comp: [55, 60, 64, 67, 72], top: [72, 76, 79, 84] },
    F: { root: 41, pad: [53, 57, 60, 65], comp: [57, 60, 65, 69, 72], top: [77, 81, 84, 89] },
    G: { root: 43, pad: [50, 55, 59, 62], comp: [55, 59, 62, 67, 71], top: [79, 83, 86, 91] },
  };
  // One chord per second. 0–2 intro, 2–18 chorus x2, 18–22 tag, 22–24 button.
  const prog = [
    'C', 'C',
    'C', 'C', 'C', 'C', 'F', 'C', 'G', 'G', 'C', 'C', 'C', 'C', 'F', 'C', 'G', 'C',
    'C', 'C', 'C', 'C',
  ];

  // Intro flourish + build.
  for (let i = 0; i < 8; i++) s.jingle(0.1 + i * 0.2, 0.05 + i * 0.008, { pan: i % 2 ? 0.35 : -0.35 });
  strumPiano(s, 0.25, [48, 55, 60, 64, 67, 72], 1.4, 0.15, { verb: 0.4 });
  s.bell(0.5, 84, 1.4, 0.09, { glass: 1, verb: 0.45 });
  s.bell(0.75, 88, 1.3, 0.07, { glass: 1, verb: 0.45 });
  s.kick(1.5, 0.55, { f0: 140, f1: 48, dur: 0.3 });
  s.snare(1.75, 0.22, { verb: 0.2 });
  s.riser(0.7, 1.25, 0.14, { f0: 450, f1: 6000 });

  for (let i = 0; i < 22; i++) {
    const t = i;
    const ch = CH[prog[i]];
    const intro = i < 2;
    const tag = i >= 18;

    s.pad(t, ch.pad, 0.95, intro ? 0.08 : tag ? 0.13 : 0.1, {
      wave: 'triangle', type2: 'sawtooth', cutoff: tag ? 2300 : 1600, attack: 0.06, release: 0.24, verb: 0.42,
    });

    if (!intro) {
      strumPiano(s, t, ch.comp, 0.3, tag ? 0.13 : 0.105, { verb: 0.3, pan: 0.12, bright: 1.15 });
      strumPiano(s, t + 0.5, ch.comp.slice(1, 4), 0.26, tag ? 0.11 : 0.085, { verb: 0.3, pan: -0.14, bright: 1.1 });
    }

    const bassPat = intro ? [0] : [0, 12, 7, 12];
    for (let k = 0; k < bassPat.length; k++) {
      const bd = intro ? 0.85 : 0.2;
      s.bass(t + (intro ? 0 : k * 0.25), ch.root + bassPat[k], bd, intro ? 0.42 : k % 2 === 0 ? 0.23 : 0.18, {
        cutoff: 660, wave: 'triangle', sub: 0.88, verb: 0.02,
      });
    }

    if (tag) s.bell(t + 0.25, ch.top[2], 0.4, 0.055, { glass: 1, verb: 0.42, pan: i % 2 ? 0.25 : -0.25 });
  }

  // Drums + sleigh bells for 11 bars.
  for (let b = 0; b < 11; b++) {
    const t = b * bar;
    const intro = b === 0;
    const big = b >= 9;
    const jingleAccent = [0.1, 0.035, 0.065, 0.035];
    for (let k = 0; k < 16; k++) {
      s.jingle(t + k * bar / 16, jingleAccent[k % 4] * (big ? 1.3 : intro ? 0.85 : 1), { pan: k % 2 ? 0.35 : -0.35 });
    }
    if (!intro) {
      for (let q = 0; q < 4; q++) {
        if (q % 2 === 0) s.kick(t + q * beat, big ? 0.86 : 0.74, { f0: 150, f1: 48, dur: 0.34 });
        else {
          s.snare(t + q * beat, big ? 0.44 : 0.32, { verb: 0.24 });
          s.clap(t + q * beat, big ? 0.4 : 0.26, { verb: 0.26 });
        }
        s.hat(t + q * beat + beat * 0.5, 0.13, { open: true, pan: 0.15 });
      }
      if (b >= 1) for (let k = 0; k < 16; k++) s.shaker(t + k * bar / 16, k % 4 === 2 ? 0.1 : 0.06, { pan: k % 2 ? 0.28 : -0.28 });
    }
  }

  // Melody: E E E — | E E E — | E G C D | E — — — | F F F F | F E E E | E D D E | D — G —
  // Second half: G G F D | C — — — on the final phrase.
  const pass = [
    // bars 1–4
    [0, 64, 0.22], [0.25, 64, 0.22], [0.5, 64, 0.44],
    [1, 64, 0.22], [1.25, 64, 0.22], [1.5, 64, 0.44],
    [2, 64, 0.22], [2.25, 67, 0.22], [2.5, 60, 0.22], [2.75, 62, 0.22], [3, 64, 0.9],
    // bars 5–8
    [4, 65, 0.22], [4.25, 65, 0.22], [4.5, 65, 0.22], [4.75, 65, 0.22],
    [5, 65, 0.22], [5.25, 64, 0.22], [5.5, 64, 0.22], [5.75, 64, 0.22],
    [6, 64, 0.22], [6.25, 62, 0.22], [6.5, 62, 0.22], [6.75, 64, 0.22],
    [7, 62, 0.44], [7.5, 67, 0.44],
    // bars 9–12
    [8, 64, 0.22], [8.25, 64, 0.22], [8.5, 64, 0.44],
    [9, 64, 0.22], [9.25, 64, 0.22], [9.5, 64, 0.44],
    [10, 64, 0.22], [10.25, 67, 0.22], [10.5, 60, 0.22], [10.75, 62, 0.22], [11, 64, 0.9],
    // bars 13–16
    [12, 65, 0.22], [12.25, 65, 0.22], [12.5, 65, 0.22], [12.75, 65, 0.22],
    [13, 65, 0.22], [13.25, 64, 0.22], [13.5, 64, 0.22], [13.75, 64, 0.22],
    [14, 67, 0.22], [14.25, 67, 0.22], [14.5, 65, 0.22], [14.75, 62, 0.22],
    [15, 60, 0.95],
  ];
  const tag = [
    [0, 64, 0.22], [0.25, 64, 0.22], [0.5, 64, 0.44],
    [1, 64, 0.22], [1.25, 64, 0.22], [1.5, 64, 0.44],
    [2, 64, 0.22], [2.25, 67, 0.22], [2.5, 60, 0.22], [2.75, 62, 0.22], [3, 64, 0.95],
  ];

  const voice = (t, m, dur, g) => {
    s.bell(t, m, Math.min(dur + 0.3, 0.8), g * 0.62, { glass: 1, verb: 0.42, pan: 0.12 });
    s.lead(t, m, Math.min(dur * 0.86, 0.5), g, { type: 'triangle', cutoff: 3400, verb: 0.32, pan: -0.12, attack: 0.012, release: 0.07 });
    s.piano(t, m, Math.min(dur + 0.15, 0.5), g * 0.32, { verb: 0.32, pan: 0.2, bright: 1.2 });
  };
  const tagVoice = (t, m, dur, g) => {
    voice(t, m, dur, g);
    s.sax(t, m, Math.min(dur * 0.9, 0.44), g * 0.48, { verb: 0.3, pan: 0.24, vib: 0.6, bright: 0.9 });
    s.bell(t, m + 12, Math.min(dur + 0.35, 0.75), g * 0.36, { glass: 1, verb: 0.42, pan: -0.24 });
  };

  playNotes(2.0, pass, voice, 0.11);
  playNotes(10.0, pass, (t, m, dur, g) => voice(t, m, dur, g * 1.06), 0.115);
  playNotes(18.0, tag, tagVoice, 0.13);

  s.riser(8.7, 1.3, 0.16, { f0: 450, f1: 6500 });
  s.riser(16.6, 1.4, 0.2, { f0: 400, f1: 7200 });
  s.crash(2.0, 0.16, { dur: 1.3 });
  s.crash(10.0, 0.26, { dur: 1.6 });
  s.crash(18.0, 0.34, { dur: 2.0 });

  // Button at 22s.
  s.impact(22.0, 0.85);
  s.pad(22.0, [48, 55, 60, 64, 67, 72, 76], 1.8, 0.17, { wave: 'triangle', type2: 'sawtooth', cutoff: 2400, attack: 0.02, release: 0.6, verb: 0.5 });
  s.bass(22.0, 36, 1.6, 0.55, { cutoff: 680, sub: 0.9 });
  strumPiano(s, 22.0, [36, 48, 55, 60, 64, 67, 72], 1.6, 0.18, { verb: 0.4 });
  s.bell(22.0, 84, 1.7, 0.12, { glass: 1, verb: 0.5 });
  s.bell(22.1, 88, 1.6, 0.095, { glass: 1, verb: 0.5 });
  s.bell(22.2, 91, 1.5, 0.08, { glass: 1, verb: 0.5 });
  s.bell(22.3, 96, 1.35, 0.06, { glass: 1, verb: 0.5 });
  for (let i = 0; i < 10; i++) s.jingle(22.0 + i * 0.11, 0.11 * (1 - i / 12), { pan: i % 2 ? 0.4 : -0.4 });
  s.crash(22.0, 0.32, { dur: 2.0 });
}

// ─────────────────────────────────────────────────────────────
// 3. WE WISH YOU A MERRY CHRISTMAS — office-party waltz, 120 BPM, C major
// Traditional English carol (West Country, 16th–19th c., published 1833) · public domain
// ─────────────────────────────────────────────────────────────
function breakroom(s) {
  const beat = 0.5;
  const bar = 1.5; // 3/4 waltz at 120 BPM
  const CH = {
    C: { root: 36, chord: [48, 55, 60, 64, 67] },
    F: { root: 41, chord: [53, 57, 60, 65, 69] },
    G: { root: 43, chord: [50, 55, 59, 62, 67] },
    Am: { root: 45, chord: [45, 52, 57, 60, 64] },
  };
  const prog = ['C', 'C', 'F', 'C', 'G', 'C', 'F', 'G', 'C', 'F', 'C', 'G', 'C', 'F', 'G', 'C'];

  for (let b = 0; b < 16; b++) {
    const t = b * bar;
    const ch = CH[prog[b]];
    const intro = b === 0;
    const party = b >= 8;

    // Oom-pah-pah waltz bass.
    s.bass(t, ch.root, 0.42, intro ? 0.4 : 0.5, { cutoff: 700, wave: 'triangle', sub: 0.9, verb: 0.03 });
    s.bass(t + beat, ch.root + 7, 0.22, 0.25, { cutoff: 600, wave: 'triangle', sub: 0.6 });
    s.bass(t + 2 * beat, ch.root + 7, 0.22, 0.22, { cutoff: 600, wave: 'triangle', sub: 0.6 });

    // Piano pah-pah on beats 2 and 3.
    [beat, 2 * beat].forEach((off, k) => {
      strumPiano(s, t + off, ch.chord, 0.26, intro ? 0.1 : 0.12, { verb: 0.3, pan: k ? 0.2 : -0.2, bright: 1.15 });
    });
    if (b >= 1) s.organ(t + 2 * beat, ch.chord.slice(1), 0.14, party ? 0.085 : 0.065, { verb: 0.22, pan: 0.15 });

    s.pad(t, ch.chord.slice(0, 4), bar * 0.95, party ? 0.07 : 0.055, {
      wave: 'triangle', type2: 'sawtooth', cutoff: 1500, attack: 0.12, release: 0.25, verb: 0.35,
    });

    if (intro) {
      s.rim(t + beat, 0.2, { pan: 0.2 });
      s.rim(t + 2 * beat, 0.18, { pan: -0.2 });
      for (let i = 0; i < 4; i++) s.jingle(t + 0.5 + i * 0.25, 0.06, { pan: i % 2 ? 0.3 : -0.3 });
      continue;
    }

    s.kick(t, 0.7, { f0: 140, f1: 46, dur: 0.3 });
    s.rim(t + beat, 0.16, { pan: 0.25, verb: 0.12 });
    s.rim(t + 2 * beat, 0.14, { pan: -0.25, verb: 0.12 });
    for (let i = 0; i < 6; i++) s.jingle(t + i * 0.25, i % 2 ? 0.045 : 0.075, { pan: i % 2 ? 0.32 : -0.32 });
    if (b >= 3) {
      for (let q = 0; q < 3; q++) s.hat(t + q * beat + 0.25, 0.12, { open: q === 2, pan: 0.12 });
    }
    if (b >= 5) {
      for (let q = 0; q < 3; q++) s.clap(t + q * beat + 0.25, party ? 0.18 : 0.12, { verb: 0.2, pan: q % 2 ? 0.2 : -0.2 });
    }
    if (party) {
      for (let i = 0; i < 6; i++) s.shaker(t + i * 0.25, i % 2 ? 0.07 : 0.1, { pan: i % 2 ? -0.25 : 0.25 });
    }
  }

  // Melody phrases in C major (seconds within each phrase).
  const p1 = [[0, 67, 0.22], [0.25, 72, 0.44], [0.75, 72, 0.44], [1.25, 74, 0.44], [1.75, 72, 0.22], [2.0, 71, 0.22], [2.25, 69, 0.22], [2.5, 69, 0.44]];
  const p2 = [[0, 69, 0.22], [0.25, 74, 0.44], [0.75, 74, 0.44], [1.25, 76, 0.44], [1.75, 74, 0.22], [2.0, 72, 0.22], [2.25, 71, 0.22], [2.5, 67, 0.44]];
  const p3 = [[0, 67, 0.22], [0.25, 76, 0.44], [0.75, 76, 0.44], [1.25, 77, 0.44], [1.75, 76, 0.22], [2.0, 74, 0.22], [2.25, 72, 0.22], [2.5, 69, 0.44]];
  const p4 = [[0, 67, 0.44], [0.5, 67, 0.22], [0.75, 69, 0.22], [1.0, 74, 0.44], [1.5, 71, 0.44], [2.0, 72, 0.85]];
  // "Good tidings we bring to you and your kin"
  const p5 = [[0, 67, 0.22], [0.25, 72, 0.33], [0.6, 72, 0.33], [0.95, 72, 0.33], [1.3, 71, 0.22], [1.55, 71, 0.22], [1.8, 72, 0.22], [2.05, 71, 0.22], [2.3, 69, 0.22], [2.55, 67, 0.6]];
  // "We wish you a merry Christmas and a happy New Year"
  const p6 = [[0, 67, 0.22], [0.25, 72, 0.22], [0.5, 72, 0.22], [0.75, 74, 0.22], [1.0, 72, 0.22], [1.25, 71, 0.22], [1.5, 69, 0.22], [1.75, 69, 0.22], [2.0, 67, 0.22], [2.25, 67, 0.22], [2.5, 69, 0.22], [2.75, 74, 0.22], [3.0, 71, 0.22], [3.25, 72, 0.8]];

  const voice = (t, m, dur, g) => {
    s.lead(t, m, Math.min(dur * 0.86, 0.5), g, { type: 'triangle', cutoff: 3200, verb: 0.32, pan: 0.08, attack: 0.01, release: 0.08 });
    s.bell(t, m + 12, Math.min(dur + 0.25, 0.65), g * 0.5, { glass: 1, verb: 0.4, pan: -0.2 });
    s.piano(t, m, Math.min(dur + 0.12, 0.45), g * 0.35, { verb: 0.3, pan: 0.22, bright: 1.2 });
  };

  playNotes(1.5, p1, voice, 0.1);
  playNotes(4.5, p2, voice, 0.105);
  playNotes(7.5, p3, voice, 0.11);
  playNotes(10.5, p4, voice, 0.115);
  playNotes(14.0, p5, voice, 0.115);
  playNotes(17.75, p6, (t, m, dur, g) => {
    voice(t, m, dur, g);
    s.organ(t, [m, m + 12], Math.min(dur * 0.9, 0.45), g * 0.36, { verb: 0.25, pan: 0.25 });
  }, 0.13);

  for (const [tt, midi] of [[1.5, 84], [4.5, 84], [7.5, 88], [10.5, 86], [14.0, 84], [17.75, 91]]) {
    s.bell(tt, midi, 0.9, 0.07, { glass: 1, verb: 0.45, pan: tt % 2 ? 0.25 : -0.25 });
  }
  s.riser(9.0, 1.4, 0.14, { f0: 450, f1: 6000 });
  s.riser(15.8, 1.8, 0.17, { f0: 400, f1: 6500 });
  s.crash(1.5, 0.14, { dur: 1.2 });
  s.crash(10.5, 0.22, { dur: 1.5 });
  s.crash(18.0, 0.3, { dur: 1.8 });

  // Final button at 22s.
  s.impact(22.0, 0.8);
  s.pad(22.0, [48, 55, 60, 64, 67, 72, 76], 1.8, 0.16, { wave: 'triangle', type2: 'sawtooth', cutoff: 2200, attack: 0.02, release: 0.6, verb: 0.5 });
  s.bass(22.0, 36, 1.6, 0.55, { cutoff: 680, sub: 0.9 });
  strumPiano(s, 22.0, [36, 48, 55, 60, 64, 67, 72], 1.6, 0.17, { verb: 0.4 });
  s.organ(22.0, [60, 64, 67, 72], 1.3, 0.12, { verb: 0.35 });
  s.bell(22.0, 84, 1.6, 0.11, { glass: 1, verb: 0.5 });
  s.bell(22.12, 88, 1.5, 0.085, { glass: 1, verb: 0.5 });
  s.bell(22.24, 91, 1.4, 0.07, { glass: 1, verb: 0.5 });
  s.crash(22.0, 0.3, { dur: 2.0 });
  for (let i = 0; i < 8; i++) s.jingle(22.0 + i * 0.13, 0.09 * (1 - i / 11), { pan: i % 2 ? 0.35 : -0.35 });
}

// ─────────────────────────────────────────────────────────────
// 4. JOY TO THE WORLD — funk gospel, 130 BPM, D major
// Words Isaac Watts, 1719 · tune "Antioch" arranged by Lowell Mason, 1836/1839 · public domain
// ─────────────────────────────────────────────────────────────
function funk(s) {
  const beat = 60 / 130;
  const bar = beat * 4;
  const st16 = bar / 16;
  const T = (b) => b * beat; // absolute beat -> seconds (52 beats = 24 s)
  const CH = {
    D: { root: 38, pad: [50, 57, 62, 66, 69], stab: [57, 62, 66, 69] },
    G: { root: 43, pad: [43, 50, 55, 59, 62], stab: [55, 59, 62, 67] },
    A: { root: 45, pad: [45, 52, 57, 61, 64], stab: [57, 61, 64, 69] },
  };
  const prog = [
    ['D', 'D'], ['D', 'D'], ['D', 'D'], ['D', 'D'], ['G', 'G'], ['D', 'D'], ['D', 'D'], ['G', 'D'],
    ['G', 'D'], ['D', 'D'], ['D', 'D'], ['G', 'A'], ['D', 'D'],
  ];

  // Accompaniment for bars 0–11 (bar 12 is the final hit).
  for (let b = 0; b < 12; b++) {
    const t = b * bar;
    const intro = b < 2;
    const drop = b >= 8;
    for (let h = 0; h < 2; h++) {
      const th = t + h * (bar / 2);
      const ch = CH[prog[b][h]];
      s.pad(th, ch.pad, bar * 0.48, drop ? 0.095 : 0.075, {
        cutoff: drop ? 1700 : 1250, attack: 0.08, release: 0.22, verb: 0.35,
      });

      // Heavy 808-style bass, two beats per half-bar.
      const pat = [[0, 0, 0.42], [0.5, 0, 0.36], [1.0, 12, 0.32], [1.5, 7, 0.32]];
      pat.forEach(([bo, off, durB], k) => {
        const tt = th + bo * beat;
        s.bass(tt, ch.root + off, durB * beat * 2, intro ? 0.52 : 0.6, {
          cutoff: 260, sub: 1.0, drive: 0.5, q: 1.4, verb: 0.02,
          slideFrom: !intro && k === 2 && h === 1 ? ch.root - 2 : null,
        });
      });

      if (!intro) {
        const stabSteps = drop ? [0, 0.75, 1.5] : [0, 1.5];
        stabSteps.forEach((bo, k) => {
          s.stab(th + bo * beat, ch.stab, 0.12, drop ? 0.14 : 0.11, {
            cutoff: 1700, verb: 0.24, pan: k % 2 ? 0.26 : -0.26,
          });
        });
      }
    }
  }

  // Drums for bars 0–11.
  for (let b = 0; b < 12; b++) {
    const t = b * bar;
    const intro = b < 2;
    const drop = b >= 8;
    const kicks = intro ? [0, 6, 10] : [0, 3, 6, 10, 12];
    kicks.forEach((st, i) => s.kick(t + st * st16, i === 0 ? 0.9 : 0.76, { f0: 135, f1: 40, dur: 0.4, click: 0.32 }));
    if (!intro) {
      [4, 12].forEach((st) => {
        s.snare(t + st * st16, 0.46, { verb: 0.2, tone: 170 });
        s.clap(t + st * st16, 0.3, { verb: 0.25 });
      });
    }
    for (let i = 0; i < 16; i++) {
      const g = i % 4 === 0 ? 0.17 : i % 2 === 0 ? 0.11 : 0.065;
      s.hat(t + i * st16, g, { pan: i % 2 ? 0.2 : -0.2, verb: 0.02 });
      if (drop && i % 4 === 2) s.hat(t + i * st16, 0.13, { open: true, pan: 0.25 });
    }
    if (intro || drop) {
      const rimSteps = intro ? [2, 5, 7, 10, 13] : [1, 2, 3, 5, 7, 8, 9, 11, 13, 14, 15];
      rimSteps.forEach((st, i) => {
        s.rim(t + st * st16, 0.15, { pan: i % 2 ? 0.35 : -0.35, verb: 0.08 });
        if (drop && i % 3 === 0) s.tom(t + st * st16, 0.2, { f0: 190, f1: 110, dur: 0.16, pan: -0.2 });
      });
    }
    const cowPattern = intro ? [[0, 0], [6, 0], [10, 3]] : [[0, 0], [2, 0], [3, 3], [6, 0], [8, 7], [10, 3], [11, 0], [14, 3]];
    cowPattern.forEach(([st, off], i) => {
      s.cowbell(t + st * st16, intro ? 0.1 : 0.15, { freq: mtof(74 + off), dur: 0.2, pan: i % 2 ? 0.3 : -0.3, verb: 0.1 });
    });
    if (drop) {
      [2, 5, 8, 11, 13].forEach((st, i) => s.vocalChop(t + st * st16, 69 + [0, 3, 7, 3, 0][i], 0.22, 0.16, {
        verb: 0.25, pan: i % 2 ? 0.3 : -0.3, slide: i % 2 ? -1 : 1,
      }));
    }
  }
  // Tease the "joy" vocal chop in the intro.
  [[0, 74], [3, 78], [6, 74]].forEach(([bo, m], i) => s.vocalChop(T(bo), m, 0.36, 0.16, { verb: 0.28, pan: i % 2 ? 0.28 : -0.28, slide: i % 2 ? -2 : 2 }));

  // Melody in D major (transposed up from the traditional C-major "Antioch" tune).
  const P1 = [[0, 74, 0.95], [1, 73, 0.95], [2, 71, 0.95], [3, 69, 0.95], [4, 67, 0.45], [4.5, 66, 0.45], [5, 64, 0.45], [5.5, 62, 2.3]];
  const P2 = [[0, 69, 0.45], [0.5, 71, 0.45], [1, 71, 0.45], [1.5, 73, 0.45], [2, 73, 0.95], [3, 74, 3.5]];
  const P3a = [[0, 74, 0.45], [0.5, 74, 0.45], [1, 73, 0.45], [1.5, 71, 0.45], [2, 69, 0.45], [2.5, 69, 0.45], [3, 67, 0.45], [3.5, 66, 0.45]];
  const P3 = [...P3a, ...P3a.map(([o, m, d], i) => [4 + o, m, i === P3a.length - 1 ? 0.95 : d])];
  const P4 = [[0, 66, 0.45], [0.5, 66, 0.45], [1, 66, 0.45], [1.5, 66, 0.45], [2, 66, 0.45], [2.5, 67, 0.45], [3, 69, 0.9]];
  const P5 = [[0, 67, 0.45], [0.5, 66, 0.45], [1, 64, 0.45], [1.5, 64, 0.45], [2, 64, 0.45], [2.5, 64, 0.45], [3, 66, 0.45], [3.5, 67, 0.45]];
  const P6 = [[0, 66, 0.45], [0.5, 64, 0.45], [1, 62, 0.45], [1.5, 74, 0.95], [2.5, 71, 0.45], [3, 69, 0.45], [3.5, 67, 0.45], [4, 66, 0.45], [4.5, 67, 0.45], [5, 66, 0.45], [5.5, 64, 0.45], [6, 62, 1.9]];
  // Convert beat units to seconds.
  const toSec = (phrase) => phrase.map(([bo, m, d]) => [bo * beat, m, d * beat]);

  const mkVoice = (saxGain, leadGain) => (t, m, dur, g) => {
    s.lead(t, m, Math.min(dur * 0.88, 1.4), g * leadGain, { type: 'sawtooth', cutoff: 2700, verb: 0.3, pan: -0.1, attack: 0.012, release: 0.08 });
    s.sax(t, m, Math.min(dur * 0.92, 1.5), g * saxGain, { verb: 0.32, pan: 0.12, vib: 0.8, bright: 0.95 });
    if (t >= 12) s.bell(t, m + 12, Math.min(dur + 0.22, 0.9), g * 0.32, { glass: 1, verb: 0.42, pan: -0.2 });
  };
  const verseVoice = mkVoice(0.55, 0.72);
  const chorusVoice = mkVoice(0.62, 0.8);

  playNotes(T(8), toSec(P1), verseVoice, 0.13);
  playNotes(T(16), toSec(P2), verseVoice, 0.13);
  playNotes(T(24), toSec(P3), chorusVoice, 0.14);
  playNotes(T(32), toSec(P4), chorusVoice, 0.14);
  playNotes(T(36), toSec(P5), chorusVoice, 0.14);
  playNotes(T(40), toSec(P6), chorusVoice, 0.145);
  // Octave-up sax harmony on the big "heaven and nature sing" section.
  const harmonyVoice = (t, m, dur, g) => s.sax(t, m + 12, Math.min(dur * 0.9, 1.2), g * 0.34, { verb: 0.36, pan: -0.26, bright: 1.1, vib: 0.7 });
  playNotes(T(24), toSec(P3), harmonyVoice, 0.14);
  playNotes(T(32), toSec(P4), harmonyVoice, 0.14);
  playNotes(T(40), toSec(P6), harmonyVoice, 0.145);

  // Risers, crashes, and accents.
  s.riser(T(4), T(4), 0.17, { f0: 300, f1: 6000 });
  s.riser(T(28), T(4), 0.2, { f0: 320, f1: 6800 });
  s.riser(T(44), T(4), 0.22, { f0: 340, f1: 7200 });
  s.crash(T(8), 0.26, { dur: 1.6 });
  s.crash(T(24), 0.2, { dur: 1.5 });
  s.crash(T(32), 0.3, { dur: 1.8 });
  s.crash(T(40), 0.26, { dur: 1.6 });

  // Final button: bar 12 (beats 48–52).
  const ft = T(48);
  s.impact(ft, 0.92);
  s.pad(ft, [38, 50, 57, 62, 66, 69, 74], 1.6, 0.19, { cutoff: 1900, attack: 0.02, release: 0.55, verb: 0.45 });
  s.bass(ft, 38, 1.5, 0.66, { cutoff: 280, sub: 1, drive: 0.55 });
  s.cowbell(ft, 0.18, { freq: mtof(74), dur: 0.5 });
  s.cowbell(ft + 0.23, 0.14, { freq: mtof(78), dur: 0.5 });
  s.vocalChop(ft + 0.02, 74, 0.4, 0.19, { slide: -2, verb: 0.3 });
  s.vocalChop(ft + 0.28, 78, 0.42, 0.17, { slide: -3, verb: 0.3 });
  s.sax(ft, 74, 1.0, 0.28, { verb: 0.4, bright: 1.1, fall: 4, vib: 1.1, pan: 0.1 });
  s.sax(ft + 0.03, 81, 0.95, 0.16, { verb: 0.4, bright: 1.1, fall: 3, vib: 1.0, pan: -0.2 });
  [74, 78, 81, 86].forEach((m, i) => s.bell(ft + i * 0.09, m, 1.3, 0.085 - i * 0.01, { verb: 0.5, glass: 1 }));
  s.crash(ft, 0.32, { dur: 2.0 });
}

// ─────────────────────────────────────────────────────────────
// 5. O HOLY NIGHT — dramatic piano, 80 BPM, C major
// Words Placide Cappeau, 1847 (English: John Sullivan Dwight, 1855) · music Adolphe Adam, 1847 · public domain
// ─────────────────────────────────────────────────────────────
function nocturne(s) {
  const beat = 0.75;
  const bar = 3;
  const CH = {
    C: { bass: 36, pad: [48, 55, 60, 64, 67], arp: [48, 55, 60, 64, 67, 72, 76] },
    Am: { bass: 33, pad: [45, 52, 57, 60, 64], arp: [45, 52, 57, 60, 64, 69, 72] },
    F: { bass: 29, pad: [41, 53, 57, 60, 65], arp: [41, 53, 57, 60, 65, 69, 72] },
    G: { bass: 31, pad: [43, 50, 55, 59, 62], arp: [43, 50, 55, 59, 62, 67, 71] },
  };
  const bars = [
    ['C', 'C'], ['C', 'C'], ['F', 'G'], ['C', 'C'], ['C', 'F'], ['G', 'C'], ['Am', 'G'], ['C', 'C'],
  ];
  const arpIdx = [1, 2, 3, 4, 5, 4, 3, 2, 1, 2, 3, 4, 5, 6, 5, 4];

  for (let b = 0; b < 8; b++) {
    const t = b * bar;
    const big = b >= 5;
    const climax = b >= 6;
    for (let h = 0; h < 2; h++) {
      const th = t + h * 1.5;
      const ch = CH[bars[b][h]];
      s.pad(th, ch.pad, 1.4, big ? (climax ? 0.14 : 0.11) : 0.065, {
        cutoff: climax ? 2000 : big ? 1600 : 1050, attack: 0.5, release: 0.6, verb: 0.55, detune: 10,
      });
      if (b >= 3) s.bass(th, ch.bass, 1.25, big ? 0.46 : 0.38, { cutoff: 230, sub: 1, wave: 'sine', drive: 0.2, verb: 0.05 });
    }

    // Left-hand piano anchors.
    const ch0 = CH[bars[b][0]];
    const ch1 = CH[bars[b][1]];
    s.piano(t, ch0.bass, 2.2, 0.3 + (big ? 0.03 : 0), { verb: 0.35, bright: 0.85 });
    s.piano(t + 1.5, ch1.bass + 12, 1.25, 0.21 + (big ? 0.02 : 0), { verb: 0.35, bright: 0.85 });

    // Piano arpeggio (16ths).
    for (let i = 0; i < 16; i++) {
      const tt = t + i * bar / 16;
      const ch = CH[bars[b][i < 8 ? 0 : 1]];
      const m = ch.arp[arpIdx[i] % ch.arp.length];
      const accent = i % 4 === 0;
      const g = (big ? 0.19 : 0.165) * (accent ? 1.22 : 0.82);
      s.piano(tt, m, 0.42, g, { verb: 0.42, pan: i % 2 ? 0.22 : -0.22, bright: 1.1 });
    }

    if (big) {
      const kicks = climax ? [0, 2.5, 3.25] : [0, 2.5];
      kicks.forEach((bo, i) => s.kick(t + bo * beat, i === 0 ? 0.82 : 0.62, { f0: 110, f1: 36, dur: 0.7, click: 0.15, verb: 0.12 }));
      s.snare(t + 2 * beat, climax ? 0.46 : 0.36, { verb: 0.35, tone: 150, dur: 0.24 });
      if (climax) s.clap(t + 2 * beat, 0.26, { verb: 0.35 });
      for (let i = 0; i < 8; i++) s.hat(t + i * beat * 0.5, i % 2 ? 0.06 : 0.1, { pan: 0.15, verb: 0.08 });
    }
    if (b === 2 || b === 4 || b === 6) s.tom(t, 0.46, { f0: 95, f1: 48, dur: 0.9, verb: 0.35 });
    if (b === 6) {
      for (let i = 0; i < 8; i++) s.tom(t + bar - 0.9 + i * 0.11, 0.1 + i * 0.032, { f0: 120, f1: 70, dur: 0.25, verb: 0.3 });
    }
  }

  // Melody phrases (seconds within each phrase).
  // "O holy night, the stars are brightly shining"
  const m1 = [[0, 64, 0.55], [0.75, 64, 0.32], [1.125, 64, 0.32], [1.5, 67, 1.55]];
  const m2 = [[0, 67, 0.5], [0.5, 69, 0.5], [1.0, 69, 0.34], [1.34, 65, 0.2], [1.54, 69, 0.2], [1.74, 72, 0.38], [2.12, 67, 0.9]];
  // "It is the night of our dear Saviour's birth"
  const m3 = [[0, 67, 0.32], [0.36, 64, 0.32], [0.72, 62, 0.32], [1.08, 60, 0.45], [1.56, 64, 0.22], [1.78, 65, 0.2], [1.98, 69, 0.2], [2.18, 65, 0.2], [2.38, 62, 0.22], [2.6, 60, 0.42]];
  // "Long lay the world in sin and error pining"
  const m4 = [[0, 64, 0.4], [0.5, 64, 0.22], [0.72, 64, 0.22], [0.96, 67, 0.42], [1.42, 67, 0.2], [1.62, 69, 0.2], [1.82, 69, 0.2], [2.02, 65, 0.2], [2.22, 69, 0.2], [2.42, 72, 0.2], [2.66, 67, 0.44]];
  // "Till He appeared and the soul felt its worth"
  const m5 = [[0, 67, 0.22], [0.24, 65, 0.22], [0.48, 64, 0.22], [0.72, 59, 0.22], [0.98, 67, 0.2], [1.18, 69, 0.2], [1.38, 71, 0.2], [1.58, 72, 0.22], [1.82, 71, 0.34], [2.2, 64, 0.34], [2.58, 64, 0.3], [2.86, 67, 0.3]];
  // Chorus: "Fall on your knees, O hear the angel voices"
  const m6 = [[0, 72, 0.34], [0.36, 71, 0.34], [0.72, 69, 0.34], [1.08, 71, 0.6], [1.7, 71, 0.22], [1.94, 74, 0.22], [2.18, 69, 0.3], [2.5, 69, 0.2], [2.7, 72, 0.3]];
  // "O night divine"
  const m7 = [[0, 72, 0.2], [0.22, 76, 0.2], [0.44, 74, 0.2], [0.66, 67, 0.2], [0.88, 72, 0.2], [1.12, 71, 0.55]];

  const softVoice = (t, m, dur, g) => {
    s.piano(t, m, dur + 0.25, g, { verb: 0.45, pan: 0.06, bright: 1.25 });
    s.bell(t, m + 12, Math.min(dur + 0.4, 1.2), g * 0.26, { verb: 0.5, pan: -0.2 });
    s.lead(t, m, Math.min(dur * 0.9, 1.4), g * 0.34, { type: 'triangle', cutoff: 2700, verb: 0.5, pan: 0.15, attack: 0.045, release: 0.25 });
  };
  const bigVoice = (t, m, dur, g) => {
    softVoice(t, m, dur, g);
    s.lead(t, m, Math.min(dur * 0.92, 1.4), g * 0.4, { type: 'sawtooth', cutoff: 2300, verb: 0.5, pan: -0.12, attack: 0.04, release: 0.25 });
    s.piano(t, m - 12, dur + 0.3, g * 0.62, { verb: 0.45, pan: 0.15, bright: 1.15 });
  };

  playNotes(3.0, m1, softVoice, 0.21);
  playNotes(6.0, m2, softVoice, 0.21);
  playNotes(9.0, m3, softVoice, 0.22);
  playNotes(12.0, m4, softVoice, 0.22);
  playNotes(15.0, m5, softVoice, 0.23);
  playNotes(18.0, m6, bigVoice, 0.25);
  playNotes(21.0, m7, bigVoice, 0.26);

  s.riser(10.4, 1.4, 0.15, { f0: 220, f1: 3600 });
  s.riser(16.4, 1.5, 0.2, { f0: 240, f1: 5200 });
  s.riser(20.2, 1.1, 0.16, { f0: 260, f1: 5200 });
  s.crash(18.0, 0.26, { dur: 2.2, verb: 0.35 });

  // Final chord at 22.5s.
  const ft = 22.5;
  s.impact(ft, 0.95);
  [36, 48, 55, 60, 64, 67, 72, 76, 84].forEach((m, i) => s.piano(ft + i * 0.018, m, 1.4, i === 0 ? 0.33 : 0.19, { verb: 0.48, bright: i === 0 ? 0.8 : 1.15 }));
  s.pad(ft, [48, 55, 60, 64, 67, 72, 76], 1.3, 0.2, { cutoff: 2000, attack: 0.03, release: 0.5, verb: 0.55 });
  s.bass(ft, 36, 1.25, 0.55, { cutoff: 240, sub: 1, drive: 0.25 });
  s.bell(ft + 0.05, 84, 1.35, 0.1, { verb: 0.55, glass: 1 });
  s.bell(ft + 0.17, 88, 1.25, 0.075, { verb: 0.55, glass: 1 });
  s.bell(ft + 0.29, 91, 1.15, 0.06, { verb: 0.55, glass: 1 });
  s.crash(ft, 0.3, { dur: 2.0 });
}

// ─────────────────────────────────────────────────────────────
// 6. ANGELS WE HAVE HEARD ON HIGH — sax house, 120 BPM, F major
// Traditional French carol "Les Anges dans nos campagnes" (18th c.) · English James Chadwick, 1860 · public domain
// ─────────────────────────────────────────────────────────────
function saxSong(s) {
  const beat = 0.5;
  const bar = 2;
  const CH = {
    F: { root: 41, pad: [53, 57, 60, 65], comp: [57, 60, 65, 69] },
    Bb: { root: 46, pad: [46, 53, 58, 62, 65], comp: [58, 62, 65, 70] },
    C: { root: 36, pad: [48, 55, 60, 64, 67], comp: [55, 60, 64, 67] },
  };
  const prog = [
    ['F', 'F'], ['F', 'F'], ['F', 'C'], ['F', 'F'], ['F', 'C'],
    ['F', 'F'], ['Bb', 'C'], ['F', 'F'],
    ['F', 'F'], ['Bb', 'C'], ['F', 'C'], ['F', 'F'],
  ];
  const at = (b, h) => CH[prog[b][h]];

  // Groove for bars 0–10 (bar 11 is the final hit).
  for (let b = 0; b < 11; b++) {
    const t = b * bar;
    const intro = b === 0;
    const chorus = b >= 5;

    for (let h = 0; h < 2; h++) {
      const th = t + h * 1.0;
      const ch = at(b, h);
      s.pad(th, ch.pad, 0.95, chorus ? 0.1 : 0.07, {
        cutoff: chorus ? 2200 : 1500, attack: 0.08, release: 0.25, verb: 0.45, type2: 'triangle',
      });
      const stabs = chorus ? [0, 0.75] : [0, 0.75];
      stabs.forEach((bo, i) => {
        if (intro && i === 0 && h === 0) return;
        s.stab(th + bo, ch.comp, 0.13, chorus ? 0.145 : 0.105, {
          cutoff: 2300, verb: 0.28, pan: i % 2 ? 0.25 : -0.25, type2: 'triangle',
        });
      });
    }

    for (let q = 0; q < 4; q++) {
      s.kick(t + q * beat, chorus ? 0.88 : 0.82, { f0: 150, f1: 47, dur: 0.36 });
      if (q % 2 === 1 && b >= 1) {
        s.clap(t + q * beat, chorus ? 0.5 : 0.4, { verb: 0.25 });
        if (b >= 2) s.snare(t + q * beat, 0.19, { verb: 0.2 });
      }
      s.hat(t + q * beat + beat * 0.5, chorus ? 0.24 : 0.19, { open: true, verb: 0.06 });
      if (b >= 2) {
        s.hat(t + q * beat + beat * 0.25, 0.09, { pan: -0.2 });
        s.hat(t + q * beat + beat * 0.75, 0.11, { pan: 0.2 });
      }
    }
    if (b >= 2) for (let i = 0; i < 16; i++) s.shaker(t + i * bar / 16, i % 4 === 2 ? 0.12 : 0.065, { pan: i % 2 ? 0.3 : -0.3 });
    if (chorus) [0, 1.5, 2.5, 3.5].forEach((bo, i) => s.clap(t + bo * beat, 0.24, { verb: 0.24, pan: i % 2 ? 0.25 : -0.25 }));

    // Offbeat sax-house bass, following the half-bar chords.
    for (let q = 0; q < 4; q++) {
      const tt = t + (q + 0.5) * beat;
      const ch = at(b, tt - t >= 1.0 ? 1 : 0);
      s.bass(tt, ch.root + (q === 3 ? 12 : 0), 0.22, 0.5, { cutoff: 700, sub: 0.8 });
    }
    if (chorus) {
      const ch = at(b, 0);
      s.bass(t, ch.root, 0.2, 0.34, { cutoff: 600, wave: 'triangle', sub: 0.9 });
    }
  }

  // Intro sax pickup and "glo-ria" vocal chops.
  s.sax(0.9, 65, 0.2, 0.18, { verb: 0.35, bright: 0.9, vib: 0.5 });
  s.sax(1.2, 69, 0.2, 0.2, { verb: 0.35, bright: 0.95, vib: 0.5 });
  s.sax(1.5, 72, 0.32, 0.23, { verb: 0.35, bright: 1, vib: 0.6 });
  [10.0, 16.0].forEach((tt) => {
    s.vocalChop(tt, 72, 0.2, 0.19, { verb: 0.3, pan: 0.2, slide: -2 });
    s.vocalChop(tt + 0.25, 74, 0.22, 0.19, { verb: 0.3, pan: -0.2, slide: -2 });
    s.vocalChop(tt + 0.5, 72, 0.3, 0.17, { verb: 0.3, pan: 0.15, slide: -3 });
  });

  // Melody in F major.
  // "Angels we have heard on high" / "And the mountains in reply"
  const v1 = [[0, 69, 0.22], [0.25, 69, 0.22], [0.5, 69, 0.22], [0.75, 72, 0.22], [1.0, 72, 0.22], [1.25, 70, 0.22], [1.5, 69, 0.5]];
  // "Sweetly singing o'er the plains" / "Echo back their joyous strains"
  const v2 = [[0, 69, 0.22], [0.25, 67, 0.22], [0.5, 69, 0.22], [0.75, 72, 0.22], [1.0, 69, 0.22], [1.25, 67, 0.22], [1.5, 65, 0.5]];
  // "Gloria" run (16 notes across two seconds, then resolution).
  const run1 = [
    [0, 72, 0.125], [0.125, 74, 0.125], [0.25, 72, 0.125], [0.375, 70, 0.125],
    [0.5, 69, 0.125], [0.625, 70, 0.125], [0.75, 72, 0.125], [0.875, 70, 0.125],
    [1.0, 69, 0.125], [1.125, 67, 0.125], [1.25, 69, 0.125], [1.375, 70, 0.125],
    [1.5, 69, 0.125], [1.625, 67, 0.125], [1.75, 65, 0.125], [1.875, 67, 0.125],
  ];
  // "in excelsis Deo"
  const resolve = [[0, 65, 0.22], [0.25, 67, 0.22], [0.5, 69, 0.22], [0.75, 70, 0.22], [1.0, 69, 0.22], [1.25, 67, 0.5], [1.75, 65, 0.25]];

  const verseVoice = (t, m, dur, g) => {
    s.sax(t, m, dur, g, { verb: 0.36, pan: 0.06, scoop: 0, bright: 0.95, vib: 0.75 });
    s.lead(t, m, Math.min(dur * 0.82, 0.3), g * 0.22, { type: 'triangle', cutoff: 2800, verb: 0.3, pan: 0.2 });
  };
  const bigSax = (t, m, dur, g) => {
    s.sax(t, m, dur, g, { verb: 0.36, pan: 0.05, scoop: 0.4, bright: 1.05, vib: 0.9 });
  };
  const harmonySax = (t, m, dur, g) => {
    s.sax(t, m - 12, dur, g * 0.52, { verb: 0.36, pan: -0.24, bright: 0.85, vib: 0.6 });
    s.bell(t, m + 12, Math.min(dur + 0.2, 0.5), g * 0.28, { glass: 1, verb: 0.42, pan: 0.26 });
  };

  // Verses: bars 1–4.
  playNotes(2.0, v1, verseVoice, 0.24);
  playNotes(4.0, v2, verseVoice, 0.24);
  playNotes(6.0, v1, verseVoice, 0.25);
  playNotes(8.0, v2, verseVoice, 0.25);

  // Refrain 1: bars 5–7.
  playNotes(10.0, run1, verseVoice, 0.25);
  playNotes(12.0, run1, verseVoice, 0.26);
  playNotes(14.0, resolve, verseVoice, 0.26);

  // Refrain 2 (bigger): bars 8–10.
  for (const [start, notes] of [[16.0, run1], [18.0, run1], [20.0, resolve]]) {
    playNotes(start, notes, bigSax, 0.31);
    playNotes(start, notes, harmonySax, 0.31);
  }
  // Extra octave sparkle on the final resolution.
  playNotes(20.0, resolve, (t, m, dur, g) => s.sax(t, m + 12, dur, g * 0.32, { verb: 0.4, pan: 0.22, bright: 1.15, vib: 0.8 }), 0.3);

  s.riser(8.8, 1.2, 0.15, { f0: 400, f1: 6000 });
  s.riser(14.5, 1.5, 0.22, { f0: 360, f1: 7200 });
  s.riser(20.6, 1.4, 0.22, { f0: 380, f1: 7400 });
  s.crash(2.0, 0.16, { dur: 1.3 });
  s.crash(10.0, 0.24, { dur: 1.6 });
  s.crash(16.0, 0.34, { dur: 2.0 });

  // Button: big F major "Gloria" hit at 22s.
  const ft = 22.0;
  s.impact(ft, 0.9);
  s.pad(ft, [53, 57, 60, 65, 69, 72, 77], 1.8, 0.18, { cutoff: 2400, attack: 0.02, release: 0.6, verb: 0.5 });
  s.bass(ft, 41, 1.5, 0.56, { cutoff: 700, sub: 0.9 });
  strumPiano(s, ft, [41, 53, 57, 60, 65, 69, 72, 77], 1.4, 0.15, { verb: 0.4 });
  s.sax(ft, 77, 1.05, 0.34, { verb: 0.45, bright: 1.2, fall: 5, vib: 1.2, pan: 0.05 });
  s.sax(ft + 0.04, 81, 1.0, 0.24, { verb: 0.45, bright: 1.2, fall: 4, vib: 1.1, pan: -0.2 });
  s.sax(ft + 0.08, 84, 0.95, 0.18, { verb: 0.45, bright: 1.2, fall: 3, vib: 1.1, pan: 0.22 });
  [77, 81, 84, 89].forEach((m, i) => s.bell(ft + i * 0.1, m, 1.3, 0.085 - i * 0.01, { verb: 0.5, glass: 1 }));
  s.vocalChop(ft + 0.02, 72, 0.25, 0.19, { slide: -2, verb: 0.3 });
  s.vocalChop(ft + 0.3, 77, 0.3, 0.18, { slide: -3, verb: 0.3 });
  s.crash(ft, 0.34, { dur: 2.0 });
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
