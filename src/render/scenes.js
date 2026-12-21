// Six hand-built animated scenes, drawn entirely with Canvas 2D.
import {
  TAU, INK, CREAM, FONT_DISPLAY, FONT_BODY, clamp, rr, fillStroke, circle, ellipse,
  pathPoly, star, sparkle, seeded, label, fitFontSize, capsule,
} from './draw.js';

const R = (hex, a = 1) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

function fillBg(ctx, W, H, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  stops.forEach(([p, col]) => g.addColorStop(p, col));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  return g;
}

function glow(ctx, x, y, r, rgb, alpha = 1) {
  if (r <= 0 || alpha <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${alpha})`);
  g.addColorStop(0.45, `rgba(${rgb},${alpha * 0.45})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

const STARS = Array.from({ length: 90 }, (_, i) => {
  const r = seeded(1000 + i * 17);
  return { x: r(), y: r(), s: 0.6 + r() * 1.8, p: r() * TAU, sp: 0.7 + r() * 2.2 };
});

const BOKEH = Array.from({ length: 22 }, (_, i) => {
  const r = seeded(2000 + i * 31);
  return { x: r(), y: 0.08 + r() * 0.56, rad: 8 + r() * 36, col: i % 3, p: r() * TAU, sp: 0.2 + r() * 0.5, a: 0.1 + r() * 0.18 };
});

const SNOW = Array.from({ length: 64 }, (_, i) => {
  const r = seeded(3000 + i * 13);
  return { x: r(), y: r(), rad: 2 + r() * 5, sp: 0.04 + r() * 0.09, drift: r() * TAU, a: 0.45 + r() * 0.5 };
});

const CONFETTI = Array.from({ length: 70 }, (_, i) => {
  const r = seeded(4000 + i * 29);
  return {
    x: r(), off: r(), sp: 0.07 + r() * 0.13, w: 7 + r() * 11, h: 5 + r() * 9,
    rot: r() * TAU, vr: (r() - 0.5) * 7, sway: 10 + r() * 34, c: Math.floor(r() * 6), tri: r() > 0.6,
  };
});

const DUST = Array.from({ length: 34 }, (_, i) => {
  const r = seeded(5000 + i * 23);
  return { x: r(), y: r(), rad: 1.5 + r() * 3.5, p: r() * TAU, sp: 0.2 + r() * 0.6 };
});

const CONFETTI_COLORS = ['#FF4FA3', '#FFD84D', '#38D6FF', '#D7FF3F', '#B69CFF', '#FF8A3D'];
const LIGHT_COLORS = ['#FF4F5E', '#FFD84D', '#2ED3C6', '#FF7AB8', '#FFF6E9'];

// ───────────────────────── generic decorations ─────────────────────────

function drawStringLights(ctx, W, y, tSec, count = 14, drop = 44) {
  const pts = [];
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    pts.push([-W * 0.03 + t * W * 1.06, y + Math.sin(t * Math.PI) * drop]);
  }
  ctx.save();
  ctx.beginPath();
  pts.forEach(([x, yy], i) => (i === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy)));
  ctx.strokeStyle = 'rgba(20,10,30,0.85)';
  ctx.lineWidth = Math.max(3, W * 0.003);
  ctx.stroke();
  pts.forEach(([x, yy], i) => {
    const col = LIGHT_COLORS[(i + 1) % LIGHT_COLORS.length];
    const on = 0.45 + 0.55 * Math.abs(Math.sin(tSec * 2.1 + i * 1.05));
    const r = Math.max(8, W * 0.009);
    glow(ctx, x, yy + r * 1.6, r * 4.2, '255,220,140', 0.35 * on);
    rr(ctx, x - r * 0.55, yy - r * 0.1, r * 1.1, r * 0.95, r * 0.3);
    fillStroke(ctx, '#2A1B2E', INK, 3);
    circle(ctx, x, yy + r * 1.45, r, col, INK, 3.5);
    circle(ctx, x - r * 0.3, yy + r * 1.15, r * 0.28, 'rgba(255,255,255,0.65)', null, 0);
  });
  ctx.restore();
}

function musicNote(ctx, x, y, s, color, rot = 0, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.16;
  ctx.lineCap = 'round';
  const heads = [[0, 0], [s * 0.95, -s * 0.18]];
  heads.forEach(([hx, hy]) => {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(-0.35);
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.3, s * 0.21, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(hx + s * 0.24, -s * 0.05);
    ctx.lineTo(hx + s * 0.24, -s * 1.25);
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.moveTo(s * 0.24, -s * 1.25);
  ctx.lineTo(s * 1.2, -s * 1.43);
  ctx.lineTo(s * 1.2, -s * 1.08);
  ctx.stroke();
  ctx.restore();
}

function hatSparkleStar(ctx, x, y, r, tSec, color = '#FFE45C') {
  const tw = 0.65 + 0.35 * Math.sin(tSec * 3.2);
  glow(ctx, x, y, r * 2.6, '255,228,92', 0.35 * tw);
  star(ctx, x, y, r * tw, r * 0.42 * tw, color, INK, Math.max(4, r * 0.12), 5, -Math.PI / 2 + Math.sin(tSec * 0.8) * 0.2);
}

// ───────────────────────── 1. DISCO ─────────────────────────

function drawDiscoBall(ctx, bx, by, r, tSec) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,246,233,0.55)';
  ctx.lineWidth = Math.max(2, r * 0.05);
  ctx.beginPath();
  ctx.moveTo(bx, 0);
  ctx.lineTo(bx, by - r);
  ctx.stroke();
  glow(ctx, bx, by, r * 2.5, '255,160,230', 0.32);
  ctx.save();
  ctx.beginPath();
  ctx.arc(bx, by, r, 0, TAU);
  ctx.clip();
  const bg = ctx.createRadialGradient(bx - r * 0.35, by - r * 0.4, r * 0.08, bx, by, r * 1.12);
  bg.addColorStop(0, '#FFFAF2');
  bg.addColorStop(0.32, '#E1D1FA');
  bg.addColorStop(0.68, '#8E75D0');
  bg.addColorStop(1, '#3D2A70');
  ctx.fillStyle = bg;
  ctx.fillRect(bx - r, by - r, r * 2, r * 2);
  const cols = 8;
  const rows = 8;
  const tw = tSec * 0.55;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const lat = (j / (rows - 1)) * Math.PI - Math.PI / 2;
      const lon = (i / cols) * Math.PI * 2 + tw;
      const w = Math.cos(lat) * r;
      const x = bx + Math.sin(lon) * w;
      const y = by + Math.sin(lat) * r * 0.97;
      if (Math.cos(lon) > -0.2) {
        const a = 0.16 + 0.62 * Math.max(0, Math.sin(tw * 2.4 + i * 1.7 + j * 2.1));
        ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(x, y, r * 0.115 * (0.45 + Math.cos(lon)), r * 0.085, 0, 0, TAU);
        ctx.fill();
      }
    }
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(bx, by, r, 0, TAU);
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(4, r * 0.075);
  ctx.stroke();
  const pts = [[-1.28, -0.4, 0.75], [1.12, -0.92, 1.0], [1.38, 0.35, 0.68], [-0.86, 0.8, 0.55]];
  pts.forEach(([px, py, bs], i) => {
    const a = 0.5 + 0.5 * Math.sin(tSec * 3 + i * 1.7);
    sparkle(ctx, bx + px * r, by + py * r, r * 0.34 * bs * (0.55 + 0.65 * a), i % 2 ? '#FFF6E9' : '#FFE45C', 0.45 + 0.55 * a, tSec * 0.5 + i);
  });
  ctx.restore();
}

