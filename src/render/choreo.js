// Multi-scene show routes, camera moves, and layered dance choreography.
import { clamp, lerp, smooth, TAU } from './draw.js';

export const ACT_BOUNDARIES = [1 / 3, 2 / 3];
const TRANS_HALF = 0.016;

// Every carol is a three-stop field trip. Each stop uses one of the six hand-built
// sets, with optional signage overrides so the background fits the song.
export const SHOW_ROUTES = {
  disco: [
    { set: 'disco', label: 'The Club', sub: 'Mirrorball warm-up' },
    { set: 'holiday', label: 'Cozy Living Room', sub: 'Wrong house? Deck it anyway!' },
    { set: 'sax', label: 'Sunset Rooftop', sub: 'Rooftop encore', billboardTop: 'DECK THE HALLS', billboardSub: 'FA LA LA LA LA' },
  ],
  lastSlice: [
    { set: 'holiday', label: 'Home Base', sub: 'One-horse pit stop' },
    { set: 'funk', label: 'Neon Sleigh Route', sub: 'Dashing through downtown', graffiti: 'JINGLE' },
    { set: 'sax', label: 'Rooftop Sleigh Ride', sub: 'Comet, Cupid, and a horn section', billboardTop: 'JINGLE BELLS', billboardSub: 'ONE-HORSE OPEN SLEIGH' },
  ],
  breakroom: [
    { set: 'office', label: 'Office Party', sub: 'Cake on the copier' },
    { set: 'holiday', label: 'Figgy Pudding Stop', sub: 'Door-to-door caroling' },
    { set: 'disco', label: 'Afterparty Club', sub: 'Lanyards on the dance floor' },
  ],
  funk: [
    { set: 'funk', label: 'Neon Street', sub: 'Block-party kickoff' },
    { set: 'holiday', label: 'Living-Room Sing-Along', sub: 'Everybody brought a mug' },
    { set: 'sax', label: 'Rooftop Hallelujah', sub: 'Heaven and nature sing', billboardTop: 'JOY TO THE WORLD', billboardSub: 'AND HEAVEN AND NATURE SING' },
  ],
  nocturne: [
    { set: 'nocturne', label: 'Midnight Kitchen', sub: 'The forks were already out' },
    { set: 'holiday', label: 'Candlelit Living Room', sub: 'A dramatic change of room' },
    { set: 'sax', label: 'Starlit Rooftop', sub: 'O night divine!', billboardTop: 'O HOLY NIGHT', billboardSub: 'O NIGHT DIVINE' },
  ],
  sax: [
    { set: 'sax', label: 'Rooftop Rehearsal', sub: 'Testing the rooftop acoustics', billboardTop: 'GLORIA', billboardSub: 'IN EXCELSIS DEO' },
    { set: 'disco', label: 'Angels After Dark', sub: 'The horn section hits the club' },
    { set: 'funk', label: 'Gloria Block Party', sub: 'Street-wide sax solo', graffiti: 'GLORIA' },
  ],
};

export const TRAVEL_VEHICLES = {
  disco: '🚕',
  lastSlice: '🛷',
  breakroom: '🚌',
  funk: '🚐',
  nocturne: '🚀',
  sax: '🛵',
};

export const COMIC_BURSTS = {
  disco: [
    { start: 0.435, end: 0.52, text: 'FA LA LA!', x: 0.2, y: 0.4, rot: -0.13 },
    { start: 0.85, end: 0.93, text: 'ENCORE!', x: 0.8, y: 0.37, rot: 0.1 },
  ],
  lastSlice: [
    { start: 0.43, end: 0.515, text: 'JINGLE!', x: 0.2, y: 0.4, rot: -0.12 },
    { start: 0.85, end: 0.93, text: 'ALL THE WAY!', x: 0.77, y: 0.36, rot: 0.1 },
  ],
  breakroom: [
    { start: 0.435, end: 0.52, text: 'MERRY!', x: 0.2, y: 0.39, rot: -0.12 },
    { start: 0.85, end: 0.93, text: 'CHEERS!', x: 0.8, y: 0.37, rot: 0.11 },
  ],
  funk: [
    { start: 0.43, end: 0.515, text: 'JOY!', x: 0.2, y: 0.4, rot: -0.12 },
    { start: 0.85, end: 0.93, text: 'HALLELUJAH!', x: 0.76, y: 0.37, rot: 0.1 },
  ],
  nocturne: [
    { start: 0.43, end: 0.515, text: 'OOH!', x: 0.2, y: 0.39, rot: -0.12 },
    { start: 0.85, end: 0.93, text: 'DIVINE!', x: 0.8, y: 0.37, rot: 0.1 },
  ],
  sax: [
    { start: 0.43, end: 0.515, text: 'GLORIA!', x: 0.2, y: 0.4, rot: -0.12 },
    { start: 0.85, end: 0.93, text: 'BRAVO!', x: 0.8, y: 0.37, rot: 0.1 },
  ],
};

export const FLOAT_EMOJI = {
  disco: ['🪩', '🎶', '✨', '💖'],
  lastSlice: ['❄️', '🔔', '🛷', '🎁'],
  breakroom: ['🎉', '🎂', '☕', '📄'],
  funk: ['🎶', '✨', '🕺', '📻'],
  nocturne: ['🕯️', '🍴', '✨', '🌙'],
  sax: ['🎷', '🎶', '✨', '🎺'],
};

export function sceneFor(templateId, act) {
  const route = SHOW_ROUTES[templateId] || SHOW_ROUTES.disco;
  return route[clamp(act, 0, route.length - 1)];
}

export function actProgress(act, u) {
  const start = act === 0 ? 0 : ACT_BOUNDARIES[act - 1];
  const end = act === 2 ? 1 : ACT_BOUNDARIES[act];
  return clamp((u - start) / (end - start));
}

export function getShowState(u) {
  for (let k = 0; k < ACT_BOUNDARIES.length; k++) {
    const b = ACT_BOUNDARIES[k];
    if (u > b - TRANS_HALF && u < b + TRANS_HALF) {
      const p = smooth(0, 1, (u - (b - TRANS_HALF)) / (2 * TRANS_HALF));
      return { transitioning: true, fromAct: k, toAct: k + 1, p };
    }
  }
  const act = u < ACT_BOUNDARIES[0] ? 0 : u < ACT_BOUNDARIES[1] ? 1 : 2;
  return { transitioning: false, act, actU: actProgress(act, u) };
}

export function getCamera(act, actU, VW, VH, W, H, beat) {
  const sx = Math.max(0, VW - W);
  const sy = Math.max(0, VH - H);
  const p = smooth(0, 1, actU);
  let x;
  let y;
  if (act === 0) {
    x = p;
    y = 0.25 + 0.35 * Math.sin(p * Math.PI);
  } else if (act === 1) {
    x = 1 - p;
    y = 0.55 - 0.3 * Math.sin(p * Math.PI);
  } else {
    x = 0.5 + 0.36 * Math.sin(actU * TAU - Math.PI / 2);
    y = 0.45 + 0.12 * Math.sin(actU * TAU);
  }
  return {
    x: clamp(x) * sx,
    y: clamp(clamp(y) * sy + Math.sin(beat * Math.PI * 2) * 1.5, 0, sy),
  };
}

// Character placement for a cast of 1–5, adapted to wide, square and tall frames.
export function computePositions(W, H, mode, count) {
  const n = Math.max(1, Math.min(5, count));
  if (mode === 'tall') {
    const tall = {
      1: [[0.5, 0.835, 1.5]],
      2: [[0.3, 0.56, 1.12], [0.7, 0.86, 1.24]],
      3: [[0.29, 0.545, 1.08], [0.71, 0.545, 1.08], [0.5, 0.86, 1.24]],
      4: [[0.29, 0.52, 1.02], [0.71, 0.52, 1.02], [0.29, 0.855, 1.12], [0.71, 0.855, 1.12]],
      5: [[0.27, 0.485, 0.9], [0.73, 0.485, 0.9], [0.5, 0.69, 1.02], [0.26, 0.86, 1.06], [0.74, 0.86, 1.06]],
    };
    return tall[n].map(([x, y, s]) => ({ x: x * W, footY: y * H, scale: s }));
  }
  const table = {
    1: [[0.5, 0.855, 1.12]],
    2: [[0.36, 0.855, 1.02], [0.64, 0.855, 1.02]],
    3: [[0.23, 0.855, 0.93], [0.5, 0.866, 0.99], [0.77, 0.855, 0.93]],
    4: [[0.14, 0.855, 0.87], [0.385, 0.864, 0.93], [0.615, 0.864, 0.93], [0.86, 0.855, 0.87]],
    5: [[0.085, 0.855, 0.77], [0.29, 0.861, 0.83], [0.5, 0.868, 0.9], [0.71, 0.861, 0.83], [0.915, 0.855, 0.77]],
  };
  const k = mode === 'square' ? 1.14 : 1;
  return table[n].map(([x, y, s]) => ({ x: x * W, footY: y * H, scale: s * k }));
}

const fract = (x) => x - Math.floor(x);
const easeInOut = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
};
const mixPose = (a, b, t) => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  scale: lerp(a.scale, b.scale, t),
});