function discoBg(ctx, c) {
  const { W, H, tSec, beat } = c;
  const tall = c.mode === 'tall';
  fillBg(ctx, W, H, [[0, '#170733'], [0.5, '#3A1363'], [1, '#100522']]);
  const cx = W * 0.5;
  const cy = H * (tall ? 0.19 : 0.23);
  for (let i = 0; i < 20; i++) {
    const a0 = tSec * 0.13 + (i / 20) * TAU;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, Math.max(W, H) * 1.3, a0, a0 + TAU / 40);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? 'rgba(255,79,163,0.15)' : 'rgba(85,230,255,0.1)';
    ctx.fill();
  }
  glow(ctx, cx, cy, Math.min(W, H) * 0.48, '255,79,163', 0.3);

  // sweeping beams
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const beam = (ox, oy, tx, ty, width, col) => {
    const g = ctx.createLinearGradient(ox, oy, tx, ty);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(tx - width, ty);
    ctx.lineTo(tx + width, ty);
    ctx.closePath();
    ctx.fill();
  };
  beam(0, 0, W * (0.3 + 0.13 * Math.sin(tSec * 0.8)), H * 0.76, W * 0.1, 'rgba(255,79,163,0.3)');
  beam(W, 0, W * (0.72 + 0.12 * Math.sin(tSec * 0.7 + 2)), H * 0.76, W * 0.1, 'rgba(85,230,255,0.26)');
  ctx.restore();

  // neon hoops on the sides
  if (!tall) {
    [[W * 0.065, H * 0.56, H * 0.13, '#FF4FA3'], [W * 0.935, H * 0.56, H * 0.13, '#55E6FF']].forEach(([x, y, r, col], i) => {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = R(col, 0.22);
      ctx.lineWidth = 24;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = col;
      ctx.lineWidth = 9;
      ctx.stroke();
      ctx.restore();
      sparkle(ctx, x + (i ? -1 : 1) * r * 0.72, y - r * 0.7, 15, '#FFF6E9', 0.7 + 0.3 * Math.sin(tSec * 3 + i), tSec);
    });
  }

  // dance floor
  const floorY = H * (tall ? 0.65 : 0.62);
  const fg = ctx.createLinearGradient(0, floorY, 0, H);
  fg.addColorStop(0, '#2A1054');
  fg.addColorStop(1, '#0C041B');
  ctx.fillStyle = fg;
  ctx.fillRect(0, floorY, W, H - floorY);
  const cols = 10;
  const rows = 7;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const r0 = r / rows;
      const r1 = (r + 1) / rows;
      const y0 = floorY + (H - floorY + 2) * Math.pow(r0, 1.65);
      const y1 = floorY + (H - floorY + 2) * Math.pow(r1, 1.65);
      const sp0 = W * (0.1 + 1.3 * Math.pow(r0, 1.2));
      const sp1 = W * (0.1 + 1.3 * Math.pow(r1, 1.2));
      const x00 = W / 2 + (col / cols - 0.5) * sp0;
      const x01 = W / 2 + ((col + 1) / cols - 0.5) * sp0;
      const x10 = W / 2 + (col / cols - 0.5) * sp1;
      const x11 = W / 2 + ((col + 1) / cols - 0.5) * sp1;
      const kind = (r + col) % 3;
      const base = kind === 0 ? '255,79,163' : kind === 1 ? '85,230,255' : '183,156,255';
      const shimmer = 0.5 + 0.5 * Math.sin(beat * Math.PI * 0.5 + col * 0.9 + r * 0.6);
      const a = (0.08 + 0.24 * shimmer) * (1 - r0 * 0.2);
      ctx.fillStyle = `rgba(${base},${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(x00, y0);
      ctx.lineTo(x01, y0);
      ctx.lineTo(x11, y1);
      ctx.lineTo(x10, y1);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      ctx.lineWidth = Math.max(1.2, H * 0.002);
      ctx.stroke();
    }
  }
  const hl = ctx.createLinearGradient(0, 0, W, 0);
  hl.addColorStop(0, 'rgba(255,79,163,0)');
  hl.addColorStop(0.5, 'rgba(255,140,220,0.85)');
  hl.addColorStop(1, 'rgba(85,230,255,0)');
  ctx.fillStyle = hl;
  ctx.fillRect(0, floorY - 2, W, Math.max(3, H * 0.006));

  // bokeh
  BOKEH.forEach((b) => {
    const x = (b.x * W + Math.sin(tSec * b.sp + b.p) * W * 0.02 + W) % W;
    const y = (b.y + Math.cos(tSec * b.sp * 0.7 + b.p) * 0.015) * H;
    const col = b.col === 0 ? '#FF7AC4' : b.col === 1 ? '#7FEAFF' : '#C8B1FF';
    glow(ctx, x, y, b.rad, b.col === 0 ? '255,122,196' : b.col === 1 ? '127,234,255' : '200,177,255', b.a * (0.7 + 0.3 * Math.sin(tSec * 1.3 + b.p)));
    circle(ctx, x, y, b.rad * 0.16, col, null, 0);
  });

  drawDiscoBall(ctx, cx, cy, Math.min(W, H) * 0.1, tSec);

  // stage rim glow
  const st = ctx.createLinearGradient(0, H * 0.8, 0, H);
  st.addColorStop(0, 'rgba(255,79,163,0)');
  st.addColorStop(1, 'rgba(255,79,163,0.16)');
  ctx.fillStyle = st;
  ctx.fillRect(0, H * 0.8, W, H * 0.2);
}

// ───────────────────────── 2. HOLIDAY ─────────────────────────

function drawHolidayWindow(ctx, x, y, w, h, tSec) {
  ctx.save();
  rr(ctx, x - 11, y - 11, w + 22, h + 22, 18);
  fillStroke(ctx, '#FFF1D6', INK, 7);
  rr(ctx, x, y, w, h, 8);
  fillStroke(ctx, '#0E2B54', INK, 5);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#07183B');
  g.addColorStop(1, '#22487E');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  // moon
  const mr = Math.min(w, h) * 0.12;
  glow(ctx, x + w * 0.26, y + h * 0.26, mr * 3.4, '255,236,170', 0.35);
  circle(ctx, x + w * 0.26, y + h * 0.26, mr, '#FFE9A8', INK, 4);
  circle(ctx, x + w * 0.22, y + h * 0.22, mr * 0.22, 'rgba(214,176,108,0.5)', null, 0);
  // hills
  ellipse(ctx, x + w * 0.3, y + h * 1.16, w * 0.6, h * 0.34, '#DCEBFA', INK, 4);
  ellipse(ctx, x + w * 0.82, y + h * 1.18, w * 0.55, h * 0.3, '#C9DDF5', INK, 4);
  // pines
  [[0.42, 0.98, 0.17], [0.52, 1.02, 0.12], [0.72, 1.0, 0.16]].forEach(([px, py, ps]) => {
    const bx = x + w * px;
    const by = y + h * py;
    const s = Math.min(w, h) * ps;
    pathPoly(ctx, [[bx, by - s * 2.1], [bx + s, by], [bx - s, by]], '#154D3E', INK, 4);
    pathPoly(ctx, [[bx, by - s * 2.1], [bx + s * 0.48, by - s * 0.98], [bx - s * 0.48, by - s * 0.98]], '#F4FAFF', null, 0);
  });
  // snow in window
  for (let i = 0; i < 26; i++) {
    const r = seeded(7100 + i * 7);
    const px = x + ((r() * w + tSec * 8 * (0.4 + r())) % w);
    const py = y + ((r() * h + tSec * (18 + r() * 26)) % h);
    circle(ctx, px, py, 1.6 + r() * 2.6, 'rgba(255,255,255,0.85)', null, 0);
  }
  ctx.restore();
  // mullions
  rr(ctx, x + w / 2 - 6, y, 12, h, 3);
  fillStroke(ctx, '#FFF1D6', INK, 4.5);
  rr(ctx, x, y + h * 0.5 - 6, w, 12, 3);
  fillStroke(ctx, '#FFF1D6', INK, 4.5);
  ctx.restore();
}

function drawHolidayTree(ctx, cx, baseY, h, tSec) {
  const w = h * 0.66;
  rr(ctx, cx - w * 0.055, baseY - h * 0.13, w * 0.11, h * 0.16, 5);
  fillStroke(ctx, '#5A321C', INK, 6);
  const layers = [
    { y0: baseY - h * 0.07, y1: baseY - h * 0.4, hw: w * 0.5, c: '#1C7C4E' },
    { y0: baseY - h * 0.27, y1: baseY - h * 0.61, hw: w * 0.4, c: '#176B45' },
    { y0: baseY - h * 0.47, y1: baseY - h * 0.8, hw: w * 0.31, c: '#145D3D' },
    { y0: baseY - h * 0.65, y1: baseY - h * 0.94, hw: w * 0.22, c: '#1C7C4E' },
  ];
  layers.forEach((L, i) => {
    pathPoly(ctx, [[cx - L.hw, L.y0], [cx + L.hw, L.y0], [cx, L.y1]], L.c, INK, 6);
    ctx.beginPath();
    ctx.moveTo(cx - L.hw * 0.72, L.y0 - 3);
    ctx.quadraticCurveTo(cx - L.hw * 0.4, L.y0 - 15, cx - L.hw * 0.1, L.y0 - 4);
    ctx.quadraticCurveTo(cx + L.hw * 0.22, L.y0 - 17, cx + L.hw * 0.58, L.y0 - 3);
    ctx.strokeStyle = 'rgba(255,246,233,0.85)';
    ctx.lineWidth = Math.max(4, h * 0.016);
    ctx.lineCap = 'round';
    ctx.stroke();
  });
  // baubles & fairy lights
  const bulbs = [
    [-0.3, 0.12, 0], [0.02, 0.1, 1], [0.3, 0.13, 2], [-0.2, 0.32, 2], [0.16, 0.3, 3],
    [0.34, 0.34, 0], [-0.26, 0.5, 1], [0.04, 0.5, 4], [0.22, 0.52, 2], [-0.12, 0.68, 0], [0.14, 0.69, 1],
  ];
  bulbs.forEach(([ox, oy, ci], i) => {
    const x = cx + ox * w;
    const y = baseY - oy * h - h * 0.04;
    const col = LIGHT_COLORS[ci];
    const on = 0.45 + 0.55 * Math.abs(Math.sin(tSec * 2.6 + i * 1.2));
    glow(ctx, x, y, w * 0.11, ci % 2 ? '255,228,92' : '255,120,150', 0.3 * on);
    circle(ctx, x, y, Math.max(6, h * 0.022), col, INK, 3.5);
    circle(ctx, x - 2, y - 2, Math.max(2, h * 0.006), 'rgba(255,255,255,0.6)', null, 0);
  });
  hatSparkleStar(ctx, cx, baseY - h * 0.97, Math.max(18, h * 0.075), tSec);
  // gifts at the base
  const gs = Math.max(0.8, h / 520);
  ctx.save();
  ctx.translate(cx - w * 0.22, baseY + 2);
  ctx.scale(gs, gs);
  rr(ctx, -26, -26, 52, 44, 6);
  fillStroke(ctx, '#FFD84D', INK, 5);
  rr(ctx, -8, -26, 16, 44, 2);
  fillStroke(ctx, '#FF4FA3', INK, 3.5);
  rr(ctx, -26, -8, 52, 8, 2);
  fillStroke(ctx, '#FF4FA3', INK, 3.5);
  ctx.restore();
}

function drawFlame(ctx, x, y, s, phase) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const w = 1 + 0.12 * Math.sin(phase);
  const layers = [
    { col: '#FF6B2C', k: 1 },
    { col: '#FFC83D', k: 0.7 },
    { col: '#FFF0A8', k: 0.42 },
  ];
  layers.forEach(({ col, k }) => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-28 * k, -6 * k, -24 * k * w, -42 * k, -4 * k * w, -68 * k);
    ctx.bezierCurveTo(2 * k, -48 * k, 24 * k * w, -32 * k, 16 * k, -8 * k);
    ctx.bezierCurveTo(12 * k, 0, 4 * k, 4 * k, 0, 0);
    ctx.closePath();
    fillStroke(ctx, col, null, 0);
  });
  ctx.restore();
}

function drawFireplace(ctx, cx, baseY, w, h, tSec) {
  ctx.save();
  // body
  rr(ctx, cx - w / 2, baseY - h * 0.94, w, h * 0.94, 10);
  fillStroke(ctx, '#5A2336', INK, 7);
  // bricks
  ctx.save();
  ctx.beginPath();
  ctx.rect(cx - w / 2 + 4, baseY - h * 0.9, w - 8, h * 0.86);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,190,160,0.2)';
  ctx.lineWidth = 3;
  const bh = h * 0.11;
  for (let r = 0; r < 9; r++) {
    const yy = baseY - h * 0.92 + r * bh;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, yy);
    ctx.lineTo(cx + w / 2, yy);
    ctx.stroke();
    for (let k = 0; k < 5; k++) {
      const xx = cx - w / 2 + ((k + (r % 2 ? 0.5 : 0.1)) / 5) * w;
      ctx.beginPath();
      ctx.moveTo(xx, yy);
      ctx.lineTo(xx, yy + bh);
      ctx.stroke();
    }
  }
  ctx.restore();
  // firebox
  rr(ctx, cx - w * 0.33, baseY - h * 0.7, w * 0.66, h * 0.67, Math.min(w, h) * 0.18);
  fillStroke(ctx, '#190E18', INK, 6);
  glow(ctx, cx, baseY - h * 0.26, w * 0.6, '255,150,60', 0.4 + 0.08 * Math.sin(tSec * 7));
  // logs
  rr(ctx, cx - w * 0.22, baseY - h * 0.12, w * 0.44, h * 0.065, 8);
  fillStroke(ctx, '#5C331C', INK, 5);
  rr(ctx, cx - w * 0.14, baseY - h * 0.19, w * 0.3, h * 0.055, 8);
  fillStroke(ctx, '#754324', INK, 5);
  // flames
  const fs = (w / 190) * 1.05;
  [-0.15, 0, 0.15].forEach((ox, i) => drawFlame(ctx, cx + ox * w, baseY - h * 0.13, fs * (i === 1 ? 1.15 : 0.85), tSec * 6 + i * 2.1));
  // mantel
  rr(ctx, cx - w * 0.58, baseY - h * 1.04, w * 1.16, h * 0.12, 9);
  fillStroke(ctx, '#F1D7B0', INK, 6);
  // stockings
  [[-0.3, '#D7263D'], [0.28, '#1E8F5B']].forEach(([ox, col], i) => {
    ctx.save();
    ctx.translate(cx + ox * w, baseY - h * 0.93);
    ctx.rotate(i ? 0.06 : -0.05);
    rr(ctx, -17, 0, 34, 48, 8);
    fillStroke(ctx, col, INK, 5);
    rr(ctx, -21, -5, 42, 16, 7);
    fillStroke(ctx, CREAM, INK, 5);
    ctx.restore();
  });
  // cake on the mantel
  ctx.save();
  ctx.translate(cx + w * 0.04, baseY - h * 1.05);
  ellipse(ctx, 0, 2, 34, 8, CREAM, INK, 4);
  rr(ctx, -22, -30, 44, 32, 8);
  fillStroke(ctx, '#FFC2D6', INK, 4.5);
  rr(ctx, -24, -34, 48, 13, 6);
  fillStroke(ctx, CREAM, INK, 4);
  [0, 1, 2].forEach((i) => circle(ctx, -13 + i * 13, -19, 4.5, '#E63946', INK, 2.5));
  ctx.restore();
  ctx.restore();
}

function holidayBg(ctx, c) {
  const { W, H, tSec } = c;
  const tall = c.mode === 'tall';
  fillBg(ctx, W, H, [[0, '#0C3227'], [0.55, '#165746'], [1, '#0A261F']]);
  // wallpaper
  ctx.save();
  ctx.globalAlpha = 0.06;
  ctx.strokeStyle = CREAM;
  ctx.lineWidth = 2;
  const step = Math.max(50, W * 0.055);
  for (let y = step * 0.3, row = 0; y < H * 0.73; y += step, row++) {
    for (let x = row % 2 ? 0 : step * 0.5; x < W + step; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, y - step * 0.18);
      ctx.lineTo(x + step * 0.18, y);
      ctx.lineTo(x, y + step * 0.18);
      ctx.lineTo(x - step * 0.18, y);
      ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.restore();

  // floor
  const floorY = H * 0.72;
  const fg = ctx.createLinearGradient(0, floorY, 0, H);
  fg.addColorStop(0, '#4A2B1C');
  fg.addColorStop(1, '#24130D');
  ctx.fillStyle = fg;
  ctx.fillRect(0, floorY, W, H - floorY);
  ctx.strokeStyle = 'rgba(255,220,180,0.12)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const yy = floorY + Math.pow(i / 5, 1.6) * (H - floorY);
    ctx.beginPath();
    ctx.moveTo(0, yy);
    ctx.lineTo(W, yy);
    ctx.stroke();
  }
  glow(ctx, W * 0.86, H * 0.7, Math.min(W, H) * 0.42, '255,150,70', 0.2);
  // rug
  ellipse(ctx, W * 0.5, H * 0.88, W * 0.36, H * 0.09, '#7A1F2B', INK, 6);
  ellipse(ctx, W * 0.5, H * 0.88, W * 0.3, H * 0.066, '#A3283B');
  ellipse(ctx, W * 0.5, H * 0.88, W * 0.27, H * 0.056, null, CREAM, 4);

  drawStringLights(ctx, W, tall ? H * 0.055 : H * 0.06, tSec, tall ? 11 : 16, tall ? 26 : 40);

  // window
  if (tall) drawHolidayWindow(ctx, W * 0.29, H * 0.085, W * 0.42, H * 0.11, tSec);
  else drawHolidayWindow(ctx, W * 0.385, H * 0.13, W * 0.23, H * 0.27, tSec);

  // tree
  if (tall) drawHolidayTree(ctx, W * 0.105, H * 0.66, H * 0.4, tSec);
  else drawHolidayTree(ctx, W * 0.1, H * 0.765, H * 0.52, tSec);

  // fireplace
  if (tall) drawFireplace(ctx, W * 0.86, H * 0.66, W * 0.24, H * 0.19, tSec);
  else drawFireplace(ctx, W * 0.865, H * 0.79, W * 0.18, H * 0.27, tSec);

  // soft vignette
  const vg = ctx.createRadialGradient(W * 0.5, H * 0.45, Math.min(W, H) * 0.25, W * 0.5, H * 0.5, Math.max(W, H) * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.36)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
}

function holidayFg(ctx, c) {
  const { W, H, tSec, u } = c;
  ctx.save();
  // warm snow
  SNOW.forEach((s, i) => {
    const y = ((s.y + tSec * s.sp) % 1.08 - 0.04) * H;
    const x = (((s.x + Math.sin(tSec * 0.5 + s.drift) * 0.02) % 1) + 1) % 1 * W;
    ctx.globalAlpha = s.a * (0.55 + 0.45 * Math.sin(tSec + i));
    circle(ctx, x, y, s.rad, '#FFFFFF', null, 0);
  });
  ctx.restore();
  // easy on the eyes at the very end
  if (u > 0.94) {
    const a = (u - 0.94) * 3.2;
    glow(ctx, W * 0.5, H * 0.45, Math.min(W, H) * 0.62, '255,228,150', Math.min(0.18, a * 0.18));
  }
}

// ───────────────────────── 3. OFFICE ─────────────────────────

function drawOfficeWindow(ctx, x, y, w, h) {
  rr(ctx, x - 8, y - 8, w + 16, h + 16, 14);
  fillStroke(ctx, '#FFF6E9', INK, 6);
  rr(ctx, x, y, w, h, 6);
  fillStroke(ctx, '#6ED0EA', INK, 5);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#3A9FE0');
  g.addColorStop(1, '#C9F1FF');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  glow(ctx, x + w * 0.78, y + h * 0.25, w * 0.3, '255,244,190', 0.7);
  circle(ctx, x + w * 0.78, y + h * 0.25, w * 0.09, '#FFF3B0', INK, 4);
  // clouds
  [[0.25, 0.34, 0.2], [0.55, 0.5, 0.14]].forEach(([cx, cy, s]) => {
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#FFFFFF';
    const bx = x + w * cx;
    const by = y + h * cy;
    const rr2 = w * s;
    ctx.beginPath();
    ctx.arc(bx - rr2 * 0.5, by, rr2 * 0.36, 0, TAU);
    ctx.arc(bx, by - rr2 * 0.18, rr2 * 0.46, 0, TAU);
    ctx.arc(bx + rr2 * 0.52, by, rr2 * 0.34, 0, TAU);
    ctx.rect(bx - rr2 * 0.5, by, rr2 * 1.02, rr2 * 0.38);
    ctx.fill();
    ctx.restore();
  });
  // skyline
  const seed = seeded(8800);
  let bx = x;
  while (bx < x + w) {
    const bw = w * (0.09 + seed() * 0.1);
    const bh = h * (0.2 + seed() * 0.32);
    ctx.fillStyle = seed() > 0.5 ? '#3A4A8C' : '#2A3570';
    ctx.fillRect(bx, y + h - bh, bw, bh);
    ctx.fillStyle = 'rgba(255,228,120,0.75)';
    for (let wy = y + h - bh + 8; wy < y + h - 8; wy += 12) {
      for (let wx = bx + 5; wx < bx + bw - 5; wx += 10) {
        if (seed() > 0.45) ctx.fillRect(wx, wy, 4, 5);
      }
    }
    bx += bw + 2;
  }
  ctx.restore();
  rr(ctx, x + w / 2 - 4, y, 8, h, 2);
  fillStroke(ctx, '#FFF6E9', INK, 4);
  rr(ctx, x, y + h * 0.5 - 4, w, 8, 2);
  fillStroke(ctx, '#FFF6E9', INK, 4);
}

function drawBanner(ctx, cx, cy, w, h, text, tSec) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.015 + 0.012 * Math.sin(tSec * 1.4));
  pathPoly(ctx, [[-w / 2 - 26, -h * 0.26], [-w / 2 + 6, -h * 0.26], [-w / 2 + 6, h * 0.34], [-w / 2 - 26, h * 0.34], [-w / 2 - 11, h * 0.04]], '#FF4F5E', INK, 5);
  pathPoly(ctx, [[w / 2 + 26, -h * 0.26], [w / 2 - 6, -h * 0.26], [w / 2 - 6, h * 0.34], [w / 2 + 26, h * 0.34], [w / 2 + 11, h * 0.04]], '#FF4F5E', INK, 5);
  rr(ctx, -w / 2, -h / 2, w, h, h * 0.2);
  fillStroke(ctx, CREAM, INK, 6);
  rr(ctx, -w / 2 + 8, -h / 2 + 8, w - 16, h - 16, h * 0.12);
  fillStroke(ctx, null, '#FF4F5E', 3.5);
  const size = fitFontSize(ctx, text, w - 46, h * 0.52, Math.max(16, h * 0.25), 800, FONT_DISPLAY);
  label(ctx, text, 0, 2, { size, weight: 800, fill: '#22235C', align: 'center', font: FONT_DISPLAY });
  ctx.restore();
}

function drawMonitor(ctx, cx, topY, w, tSec, variant) {
  const h = w * 0.64;
  rr(ctx, cx - w / 2, topY, w, h, h * 0.12);
  fillStroke(ctx, '#2A2348', INK, 6);
  rr(ctx, cx - w / 2 + h * 0.09, topY + h * 0.09, w - h * 0.18, h - h * 0.22, h * 0.06);
  fillStroke(ctx, variant === 0 ? '#B8F3FF' : '#FFE9A8', INK, 4);
  ctx.save();
  ctx.beginPath();
  ctx.rect(cx - w / 2 + h * 0.09, topY + h * 0.09, w - h * 0.18, h - h * 0.22);
  ctx.clip();
  if (variant === 0) {
    // bar chart going up
    const baseY = topY + h * 0.72;
    for (let i = 0; i < 5; i++) {
      const bh = (0.16 + i * 0.09 + 0.03 * Math.sin(tSec * 3 + i)) * h;
      rr(ctx, cx - w * 0.3 + i * w * 0.125, baseY - bh, w * 0.08, bh, 4);
      fillStroke(ctx, ['#FF4FA3', '#FFD84D', '#38D6FF', '#B69CFF', '#2ED3C6'][i], INK, 3);
    }
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.32, baseY - h * 0.18);
    ctx.lineTo(cx - w * 0.1, baseY - h * 0.32);
    ctx.lineTo(cx + w * 0.12, baseY - h * 0.4);
    ctx.lineTo(cx + w * 0.34, baseY - h * 0.62);
    ctx.strokeStyle = '#E63946';
    ctx.lineWidth = Math.max(4, w * 0.018);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  } else {
    // smiley + confetti spreadsheet
    circle(ctx, cx, topY + h * 0.4, h * 0.2, '#FFD84D', INK, 4);
    circle(ctx, cx - h * 0.07, topY + h * 0.36, h * 0.03, INK, null, 0);
    circle(ctx, cx + h * 0.07, topY + h * 0.36, h * 0.03, INK, null, 0);
    ctx.beginPath();
    ctx.arc(cx, topY + h * 0.42, h * 0.1, 0.15, Math.PI - 0.15);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  ctx.restore();
  // stand
  pathPoly(ctx, [[cx - w * 0.08, topY + h], [cx + w * 0.08, topY + h], [cx + w * 0.11, topY + h * 1.22], [cx - w * 0.11, topY + h * 1.22]], '#3A3560', INK, 5);
  rr(ctx, cx - w * 0.2, topY + h * 1.2, w * 0.4, h * 0.08, 5);
  fillStroke(ctx, '#3A3560', INK, 4.5);
}

function drawWorkstation(ctx, cx, deskTopY, w, s, tSec, variant, accent = '#2E5E8E') {
  // desk slab and front
  rr(ctx, cx - w / 2, deskTopY - s * 0.11, w, s * 0.22, 7);
  fillStroke(ctx, '#FFF1D6', INK, 6);
  rr(ctx, cx - w * 0.43, deskTopY + s * 0.08, w * 0.86, s * 0.86, 7);
  fillStroke(ctx, accent, INK, 6);
  rr(ctx, cx - w * 0.34, deskTopY + s * 0.24, w * 0.3, s * 0.22, 5);
  fillStroke(ctx, null, 'rgba(255,246,233,0.5)', 3.5);
  rr(ctx, cx + w * 0.04, deskTopY + s * 0.24, w * 0.3, s * 0.22, 5);
  fillStroke(ctx, null, 'rgba(255,246,233,0.5)', 3.5);
  circle(ctx, cx - w * 0.19, deskTopY + s * 0.35, s * 0.035, '#FFE45C', INK, 3);
  circle(ctx, cx + w * 0.19, deskTopY + s * 0.35, s * 0.035, '#FFE45C', INK, 3);
  // keyboard on the desk
  rr(ctx, cx - w * 0.2, deskTopY - s * 0.3, w * 0.36, s * 0.13, 5);
  fillStroke(ctx, '#FFF6E9', INK, 4.5);
  ctx.strokeStyle = 'rgba(26,16,38,0.35)';
  ctx.lineWidth = 2.5;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.2 + (w * 0.36 * i) / 5, deskTopY - s * 0.27);
    ctx.lineTo(cx - w * 0.2 + (w * 0.36 * i) / 5, deskTopY - s * 0.2);
    ctx.stroke();
  }
  drawMonitor(ctx, cx + w * 0.06, deskTopY - s * 1.18, s * 1.2, tSec, variant);
  // sticky notes on monitor
  rr(ctx, cx + w * 0.06 + s * 0.42, deskTopY - s * 1.05, s * 0.2, s * 0.2, 3);
  fillStroke(ctx, '#FFE45C', INK, 3);
  rr(ctx, cx + w * 0.06 + s * 0.36, deskTopY - s * 0.86, s * 0.17, s * 0.17, 3);
  fillStroke(ctx, '#FF8FB5', INK, 3);
}

function officeBg(ctx, c) {
  const { W, H, tSec, to } = c;
  const tall = c.mode === 'tall';
  const sq = c.mode === 'square';
  fillBg(ctx, W, H, [[0, '#FFE8AD'], [0.56, '#F6C57A'], [0.57, '#2A9D9A'], [0.73, '#1D6C78'], [0.74, '#252861'], [1, '#14153A']]);

  // ceiling strip + panels
  ctx.fillStyle = '#FFF3D6';
  ctx.fillRect(0, 0, W, H * 0.045);
  ctx.fillStyle = '#D9B26A';
  ctx.fillRect(0, H * 0.045, W, Math.max(4, H * 0.008));

  // subtle wall grid
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.strokeStyle = '#8C5A1B';
  ctx.lineWidth = 2;
  for (let x = 0; x < W; x += W * 0.09) {
    ctx.beginPath();
    ctx.moveTo(x, H * 0.05);
    ctx.lineTo(x, H * 0.565);
    ctx.stroke();
  }
  ctx.restore();

  // windows
  if (tall) {
    drawOfficeWindow(ctx, W * 0.06, H * 0.17, W * 0.32, H * 0.09);
    drawOfficeWindow(ctx, W * 0.62, H * 0.17, W * 0.32, H * 0.09);
  } else {
    drawOfficeWindow(ctx, W * 0.035, H * 0.22, W * 0.245, H * 0.29);
    drawOfficeWindow(ctx, W * 0.72, H * 0.22, W * 0.245, H * 0.29);
  }

  // banner
  const bannerText = `MERRY CHRISTMAS, ${String(to || 'BESTIE').toUpperCase()}!`;
  drawBanner(ctx, W / 2, H * (tall ? 0.105 : 0.14), W * (tall ? 0.86 : 0.46), H * (tall ? 0.058 : 0.09), bannerText, tSec);

  // clock
  const clockX = tall ? W * 0.5 : W * 0.5;
  const clockY = tall ? H * 0.235 : H * 0.315;
  const cr = Math.max(28, Math.min(W, H) * 0.043);
  if (!tall) {
    circle(ctx, clockX, clockY, cr, CREAM, INK, 6);
    circle(ctx, clockX, clockY, cr * 0.82, null, '#FF4F5E', 3);
  }
  // shelf with plants / books (upper left or right)
  if (!tall) {
    rr(ctx, W * 0.015, H * 0.56, W * 0.17, H * 0.022, 4);
    fillStroke(ctx, '#7A4A22', INK, 5);
    // plant
    const px = W * 0.145;
    const py = H * 0.56;
    rr(ctx, px - 20, py - 42, 40, 42, 6);
    fillStroke(ctx, '#FF8A4C', INK, 5);
    [[-26, -64, -0.6], [0, -78, 0], [26, -62, 0.6]].forEach(([ox, oy, rot]) => {
      ctx.save();
      ctx.translate(px + ox, py + oy);
      ctx.rotate(rot);
      ellipse(ctx, 0, 0, 13, 30, '#1E8F5B', INK, 4.5);
      ctx.restore();
    });
  }

  // workstations
  if (tall) {
    drawWorkstation(ctx, W * 0.06, H * 0.59, W * 0.4, H * 0.075, tSec, 0, '#2E5E8E');
    drawWorkstation(ctx, W * 0.94, H * 0.59, W * 0.4, H * 0.075, tSec, 1, '#7A3E8E');
  } else {
    drawWorkstation(ctx, W * 0.13, H * 0.705, W * 0.27, H * 0.155, tSec, 0, '#2E5E8E');
    drawWorkstation(ctx, W * 0.87, H * 0.705, W * 0.27, H * 0.155, tSec, 1, '#7A3E8E');
  }

  // water cooler (center back)
  const wx = W * (tall ? 0.5 : 0.505);
  const wy = H * (tall ? 0.57 : 0.7);
  if (!tall || true) {
    rr(ctx, wx - 24, wy - 74, 48, 74, 7);
    fillStroke(ctx, '#E9F0F5', INK, 5.5);
    rr(ctx, wx - 16, wy - 68, 32, 30, 4);
    fillStroke(ctx, '#38D6FF', INK, 4);
    rr(ctx, wx - 16, wy - 122, 32, 50, 12);
    fillStroke(ctx, '#8FE8FF', INK, 5.5);
    ellipse(ctx, wx, wy - 96, 11, 17, 'rgba(255,255,255,0.55)');
    rr(ctx, wx - 8, wy - 34, 16, 8, 3);
    fillStroke(ctx, '#FF4F5E', INK, 3);
  }

  // printer on right desk + runaway paper (wide only)
  if (!tall) {
    const px = W * 0.71;
    const py = H * 0.705;
    rr(ctx, px - 42, py - 110, 84, 48, 8);
    fillStroke(ctx, '#DDE3EC', INK, 5.5);
    rr(ctx, px - 30, py - 120, 60, 14, 4);
    fillStroke(ctx, '#FFF6E9', INK, 4.5);
    ctx.beginPath();
    ctx.moveTo(px + 8, py - 120);
    ctx.bezierCurveTo(px + 34, py - 154, px - 12, py - 172, px + 20, py - 208);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = '#FFFDF6';
    ctx.lineWidth = 14;
    ctx.stroke();
  }

  // floor pattern
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  for (let x = -H; x < W + H; x += W * 0.055) {
    ctx.beginPath();
    ctx.moveTo(x, H * 0.74);
    ctx.lineTo(x + W * 0.25, H);
    ctx.stroke();
  }
  for (let y = H * 0.78; y < H; y += H * 0.06) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.restore();

  // streamers from ceiling corners
  const streamColors = ['#FF4FA3', '#38D6FF', '#FFD84D', '#B69CFF', '#2ED3C6'];
  [[0, 0.045, 1], [W, 0.045, -1]].forEach(([ox, oy, dir], side) => {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(ox, H * oy);
      const len = W * (0.16 + i * 0.05);
      ctx.quadraticCurveTo(ox + dir * len * 0.5, H * (0.13 + i * 0.04), ox + dir * len * (0.85 + 0.05 * Math.sin(tSec + i)), H * (0.3 + i * 0.06));
      ctx.strokeStyle = streamColors[(i + side * 2) % streamColors.length];
      ctx.lineWidth = Math.max(6, W * 0.006);
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  });
}

function officeFg(ctx, c) {
  const { W, H, tSec, beat } = c;
  // falling confetti
  CONFETTI.forEach((p, i) => {
    const prog = (p.off + tSec * p.sp) % 1.12;
    const y = (prog - 0.06) * H;
    const x = ((p.x + Math.sin(tSec * 1.5 + i) * 0.025) % 1 + 1) % 1 * W;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(p.rot + tSec * p.vr);
    ctx.fillStyle = CONFETTI_COLORS[p.c];
    if (p.tri) {
      ctx.beginPath();
      ctx.moveTo(0, -p.h / 2);
      ctx.lineTo(p.w / 2, p.h / 2);
      ctx.lineTo(-p.w / 2, p.h / 2);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * (0.55 + 0.45 * Math.abs(Math.sin(tSec * 2 + i))));
    }
    ctx.restore();
  });
  // quick celebratory pulse in chorus
  const ch = clamp((c.u - 0.66) / 0.05);
  if (ch > 0) {
    glow(ctx, W * 0.5, H * 0.62, Math.min(W, H) * 0.35, '255,228,92', 0.06 * ch * (0.6 + 0.4 * Math.abs(Math.sin(beat * Math.PI))));
  }
}

// ───────────────────────── 4. FUNK ─────────────────────────

function drawBoombox(ctx, cx, cy, s, beat) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  // handle
  ctx.beginPath();
  ctx.arc(0, -78, 76, Math.PI * 1.1, Math.PI * 1.9);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = '#B69CFF';
  ctx.lineWidth = 8;
  ctx.stroke();
  // antenna
  ctx.beginPath();
  ctx.moveTo(102, -66);
  ctx.lineTo(138, -168);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = '#FF4FA3';
  ctx.lineWidth = 4;
  ctx.stroke();
  circle(ctx, 138, -168, 7, '#D7FF3F', INK, 4);
  // body
  rr(ctx, -152, -80, 304, 176, 28);
  fillStroke(ctx, '#3A1B63', INK, 8);
  rr(ctx, -140, -68, 280, 152, 20);
  fillStroke(ctx, '#261046', INK, 5);
  rr(ctx, -140, -68, 280, 152, 20);
  fillStroke(ctx, null, '#FF4FA3', 4);
  // speakers
  const pulse = 1 + 0.045 * Math.sin(beat * Math.PI * 2);
  const pulse2 = 1 + 0.045 * Math.cos(beat * Math.PI * 2);
  [[-91, 6, pulse, '#FF4FA3'], [91, 6, pulse2, '#38D6FF']].forEach(([sx, sy, pl, col]) => {
    circle(ctx, sx, sy, 52, '#140A2A', INK, 7);
    circle(ctx, sx, sy, 46, null, '#B69CFF', 5);
    circle(ctx, sx, sy, 36 * pl, col, INK, 6);
    circle(ctx, sx, sy, 20 * pl, '#2A114A', INK, 5);
    circle(ctx, sx, sy, 8, '#FFE45C', INK, 4);
    ctx.beginPath();
    ctx.arc(sx, sy, 43, Math.PI * 1.15, Math.PI * 1.4);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();
  });
  // cassette deck
  rr(ctx, -48, -46, 96, 82, 11);
  fillStroke(ctx, '#150A28', INK, 6);
  rr(ctx, -36, -34, 72, 44, 7);
  fillStroke(ctx, '#FFE45C', INK, 4.5);
  circle(ctx, -15, -12, 10, '#3A1B63', INK, 4);
  circle(ctx, 15, -12, 10, '#3A1B63', INK, 4);
  rr(ctx, -24, 4, 48, 8, 3);
  fillStroke(ctx, '#FF4FA3', INK, 3);
  // buttons
  [['#FF4FA3', -30], ['#38D6FF', -8], ['#D7FF3F', 14], ['#FFD84D', 36]].forEach(([col, bx]) => {
    rr(ctx, bx - 7, 42, 14, 10, 3);
    fillStroke(ctx, col, INK, 3);
  });
  rr(ctx, -26, -70, 52, 9, 4);
  fillStroke(ctx, '#D7FF3F', INK, 3.5);
  ctx.restore();
}

function drawNeonWord(ctx, text, x, y, size, fill, glowRgb, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.font = `900 ${size}px ${FONT_DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = size * 0.2;
  ctx.strokeText(text, size * 0.045, size * 0.075);
  ctx.strokeStyle = INK;
  ctx.lineWidth = size * 0.15;
  ctx.strokeText(text, 0, 0);
  ctx.fillStyle = fill;
  ctx.fillText(text, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  const g = ctx.createLinearGradient(0, -size * 0.5, 0, size * 0.5);
  g.addColorStop(0, 'rgba(255,255,255,0.45)');
  g.addColorStop(0.45, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.2)');
  ctx.fillStyle = g;
  ctx.fillText(text, 0, 0);
  ctx.restore();
  ctx.restore();
}

function funkBg(ctx, c) {
  const { W, H, tSec, beat, u } = c;
  const tall = c.mode === 'tall';
  fillBg(ctx, W, H, [[0, '#07040F'], [0.55, '#1B0B38'], [1, '#080412']]);
  const horizon = H * (tall ? 0.63 : 0.65);

  // brick wall
  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.strokeStyle = '#6A3BA8';
  ctx.lineWidth = 3;
  const bh = H * 0.075;
  for (let r = 0; r < 9; r++) {
    const y = r * bh;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
    for (let x = (r % 2 ? 0 : W * 0.07); x < W; x += W * 0.14) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + bh);
      ctx.stroke();
    }
  }
  ctx.restore();

  // purple wall glow
  glow(ctx, W * 0.5, H * 0.3, Math.min(W, H) * 0.6, '128,60,220', 0.25);

  // paint splats
  [[0.08, 0.42, '#FF4FA3'], [0.93, 0.4, '#D7FF3F'], [0.16, 0.2, '#38D6FF'], [0.84, 0.19, '#FF8A3D']].forEach(([px, py, col], i) => {
    const cx = W * px;
    const cy = H * py;
    const r = Math.min(W, H) * 0.035;
    glow(ctx, cx, cy, r * 2.2, i % 2 ? '215,255,63' : '255,79,163', 0.22);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.5, 0, TAU);
    ctx.fill();
    for (let k = 0; k < 5; k++) {
      const a = k * 1.3 + i;
      circle(ctx, cx + Math.cos(a) * r * (0.8 + 0.2 * Math.sin(k + i)), cy + Math.sin(a) * r * 0.8, r * (0.08 + 0.05 * ((k + i) % 3)), col, null, 0);
    }
  });

  // graffiti word (overridable per scene)
  const word = String(c.graffiti || 'JOY').toUpperCase();
  const wordY = H * (tall ? 0.21 : 0.255);
  const baseWordSize = Math.min(tall ? W * 0.27 : W * 0.215, H * (tall ? 0.2 : 0.32));
  const wordSize = baseWordSize * Math.min(1, 4.1 / Math.max(4, word.length));
  glow(ctx, W * 0.5, wordY, wordSize * 2.2, '255,79,163', 0.3);
  drawNeonWord(ctx, word, W * 0.5, wordY, wordSize, '#D7FF3F', '215,255,63', -0.06);
  // drips
  ctx.fillStyle = '#D7FF3F';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  for (let i = 0; i < 5; i++) {
    const dx = W * (0.28 + i * 0.11) + Math.sin(i * 2.1) * 14;
    const dy = wordY + wordSize * 0.42 + (i % 3) * wordSize * 0.06;
    const dl = wordSize * (0.08 + 0.05 * (i % 3));
    rr(ctx, dx - 6, dy - 8, 12, dl + 8, 6);
    fillStroke(ctx, '#D7FF3F', INK, 4);
  }
  // lightning bolt left, star right
  const boltX = W * (tall ? 0.08 : 0.075);
  const boltY = H * (tall ? 0.33 : 0.32);
  glow(ctx, boltX, boltY, 90, '56,214,255', 0.4);
  pathPoly(ctx, [[boltX + 18, boltY - 70], [boltX - 32, boltY + 4], [boltX - 2, boltY + 4], [boltX - 18, boltY + 72], [boltX + 38, boltY - 12], [boltX + 6, boltY - 12]], '#38D6FF', INK, 6);
  const stX = W * (tall ? 0.92 : 0.925);
  const stY = H * (tall ? 0.34 : 0.35);
  glow(ctx, stX, stY, 110, '255,79,163', 0.45);
  star(ctx, stX, stY, 54, 26, '#FF4FA3', INK, 6, 5, -Math.PI / 2 + Math.sin(tSec * 0.9) * 0.12);
  star(ctx, stX, stY, 24, 11, '#FFF6E9', null, 0, 5, -Math.PI / 2 + Math.sin(tSec * 0.9) * 0.12);

  // equalizer bars at edges
  for (let side = 0; side < 2; side++) {
    const baseX = side ? W * 0.965 : W * 0.035;
    for (let i = 0; i < 5; i++) {
      const v = 0.25 + 0.75 * Math.abs(Math.sin(beat * Math.PI * (0.5 + i * 0.17) + i * 1.4 + side));
      const bh = Math.max(H * 0.03, H * 0.15 * v);
      const bw = Math.max(7, W * 0.007);
      const bx = baseX + (i - 2) * bw * 1.7 * (side ? -1 : 1);
      rr(ctx, bx - bw / 2, horizon - bh - H * 0.035, bw, bh, bw * 0.4);
      fillStroke(ctx, i % 2 ? 'rgba(56,214,255,0.85)' : 'rgba(215,255,63,0.85)', null, 0);
    }
  }

  // floor
  const fg = ctx.createLinearGradient(0, horizon, 0, H);
  fg.addColorStop(0, '#1B0B38');
  fg.addColorStop(1, '#07030F');
  ctx.fillStyle = fg;
  ctx.fillRect(0, horizon, W, H - horizon);
  glow(ctx, W * 0.5, horizon + (H - horizon) * 0.25, W * 0.45, '255,79,163', 0.2);
  ctx.save();
  ctx.lineCap = 'round';
  // perspective neon grid
  const vx = W * 0.5;
  for (let i = -7; i <= 7; i++) {
    const bx = vx + i * W * 0.11;
    const g = ctx.createLinearGradient(vx, horizon, bx, H);
    g.addColorStop(0, 'rgba(255,79,163,0.05)');
    g.addColorStop(1, i % 2 ? 'rgba(56,214,255,0.34)' : 'rgba(255,79,163,0.36)');
    ctx.strokeStyle = g;
    ctx.lineWidth = Math.max(2, W * 0.0025);
    ctx.beginPath();
    ctx.moveTo(vx, horizon);
    ctx.lineTo(bx, H);
    ctx.stroke();
  }
  for (let j = 1; j <= 7; j++) {
    const yy = horizon + (H - horizon) * Math.pow(j / 7, 1.7);
    ctx.beginPath();
    ctx.moveTo(0, yy);
    ctx.lineTo(W, yy);
    ctx.strokeStyle = `rgba(215,255,63,${(0.06 + j * 0.035).toFixed(2)})`;
    ctx.lineWidth = Math.max(2, W * 0.0025);
    ctx.stroke();
  }
  ctx.restore();
  // horizon line
  ctx.fillStyle = 'rgba(255,79,163,0.65)';
  ctx.fillRect(0, horizon - 2, W, Math.max(3, H * 0.005));

  // boombox
  const bbScale = (W * (tall ? 0.62 : 0.24)) / 304;
  drawBoombox(ctx, W * 0.5, H * (tall ? 0.45 : 0.565), bbScale, beat);

  // strobe flash from drop
  const drop = clamp((u - 0.78) / 0.04);
  if (drop > 0) {
    const fl = Math.max(0, Math.sin(beat * Math.PI * 2));
    ctx.fillStyle = `rgba(215,255,63,${(0.035 * drop * fl).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  }
}

function funkFg(ctx, c) {
  const { W, H, tSec, beat, u } = c;
  // sound rings at the bottom center
  ctx.save();
  const cx = W * 0.5;
  const cy = H * 0.58;
  for (let i = 0; i < 3; i++) {
    const phase = (tSec * 0.55 + i / 3) % 1;
    const r = Math.min(W, H) * (0.12 + phase * 0.5);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.strokeStyle = `rgba(255,79,163,${((1 - phase) * 0.26).toFixed(3)})`;
    ctx.lineWidth = Math.max(4, W * 0.006);
    ctx.stroke();
  }
  ctx.restore();
  // laser beams
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const sweep = Math.sin(beat * Math.PI * 0.5);
  const drawLaser = (x0, y0, x1, y1, col) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1 - 26, y1);
    ctx.lineTo(x1 + 26, y1);
    ctx.closePath();
    ctx.fill();
  };
  drawLaser(0, 0, W * (0.62 + 0.1 * sweep), H * 0.86, 'rgba(215,255,63,0.22)');
  drawLaser(W, 0, W * (0.38 - 0.1 * sweep), H * 0.86, 'rgba(56,214,255,0.2)');
  ctx.restore();
  // floating diamonds / notes
  [[0.14, 0.72, '#D7FF3F', 0], [0.86, 0.7, '#FF4FA3', 1], [0.24, 0.36, '#38D6FF', 2], [0.77, 0.3, '#D7FF3F', 3]].forEach(([px, py, col, i], k) => {
    const x = W * px + Math.sin(tSec * 1.1 + k * 1.7) * W * 0.025;
    const y = H * py + Math.cos(tSec * 0.9 + k) * H * 0.03;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tSec * (0.6 + k * 0.15) + k);
    star(ctx, 0, 0, Math.min(W, H) * 0.022, Math.min(W, H) * 0.008, col, INK, 4, 4, 0);
    ctx.restore();
  });
}

// ───────────────────────── 5. NOCTURNE ─────────────────────────

function drawNightWindow(ctx, x, y, w, h, tSec) {
  rr(ctx, x - 9, y - 9, w + 18, h + 18, 14);
  fillStroke(ctx, '#E8D7C2', INK, 6);
  rr(ctx, x, y, w, h, 6);
  fillStroke(ctx, '#081A38', INK, 5);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#040A1E');
  g.addColorStop(1, '#13305A');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  STARS.slice(0, 26).forEach((s, i) => {
    const sx = x + ((s.x * 1.3 + i * 0.07) % 1) * w;
    const sy = y + (s.y * 0.85) * h;
    const a = 0.35 + 0.65 * Math.abs(Math.sin(tSec * s.sp + s.p));
    circle(ctx, sx, sy, s.s * 0.85, `rgba(255,246,233,${a.toFixed(2)})`, null, 0);
  });
  // moon
  const mr = Math.min(w, h) * 0.16;
  glow(ctx, x + w * 0.7, y + h * 0.3, mr * 3.4, '200,220,255', 0.35);
  circle(ctx, x + w * 0.7, y + h * 0.3, mr, '#E7ECFF', INK, 4);
  circle(ctx, x + w * 0.66, y + h * 0.25, mr * 0.24, 'rgba(150,170,215,0.55)', null, 0);
  circle(ctx, x + w * 0.75, y + h * 0.36, mr * 0.16, 'rgba(150,170,215,0.45)', null, 0);
  // rooftops
  const seed = seeded(9300);
  let bx = x;
  while (bx < x + w) {
    const bw = w * (0.12 + seed() * 0.13);
    const bh = h * (0.15 + seed() * 0.18);
    ctx.fillStyle = '#0A1734';
    ctx.fillRect(bx, y + h - bh, bw, bh);
    ctx.fillStyle = 'rgba(255,216,120,0.6)';
    for (let k = 0; k < 3; k++) if (seed() > 0.4) ctx.fillRect(bx + 6 + k * 10, y + h - bh + 12 + (k % 2) * 10, 4, 5);
    bx += bw;
  }
  ctx.restore();
  rr(ctx, x + w / 2 - 4, y, 8, h, 2);
  fillStroke(ctx, '#E8D7C2', INK, 4);
  rr(ctx, x, y + h * 0.52 - 4, w, 8, 2);
  fillStroke(ctx, '#E8D7C2', INK, 4);
}

function drawFridge(ctx, fx, ftop, fw, fbottom, tSec) {
  const s = fw / 160;
  const hf = (fbottom - ftop) / s;
  ctx.save();
  ctx.translate(fx, ftop);
  ctx.scale(s, s);
  glow(ctx, 0, hf * 0.45, 260, '255,226,140', 0.34);
  // body
  rr(ctx, -66, 0, 132, hf, 15);
  fillStroke(ctx, '#8FA6C2', INK, 8);
  // inner cavity
  const ig = ctx.createLinearGradient(0, 8, 0, hf - 8);
  ig.addColorStop(0, '#FFFBE2');
  ig.addColorStop(1, '#FFD978');
  rr(ctx, -55, 12, 110, hf - 24, 9);
  fillStroke(ctx, ig, INK, 5.5);
  ctx.save();
  ctx.beginPath();
  ctx.rect(-55, 12, 110, hf - 24);
  ctx.clip();
  // shelves
  const shelfYs = [hf * 0.3, hf * 0.54, hf * 0.77];
  shelfYs.forEach((sy) => {
    rr(ctx, -55, sy, 110, 6, 2);
    fillStroke(ctx, '#FFFDF6', INK, 3);
  });
  // top shelf: the legendary leftover cake
  const cy = shelfYs[0] - 6;
  ellipse(ctx, -4, cy, 42, 10, '#FFF6E9', INK, 4);
  rr(ctx, -32, cy - 46, 58, 46, 10);
  fillStroke(ctx, '#FFB3CF', INK, 4.5);
  // cake slice missing (dark wedge)
  pathPoly(ctx, [[18, cy - 40], [32, cy - 8], [8, cy - 8]], '#FFE1EC', INK, 3.5);
  rr(ctx, -34, cy - 52, 62, 15, 7);
  fillStroke(ctx, '#FFF6E9', INK, 4);
  // drips
  [-20, 0, 16].forEach((dx) => {
    rr(ctx, dx - 4, cy - 44, 8, 12, 4);
    fillStroke(ctx, '#FFF6E9', INK, 3);
  });
  circle(ctx, -16, cy - 58, 6, '#E63946', INK, 3.5);
  circle(ctx, 6, cy - 60, 6, '#E63946', INK, 3.5);
  sparkle(ctx, 26, cy - 60, 9 + 3 * Math.sin(tSec * 4), '#FFE45C', 0.9, tSec);
  // second shelf: milk carton + glowing jar
  const sy2 = shelfYs[1] - 6;
  rr(ctx, -42, sy2 - 46, 30, 46, 4);
  fillStroke(ctx, '#E9F4FF', INK, 4);
  pathPoly(ctx, [[-42, sy2 - 46], [-34, sy2 - 60], [-20, sy2 - 60], [-12, sy2 - 46]], '#E9F4FF', INK, 4);
  rr(ctx, -34, sy2 - 34, 16, 14, 2);
  fillStroke(ctx, '#38D6FF', INK, 2.5);
  const jarGlow = 0.55 + 0.3 * Math.sin(tSec * 3);
  glow(ctx, 26, sy2 - 22, 44, '255,228,92', jarGlow * 0.6);
  rr(ctx, 8, sy2 - 40, 36, 40, 9);
  fillStroke(ctx, '#FFE45C', INK, 4);
  rr(ctx, 12, sy2 - 48, 28, 11, 4);
  fillStroke(ctx, '#8FA6C2', INK, 4);
  // bottom shelf: Tupperware
  const sy3 = shelfYs[2] - 6;
  rr(ctx, -40, sy3 - 26, 54, 26, 6);
  fillStroke(ctx, '#B69CFF', INK, 4);
  rr(ctx, -43, sy3 - 34, 60, 11, 4);
  fillStroke(ctx, '#D7C8FF', INK, 3.5);
  rr(ctx, 18, sy3 - 20, 26, 20, 6);
  fillStroke(ctx, '#8CE3D4', INK, 4);
  ctx.restore();
  // cold mist inside
  const fg2 = ctx.createLinearGradient(0, 12, 0, hf * 0.5);
  fg2.addColorStop(0, 'rgba(255,255,255,0.5)');
  fg2.addColorStop(1, 'rgba(255,255,255,0)');
  rr(ctx, -53, 14, 106, hf * 0.42, 8);
  ctx.fillStyle = fg2;
  ctx.fill();
  // open door, swung to the right
  ctx.save();
  ctx.translate(56, 12);
  ctx.rotate(-0.14 + 0.02 * Math.sin(tSec * 1.2));
  rr(ctx, 0, 0, 44, hf * 0.86, 11);
  fillStroke(ctx, '#B3C4D9', INK, 7);
  [[0.2, 0.3], [0.48, 0.42], [0.76, 0.34]].forEach(([py, pw]) => {
    rr(ctx, 8, hf * 0.86 * py, 28, hf * 0.86 * 0.11, 5);
    fillStroke(ctx, null, '#6D86A4', 4);
  });
  rr(ctx, 30, hf * 0.38, 7, hf * 0.16, 3.5);
  fillStroke(ctx, '#F1E7D7', INK, 3.5);
  ctx.restore();
  // top freezer handle
  rr(ctx, -58, 4, 116, 12, 5);
  fillStroke(ctx, '#C4D3E4', INK, 4.5);
  ctx.restore();
}

function nocturneBg(ctx, c) {
  const { W, H, tSec, beat, u } = c;
  const tall = c.mode === 'tall';
  fillBg(ctx, W, H, [[0, '#040818'], [0.6, '#0C1737'], [1, '#070A1B']]);

  // tiled backsplash
  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.strokeStyle = '#7FA8FF';
  ctx.lineWidth = 2.5;
  const ts = Math.max(42, W * 0.045);
  for (let y = H * 0.28; y < H * 0.68; y += ts) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  for (let x = 0; x < W; x += ts) {
    ctx.beginPath();
    ctx.moveTo(x, H * 0.28);
    ctx.lineTo(x, H * 0.68);
    ctx.stroke();
  }
  ctx.restore();

  // floor checker tiles
  const floorY = H * 0.69;
  const fg = ctx.createLinearGradient(0, floorY, 0, H);
  fg.addColorStop(0, '#101B3C');
  fg.addColorStop(1, '#060916');
  ctx.fillStyle = fg;
  ctx.fillRect(0, floorY, W, H - floorY);
  const cols = 8;
  const rows = 5;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      if ((r + col) % 2 === 0) continue;
      const r0 = r / rows;
      const r1 = (r + 1) / rows;
      const y0 = floorY + (H - floorY) * Math.pow(r0, 1.5);
      const y1 = floorY + (H - floorY) * Math.pow(r1, 1.5);
      const sp0 = W * (0.15 + 1.3 * Math.pow(r0, 1.15));
      const sp1 = W * (0.15 + 1.3 * Math.pow(r1, 1.15));
      ctx.fillStyle = 'rgba(140,165,255,0.07)';
      ctx.beginPath();
      ctx.moveTo(W / 2 + (col / cols - 0.5) * sp0, y0);
      ctx.lineTo(W / 2 + ((col + 1) / cols - 0.5) * sp0, y0);
      ctx.lineTo(W / 2 + ((col + 1) / cols - 0.5) * sp1, y1);
      ctx.lineTo(W / 2 + (col / cols - 0.5) * sp1, y1);
      ctx.closePath();
      ctx.fill();
    }
  }

  // window
  if (tall) drawNightWindow(ctx, W * 0.06, H * 0.085, W * 0.38, H * 0.105, tSec);
  else drawNightWindow(ctx, W * 0.055, H * 0.11, W * 0.23, H * 0.32, tSec);

  // burgundy curtains at the left edge
  ctx.fillStyle = '#5A1230';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  const curW = W * (tall ? 0.11 : 0.075);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(curW, 0);
  ctx.quadraticCurveTo(curW * 0.7, H * 0.16, curW * 0.95, H * 0.36);
  ctx.quadraticCurveTo(curW * 0.65, H * 0.4, curW * 0.7, H * 0.5);
  ctx.lineTo(0, H * 0.5);
  ctx.closePath();
  fillStroke(ctx, '#5A1230', INK, 6);
  ctx.beginPath();
  ctx.moveTo(curW * 0.25, 0);
  ctx.quadraticCurveTo(curW * 0.45, H * 0.2, curW * 0.34, H * 0.47);
  ctx.strokeStyle = 'rgba(255,140,170,0.22)';
  ctx.lineWidth = 7;
  ctx.stroke();

  // counter with microwave
  const counterTop = H * (tall ? 0.66 : 0.675);
  const cStart = tall ? 0 : W * 0.27;
  const cEnd = W * 0.71;
  ctx.fillStyle = '#152249';
  ctx.fillRect(cStart, counterTop, cEnd - cStart, H * 0.2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.strokeRect(cStart, counterTop, cEnd - cStart, H * 0.2);
  rr(ctx, cStart - 8, counterTop - 12, cEnd - cStart + 16, 20, 6);
  fillStroke(ctx, '#C7B299', INK, 6);
  // cabinet doors
  for (let i = 0; i < 3; i++) {
    const dw = (cEnd - cStart) / 3;
    rr(ctx, cStart + dw * i + 10, counterTop + 20, dw - 20, H * 0.13, 5);
    fillStroke(ctx, null, 'rgba(255,255,255,0.16)', 4);
    circle(ctx, cStart + dw * i + dw / 2, counterTop + 48, 5, '#C7B299', INK, 3);
  }
  // microwave at left of counter
  const mw = W * (tall ? 0.29 : 0.14);
  const mh = H * (tall ? 0.09 : 0.125);
  const mx = tall ? W * 0.02 : cStart + 14;
  const my = counterTop - mh - 12;
  rr(ctx, mx, my, mw, mh, 10);
  fillStroke(ctx, '#26335F', INK, 6);
  rr(ctx, mx + mw * 0.08, my + mh * 0.14, mw * 0.62, mh * 0.72, 6);
  fillStroke(ctx, '#0A1024', INK, 4.5);
  // glowing clock 3:07
  const blink = Math.sin(tSec * 2) > -0.6 ? 1 : 0.35;
  label(ctx, "3:07", mx + mw * 0.39, my + mh * 0.52, {
    size: mh * 0.5, weight: 800, fill: `rgba(95,240,255,${blink})`, align: 'center', font: FONT_BODY,
  });
  circle(ctx, mx + mw * 0.82, my + mh * 0.34, mh * 0.09, '#FFD84D', INK, 3);
  circle(ctx, mx + mw * 0.82, my + mh * 0.62, mh * 0.09, '#FF5C5C', INK, 3);

  // fridge on the right
  const fx = W * (tall ? 0.84 : 0.83);
  const fw = W * (tall ? 0.22 : 0.135);
  const ftop = H * (tall ? 0.24 : 0.17);
  const fbottom = H * (tall ? 0.63 : 0.77);
  drawFridge(ctx, fx, ftop, fw, fbottom, tSec);

  // fridge light beam across the room
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const ox = fx - fw * 0.42;
  const g = ctx.createLinearGradient(ox, ftop + (fbottom - ftop) * 0.4, W * 0.08, H * 0.8);
  g.addColorStop(0, 'rgba(255,232,150,0.4)');
  g.addColorStop(0.55, 'rgba(255,232,150,0.11)');
  g.addColorStop(1, 'rgba(255,232,150,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(ox, ftop + (fbottom - ftop) * 0.22);
  ctx.lineTo(W * -0.04, H * 0.44);
  ctx.lineTo(W * 0.1, H * 0.88);
  ctx.lineTo(ox, fbottom - (fbottom - ftop) * 0.06);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // dramatic spotlight from above
  const sp = ctx.createLinearGradient(W * 0.35, 0, W * 0.5, H * 0.8);
  sp.addColorStop(0, 'rgba(160,190,255,0.16)');
  sp.addColorStop(1, 'rgba(160,190,255,0)');
  ctx.fillStyle = sp;
  ctx.beginPath();
  ctx.moveTo(W * 0.3, 0);
  ctx.lineTo(W * 0.62, 0);
  ctx.lineTo(W * 0.86, H * 0.82);
  ctx.lineTo(W * 0.12, H * 0.82);
  ctx.closePath();
  ctx.fill();

  // floor reflection of the fridge glow
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const rg = ctx.createRadialGradient(fx - fw, H * 0.82, 0, fx - fw, H * 0.82, W * 0.36);
  rg.addColorStop(0, 'rgba(255,220,130,0.26)');
  rg.addColorStop(1, 'rgba(255,220,130,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, H * 0.68, W, H * 0.32);
  ctx.restore();

  // vignette
  const vg = ctx.createRadialGradient(W * 0.5, H * 0.46, Math.min(W, H) * 0.22, W * 0.5, H * 0.5, Math.max(W, H) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
}

function nocturneFg(ctx, c) {
  const { W, H, tSec, u } = c;
  const tall = c.mode === 'tall';
  const fx = W * (tall ? 0.84 : 0.83);
  const fw = W * (tall ? 0.22 : 0.135);
  // dust motes in the beam
  DUST.forEach((d, i) => {
    const bx = fx - fw * 0.46 - d.x * W * (0.42 + 0.1 * Math.sin(tSec * d.sp + d.p));
    const by = H * 0.32 + d.y * H * 0.46 + Math.sin(tSec * d.sp + d.p) * 14;
    const a = 0.16 + 0.28 * Math.abs(Math.sin(tSec * 0.8 + d.p));
    circle(ctx, bx, by, d.rad, `rgba(255,240,190,${a.toFixed(2)})`, null, 0);
  });
  // faint foreground beam
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const g = ctx.createLinearGradient(fx - fw * 0.5, H * 0.34, W * 0.1, H * 0.8);
  g.addColorStop(0, 'rgba(255,232,150,0.12)');
  g.addColorStop(1, 'rgba(255,232,150,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(fx - fw * 0.46, H * 0.25);
  ctx.lineTo(W * 0.0, H * 0.56);
  ctx.lineTo(W * 0.08, H * 0.9);
  ctx.lineTo(fx - fw * 0.46, H * 0.62);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ───────────────────────── 6. SAX ─────────────────────────

function drawSpeaker(ctx, cx, baseY, s, pulse, col) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(s, s);
  // stand
  capsule(ctx, 0, -76, 0, -18, 12, '#2A1638', INK, 5);
  ctx.beginPath();
  ctx.moveTo(-36, 0);
  ctx.lineTo(36, 0);
  ctx.moveTo(0, -18);
  ctx.lineTo(-32, 0);
  ctx.moveTo(0, -18);
  ctx.lineTo(32, 0);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.stroke();
  // cabinet
  rr(ctx, -56, -240, 112, 172, 14);
  fillStroke(ctx, '#2A1638', INK, 7);
  rr(ctx, -46, -230, 92, 152, 10);
  fillStroke(ctx, null, col, 4);
  // cones
  [[-104, 32, 1], [-168, 23, 0.9]].forEach(([cy, r, k], i) => {
    const rr2 = r * (1 + (pulse - 1) * k * 2.2);
    circle(ctx, 0, cy, r, '#160B24', INK, 6);
    circle(ctx, 0, cy, rr2 * 0.74, col, INK, 5);
    circle(ctx, 0, cy, rr2 * 0.36, '#160B24', INK, 4);
    circle(ctx, 0, cy, rr2 * 0.14, '#FFE45C', INK, 3);
  });
  ctx.restore();
}

function drawSkyline(ctx, W, horizon, tSec, tall) {
  // back layer
  let seed = seeded(6100);
  let x = -W * 0.02;
  while (x < W + 20) {
    const bw = W * (0.045 + seed() * 0.055);
    const bh = (tall ? 90 : 130) * (0.45 + seed() * 0.85);
    ctx.fillStyle = '#5B2170';
    ctx.fillRect(x, horizon - bh, bw + 2, bh + 4);
    x += bw;
  }
  // front layer with windows
  seed = seeded(6200);
  x = -W * 0.02;
  let bi = 0;
  while (x < W + 20) {
    const bw = W * (0.055 + seed() * 0.065);
    const bh = (tall ? 120 : 180) * (0.35 + seed() * 0.95);
    const col = bi % 3 === 0 ? '#260E3B' : '#2E1248';
    ctx.fillStyle = col;
    ctx.fillRect(x, horizon - bh, bw + 2, bh + 6);
    // roof bits
    if (seed() > 0.55) {
      ctx.fillRect(x + bw * 0.3, horizon - bh - 16, bw * 0.12, 16);
    }
    // windows
    const ws = Math.max(5, W * 0.006);
    for (let wy = horizon - bh + 16; wy < horizon - 14; wy += ws * 2.4) {
      for (let wx = x + ws * 1.3; wx < x + bw - ws * 1.6; wx += ws * 2.2) {
        if (seed() > 0.42) {
          const tw = 0.55 + 0.45 * Math.sin(tSec * 1.5 + bi + wx * 0.05);
          ctx.fillStyle = `rgba(255,220,130,${(0.35 + 0.45 * tw).toFixed(2)})`;
          ctx.fillRect(wx, wy, ws, ws * 1.25);
        }
      }
    }
    x += bw;
    bi++;
  }
}

function drawBillboard(ctx, W, H, tSec, u, tall, topText = 'GLORIA', subText = 'IN EXCELSIS DEO') {
  const cx = W * 0.5;
  const cy = H * (tall ? 0.165 : 0.235);
  const bw = W * (tall ? 0.82 : 0.46);
  const bh = H * (tall ? 0.072 : 0.165);
  const loud = 0.35 + 0.65 * u;
  const topStr = String(topText).toUpperCase();
  const subStr = String(subText).toUpperCase();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.012);
  glow(ctx, 0, 0, bw * 0.72, '255,190,90', 0.16 + 0.18 * loud);
  // supports
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(8, W * 0.008);
  ctx.lineCap = 'round';
  [-bw * 0.32, bw * 0.32].forEach((sx) => {
    ctx.beginPath();
    ctx.moveTo(sx, bh * 0.45);
    ctx.lineTo(sx + (sx > 0 ? 14 : -14), bh * 1.4);
    ctx.stroke();
  });
  rr(ctx, -bw / 2, -bh / 2, bw, bh, bh * 0.22);
  fillStroke(ctx, '#2A0F3A', INK, 7);
  rr(ctx, -bw / 2 + 10, -bh / 2 + 10, bw - 20, bh - 20, bh * 0.15);
  fillStroke(ctx, '#3D1550', '#FFB347', 4);
  // chasing bulbs
  const n = 20;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const per = 2 * (bw + bh) - 40;
    let d = t * per;
    let px;
    let py;
    const w2 = bw - 20;
    const h2 = bh - 20;
    const p = 2 * (w2 + h2);
    const dd = d % p;
    if (dd < w2) { px = -w2 / 2 + dd; py = -h2 / 2; }
    else if (dd < w2 + h2) { px = w2 / 2; py = -h2 / 2 + (dd - w2); }
    else if (dd < 2 * w2 + h2) { px = w2 / 2 - (dd - w2 - h2); py = h2 / 2; }
    else { px = -w2 / 2; py = h2 / 2 - (dd - 2 * w2 - h2); }
    const on = 0.35 + 0.65 * Math.abs(Math.sin(tSec * 4 + i * 0.9));
    circle(ctx, px, py, Math.max(4, bh * 0.035), `rgba(255,228,150,${(0.35 + 0.65 * on).toFixed(2)})`, INK, 3);
  }
  // lettering (auto-fits custom billboard text)
  const innerW = bw * 0.86;
  const s1 = fitFontSize(ctx, topStr, innerW, bh * 0.42, bh * 0.2, 800, FONT_DISPLAY);
  const s2 = fitFontSize(ctx, subStr, innerW * 0.94, bh * 0.225, bh * 0.13, 800, FONT_DISPLAY);
  ctx.save();
  ctx.shadowColor = 'rgba(255,120,80,0.85)';
  ctx.shadowBlur = 8 + 22 * loud;
  label(ctx, topStr, 0, -bh * 0.1, {
    size: s1, weight: 800, fill: '#FFE45C', align: 'center', font: FONT_DISPLAY, stroke: INK, strokeWidth: s1 * 0.14,
  });
  label(ctx, subStr, 0, bh * 0.24, {
    size: s2, weight: 800, fill: '#FF8FB5', align: 'center', font: FONT_DISPLAY, stroke: INK, strokeWidth: s2 * 0.16,
  });
  ctx.restore();
  ctx.restore();
}

function saxBg(ctx, c) {
  const { W, H, tSec, beat, u } = c;
  const tall = c.mode === 'tall';
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#1E0B3A');
  sky.addColorStop(0.34, '#621C5E');
  sky.addColorStop(0.6, '#D84556');
  sky.addColorStop(0.78, '#FFA14A');
  sky.addColorStop(1, '#3A1145');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // stars top
  STARS.slice(0, 30).forEach((s) => {
    const x = s.x * W;
    const y = s.y * H * 0.3;
    const a = 0.25 + 0.6 * Math.abs(Math.sin(tSec * s.sp + s.p));
    circle(ctx, x, y, s.s * 0.8, `rgba(255,246,233,${a.toFixed(2)})`, null, 0);
  });

  // sun
  const sunX = W * 0.5;
  const sunY = H * (tall ? 0.39 : 0.44);
  const sunR = Math.min(W, H) * (tall ? 0.23 : 0.25);
  const loud = 0.35 + 0.65 * u;
  glow(ctx, sunX, sunY, sunR * 2.3, '255,170,80', 0.32 + 0.12 * loud);
  ctx.save();
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, TAU);
  ctx.clip();
  const sg = ctx.createLinearGradient(0, sunY - sunR, 0, sunY + sunR);
  sg.addColorStop(0, '#FFF3A8');
  sg.addColorStop(0.45, '#FFC24A');
  sg.addColorStop(1, '#FF5A6E');
  ctx.fillStyle = sg;
  ctx.fillRect(sunX - sunR, sunY - sunR, sunR * 2, sunR * 2);
  // stripes cut by repainting sky gradient
  for (let i = 0; i < 5; i++) {
    const yy = sunY + sunR * (0.18 + i * 0.17);
    const hh = sunR * (0.035 + i * 0.022);
    ctx.fillStyle = sky;
    ctx.fillRect(sunX - sunR, yy, sunR * 2, hh);
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, TAU);
  ctx.strokeStyle = 'rgba(42,15,58,0.45)';
  ctx.lineWidth = 6;
  ctx.stroke();

  // clouds
  const drift = Math.sin(tSec * 0.25) * W * 0.015;
  [[0.12, 0.33, 1.25, '#FF8A8A', 0.4], [0.86, 0.4, 1.5, '#FFB37A', 0.35], [0.3, 0.5, 0.9, '#FFA0B8', 0.28], [0.72, 0.28, 0.85, '#FF9BB0', 0.26]].forEach(([px, py, sc, col, al]) => {
    const x = W * px + drift * (px < 0.5 ? 1 : -1);
    const y = H * py;
    const s = (Math.min(W, H) / 720) * sc * 1.5;
    ctx.save();
    ctx.globalAlpha = al;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x - 54 * s, y + 8 * s, 34 * s, 0, TAU);
    ctx.arc(x - 18 * s, y - 14 * s, 44 * s, 0, TAU);
    ctx.arc(x + 30 * s, y - 6 * s, 38 * s, 0, TAU);
    ctx.arc(x + 64 * s, y + 12 * s, 27 * s, 0, TAU);
    ctx.rect(x - 54 * s, y + 8 * s, 118 * s, 32 * s);
    ctx.fill();
    ctx.restore();
  });

  // birds
  for (let i = 0; i < 4; i++) {
    const bx = W * (0.18 + i * 0.19) + Math.sin(tSec * 0.6 + i) * 20;
    const by = H * (0.3 + 0.05 * Math.sin(i * 2.1)) + Math.cos(tSec * 0.8 + i) * 8;
    const ws = Math.max(7, W * 0.008);
    ctx.beginPath();
    ctx.moveTo(bx - ws, by - ws * 0.4);
    ctx.quadraticCurveTo(bx - ws * 0.3, by - ws * 0.9, bx, by);
    ctx.quadraticCurveTo(bx + ws * 0.3, by - ws * 0.9, bx + ws, by - ws * 0.4);
    ctx.strokeStyle = 'rgba(42,15,58,0.7)';
    ctx.lineWidth = Math.max(3, W * 0.003);
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  drawStringLights(ctx, W, tall ? H * 0.045 : H * 0.05, tSec, tall ? 11 : 16, tall ? 24 : 36);

  // skyline + parapet
  const horizon = H * (tall ? 0.64 : 0.655);
  drawSkyline(ctx, W, horizon, tSec, tall);
  // billboard sits behind the skyline top
  drawBillboard(ctx, W, H, tSec, u, tall, c.billboardTop, c.billboardSub);

  // rooftop parapet
  const parY = horizon - H * 0.01;
  rr(ctx, -10, parY, W + 20, H * 0.055, 6);
  fillStroke(ctx, '#3A124B', INK, 6);
  ctx.fillStyle = 'rgba(255,190,120,0.35)';
  ctx.fillRect(0, parY, W, Math.max(4, H * 0.007));
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 3;
  for (let x = W * 0.05; x < W; x += W * 0.12) {
    ctx.beginPath();
    ctx.moveTo(x, parY + 8);
    ctx.lineTo(x, parY + H * 0.05);
    ctx.stroke();
  }

  // rooftop floor
  const floorY = parY + H * 0.045;
  const fg = ctx.createLinearGradient(0, floorY, 0, H);
  fg.addColorStop(0, '#3A1148');
  fg.addColorStop(1, '#15061F');
  ctx.fillStyle = fg;
  ctx.fillRect(0, floorY, W, H - floorY);
  // rooftop tiles
  ctx.save();
  ctx.strokeStyle = 'rgba(255,180,120,0.14)';
  ctx.lineWidth = 3;
  for (let i = -6; i < 12; i++) {
    ctx.beginPath();
    ctx.moveTo(W * 0.5, floorY);
    ctx.lineTo(W * 0.5 + i * W * 0.16, H);
    ctx.stroke();
  }
  for (let j = 1; j < 5; j++) {
    const yy = floorY + (H - floorY) * Math.pow(j / 5, 1.5);
    ctx.beginPath();
    ctx.moveTo(0, yy);
    ctx.lineTo(W, yy);
    ctx.stroke();
  }
  ctx.restore();

  // speakers on the sides
  const pulse = 1 + 0.035 * Math.sin(beat * Math.PI * 2);
  if (!tall) {
    drawSpeaker(ctx, W * 0.065, H * 0.89, H * 0.0021, pulse, '#FF4F5E');
    drawSpeaker(ctx, W * 0.935, H * 0.89, H * 0.0021, pulse, '#2ED3C6');
  } else {
    drawSpeaker(ctx, W * 0.06, H * 0.72, H * 0.00125, pulse, '#FF4F5E');
    drawSpeaker(ctx, W * 0.94, H * 0.72, H * 0.00125, pulse, '#2ED3C6');
  }
}

function saxFg(ctx, c) {
  const { W, H, tSec, beat, u } = c;
  const tall = c.mode === 'tall';
  const cx = W * 0.5;
  const cy = H * (tall ? 0.56 : 0.64);
  const loud = 0.3 + 0.7 * u;
  // concentric sound rings
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const phase = (tSec * 0.42 + i / 4) % 1;
    const r = Math.min(W, H) * (0.08 + phase * 0.55);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.strokeStyle = `rgba(255,228,150,${((1 - phase) * 0.28 * loud).toFixed(3)})`;
    ctx.lineWidth = Math.max(4, W * 0.006);
    ctx.stroke();
  }
  ctx.restore();
  // floating notes
  for (let i = 0; i < 5; i++) {
    const ph = (tSec * 0.16 + i * 0.21) % 1;
    const side = i % 2 ? 1 : -1;
    const x = cx + side * W * (0.2 + 0.08 * Math.sin(i * 2.3 + tSec)) + Math.sin(tSec * 1.2 + i) * 22;
    const y = H * (0.72 - ph * 0.5) + Math.sin(tSec * 2 + i) * 10;
    musicNote(ctx, x, y, Math.min(W, H) * 0.035, i % 2 ? '#FFE45C' : '#FFF6E9', Math.sin(tSec * 1.3 + i) * 0.25, (1 - ph) * 0.85);
  }
  // golden sparkles as it gets louder
  for (let i = 0; i < 8; i++) {
    const a = tSec * 0.7 + i * 1.9;
    const r = Math.min(W, H) * (0.26 + 0.08 * Math.sin(i * 1.7));
    const x = cx + Math.cos(a) * r;
    const y = H * 0.54 + Math.sin(a * 1.3 + i) * H * 0.16;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(tSec * 3 + i * 2.1));
    sparkle(ctx, x, y, Math.min(W, H) * 0.014 * tw * (0.6 + loud), '#FFE9A8', 0.55 * tw, a);
  }
}

// ───────────────────────── exports ─────────────────────────

const BACKGROUNDS = { disco: discoBg, lastSlice: holidayBg, breakroom: officeBg, funk: funkBg, nocturne: nocturneBg, sax: saxBg };
const FOREGROUNDS = { disco: null, lastSlice: holidayFg, breakroom: officeFg, funk: funkFg, nocturne: nocturneFg, sax: saxFg };

export function drawSceneBackground(ctx, templateId, c) {
  (BACKGROUNDS[templateId] || discoBg)(ctx, c);
}

export function drawSceneForeground(ctx, templateId, c) {
  const fn = FOREGROUNDS[templateId];
  if (fn) fn(ctx, c);
}