function kickFormation(W, H, mode, n, i, b) {
  if (mode === 'tall') {
    if (n === 5) {
      // Five dancers: a front row of three with two tucked behind.
      const front = i % 2 === 0;
      const col = front ? i / 2 : (i - 1) / 2;
      const x = W * (front ? 0.24 + col * 0.26 : 0.37 + col * 0.26);
      const y = H * (front ? 0.86 : 0.79);
      return { x, y, scale: b.scale * (front ? 0.98 : 1.0) };
    }
    const cols = n <= 3 ? n : Math.ceil(n / 2);
    const row = n <= 3 ? 0 : i % 2;
    const col = n <= 3 ? i : Math.floor(i / 2);
    const x = W * (0.5 + (cols === 1 ? 0 : (col - (cols - 1) / 2) * (0.46 / (cols - 1))));
    const y = H * (row === 0 ? 0.85 : 0.79);
    return { x, y, scale: b.scale * (row === 0 ? 1.03 : 0.96) };
  }
  const halfSpan = mode === 'square' ? 0.3 : 0.34;
  const x = W * (0.5 + (n === 1 ? 0 : ((i - (n - 1) / 2) / (n - 1)) * 2 * halfSpan));
  return { x, y: H * 0.862, scale: b.scale * 1.02 };
}

// Returns per-character stage positions and motion for one panel/act.
// Coordinates are in the virtual (pannable) stage space: screen-space formation
// plus the camera offset, so the cast stays framed while the sets pan behind them.
export function computeCastShow({ templateId, count, W, H, mode, camX = 0, camY = 0, act, actU, beat }) {
  const base = computePositions(W, H, mode, count);
  const n = base.length;
  const tall = mode === 'tall';
  // Narrower conga lines for small casts keep every dancer inside the frame.
  const travelSpan = tall
    ? (n >= 5 ? 0.21 : 0.19)
    : n <= 2 ? (mode === 'square' ? 0.24 : 0.27)
      : n === 3 ? (mode === 'square' ? 0.28 : 0.31)
        : n === 4 ? (mode === 'square' ? 0.3 : 0.35)
          : (mode === 'square' ? 0.26 : 0.29);
  const phaseBase = templateId === 'disco' ? 0.15 : templateId === 'lastSlice' ? 0.3 : templateId === 'breakroom' ? 0.05 : templateId === 'funk' ? 0.4 : templateId === 'nocturne' ? 0.2 : 0.1;

  return base.map((b, i) => {
    const p = { x: b.x, y: b.footY, scale: b.scale };
    const m = { jump: 0, dx: 0, tilt: 0, spin: 0, squash: 0, kickL: 0, kickR: 0, energy: 0, pose: 'groove' };
    const ph = i * 0.85 + phaseBase;

    if (act === 0) {
      // Grand entrance from the wings, then a groovy spin wave.
      const inT = smooth(0, 1, clamp((actU - i * 0.018 + 0.012) / 0.105));
      const side = i % 2 ? 1 : -1;
      p.x += side * W * 0.55 * (1 - inT);
      p.scale = b.scale * (0.92 + 0.08 * inT);
      m.jump += H * 0.055 * Math.sin(Math.PI * inT);
      m.spin += (1 - inT) * 0.9 * side;
      const sway = Math.sin(beat * Math.PI * 0.5 + ph);
      const bounce = Math.abs(Math.sin(beat * Math.PI + i * 0.55));
      m.dx += sway * W * 0.024;
      m.tilt += sway * 0.05;
      m.jump += bounce * H * 0.016;
      m.energy = 0.25 + 0.4 * inT;
      const sp = fract(beat / 4 + i * 0.155 + 0.08);
      if (sp < 0.17) {
        const k = sp / 0.17;
        m.spin += TAU * easeInOut(k);
        m.jump += Math.sin(Math.PI * k) * H * 0.042;
        m.energy = 0.8;
      }
    } else if (act === 1) {
      // Follow-the-leader conga snake that travels across the stage.
      const travel = Math.sin(actU * TAU - 0.55) * W * 0.048;
      const snake = actU * TAU * 2 + i * 0.8 + phaseBase;
      if (tall) {
        // Tall frames keep their two-row layout and wiggle it like a snake.
        p.x = b.x + travel * 1.1 + Math.sin(snake) * W * 0.04;
        p.y = b.footY + Math.cos(snake) * H * 0.02;
      } else {
        const lineX = W / 2 + (n === 1 ? 0 : ((i - (n - 1) / 2) / (n - 1)) * W * 2 * travelSpan);
        p.x = lineX + travel + Math.sin(snake) * W * 0.022;
        p.y = b.footY + Math.cos(snake) * H * 0.03;
      }
      p.scale = b.scale * (1 + (Math.cos(snake) > 0 ? 0.025 : -0.02));
      const march = Math.abs(Math.sin(beat * Math.PI + i * 0.6));
      m.jump += march * H * 0.03 + Math.sin(Math.PI * clamp(actU / 0.085)) * H * 0.035;
      m.tilt += Math.sin(beat * Math.PI * 0.5 + i * 0.6) * 0.09;
      m.dx += Math.sin(beat * Math.PI * 0.5 + i * 0.4) * W * 0.008;
      m.energy = 0.65;
      m.pose = 'travel';
      const sp = fract(beat / 4 + i * 0.17 + 0.38 + phaseBase);
      if (sp < 0.16) {
        const k = sp / 0.16;
        m.spin += TAU * easeInOut(k);
        m.jump += Math.sin(Math.PI * k) * H * 0.052;
        m.energy = 1;
      }
    } else {
      // Finale: orbit dance circle -> unison kickline -> big spin jump and pose.
      const ang = actU * TAU * 2.2 + (i / n) * TAU + 0.5;
      const orbit = {
        x: W / 2 + Math.cos(ang) * W * (tall ? 0.22 : 0.3),
        y: H * 0.84 + Math.sin(ang) * H * 0.045,
        scale: b.scale * (0.95 + 0.07 * (Math.sin(ang) + 1) / 2),
      };
      const kick = kickFormation(W, H, mode, n, i, b);
      const fin = {
        x: W / 2 + (kick.x - W / 2) * 0.86,
        y: lerp(kick.y, H * 0.858, 0.55),
        scale: b.scale * 1.045,
      };
      const toKick = smooth(0.26, 0.35, actU);
      const toFin = smooth(0.55, 0.63, actU);
      const cur = mixPose(mixPose(orbit, kick, toKick), fin, toFin);
      p.x = cur.x;
      p.y = cur.y;
      p.scale = cur.scale;

      const wOrbit = 1 - toKick;
      if (wOrbit > 0.01) {
        m.jump += Math.abs(Math.sin(beat * Math.PI + i * 0.65)) * H * 0.022 * wOrbit;
        m.tilt += Math.sin(beat * Math.PI * 0.5 + i * 0.7) * 0.06 * wOrbit;
        const sp = fract(beat / 4 + i * 0.2 + 0.2);
        if (sp < 0.15) {
          const k = sp / 0.15;
          m.spin += TAU * easeInOut(k) * wOrbit;
          m.jump += Math.sin(Math.PI * k) * H * 0.036 * wOrbit;
        }
      }

      const wKick = toKick * (1 - toFin);
      if (wKick > 0.01) {
        const sideKick = Math.sin(beat * Math.PI * 0.5);
        p.x += sideKick * W * 0.02 * wKick;
        m.jump += Math.abs(Math.sin(beat * Math.PI)) * H * 0.022 * wKick;
        m.tilt += sideKick * 0.1 * wKick;
        const kickAmt = Math.pow(Math.abs(sideKick), 0.7) * wKick;
        if (sideKick >= 0) m.kickR = Math.max(m.kickR, kickAmt);
        else m.kickL = Math.max(m.kickL, kickAmt);
      }

      if (actU > 0.56) {
        const crouch = Math.sin(Math.PI * clamp((actU - 0.56) / 0.075));
        m.squash -= crouch * 0.075;
        const leapP = clamp((actU - 0.615) / 0.115);
        if (leapP > 0 && leapP < 1) {
          const arc = Math.sin(Math.PI * leapP);
          m.jump += arc * H * 0.115;
          m.spin += TAU * easeInOut(leapP) * (i % 2 ? 1 : -1);
          m.squash += arc * 0.06;
          m.energy = 1;
          m.pose = 'finale';
        }
        if (actU >= 0.73) {
          const land = clamp((actU - 0.73) / 0.05);
          m.squash -= (1 - land) * 0.08;
          m.pose = 'finale';
          const b2 = Math.abs(Math.sin(beat * Math.PI + i * 0.4));
          m.jump += b2 * H * 0.022;
          m.tilt += Math.sin(beat * Math.PI * 0.5) * 0.05;
          m.energy = 1;
        }
      }
      m.energy = Math.max(m.energy, 0.35 + 0.5 * actU + (toFin > 0 ? 0.2 : 0));
      if (toFin < 0.5) m.pose = toKick > 0.5 ? 'kickline' : 'groove';
    }

    return { i, x: p.x + camX, y: p.y + camY, footY: p.y + camY, scale: p.scale, motion: m };
  });
}
