// Frame composition: background, cast, foreground, karaoke lyrics, badges, end card.
import {
  TAU, INK, CREAM, FONT_DISPLAY, FONT_BODY, clamp, smooth, easeOutBack, rr, fillStroke, circle,
  ellipse, star, sparkle, label, fitFontSize, wrapTextSimple,
} from './draw.js';
import { drawSceneBackground, drawSceneForeground } from './scenes.js';
import { drawCharacter } from './characters.js';
import {
  computePositions, computeCastShow, getCamera, getShowState, sceneFor,
  COMIC_BURSTS, FLOAT_EMOJI, TRAVEL_VEHICLES,
} from './choreo.js';

export { computePositions };
export const BPM_BY_TEMPLATE = { disco: 120, lastSlice: 120, breakroom: 120, funk: 130, nocturne: 80, sax: 120 };
const CONFETTI_COLORS = ['#FF4FA3', '#FFE45C', '#38D6FF', '#B7FF3C', '#FF8A3D', '#FFF6E9'];
const fract = (x) => x - Math.floor(x);

export function cleanName(value, fallback, max = 22) {
  const v = String(value ?? '').replace(/\s+/g, ' ').trim();
  return (v || fallback).slice(0, max);
}

export function cleanPS(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, 72);
}

export function personalText(str, names) {
  return String(str).replaceAll('{to}', names.to).replaceAll('{from}', names.from);
}

export function makeFrameState({ template, images, to, from, ps, format }) {
  return {
    template,
    images,
    to: cleanName(to, 'Bestie', 22),
    from: cleanName(from, 'Your Secret Santa', 24),
    ps: cleanPS(ps),
    W: format.width,
    H: format.height,
    mode: format.id === 'portrait' ? 'tall' : format.id === 'square' ? 'square' : 'wide',
    duration: 24,
  };
}

export function renderFrame(ctx, state, uInput) {
  const { W, H, mode, template } = state;
  const u = clamp(uInput, 0, 1);
  const duration = state.duration || 24;
  const tSec = u * duration;
  const bpm = BPM_BY_TEMPLATE[template.id] || 120;
  const beat = (tSec * bpm) / 60;
  const tall = mode === 'tall';
  const preview = !!state.preview;
  const show = getShowState(u);
  const VW = W * (tall ? 1.1 : 1.2);
  const VH = H * (tall ? 1.025 : 1.035);
  const sceneCtx = {
    W, H, mode, tall, square: mode === 'square', u, tSec, beat, template,
    to: state.to, from: state.from, ps: state.ps,
  };

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, W, H);

  if (show.transitioning) {
    // Travel wipe: the old set slides out left while the new set rolls in from the right.
    const p = show.p;
    drawScenePanel(ctx, state, sceneCtx, show.fromAct, 1, VW, VH, beat, tSec, u, -W * p);
    drawScenePanel(ctx, state, sceneCtx, show.toAct, 0, VW, VH, beat, tSec, u, W * (1 - p));
    drawTravelSeam(ctx, state, sceneCtx, show.toAct, p, preview);
  } else {
    drawScenePanel(ctx, state, sceneCtx, show.act, show.actU, VW, VH, beat, tSec, u, 0);
    if (!preview) drawSceneSign(ctx, state, sceneCtx, sceneFor(template.id, show.act), show.act);
    drawShowEffects(ctx, state, sceneCtx, show.act);
  }
  if (!preview) drawOverlay(ctx, state, sceneCtx);
  ctx.restore();
}

// Draws one complete set + cast + foreground inside a clipped, translated panel.
function drawScenePanel(ctx, state, baseCtx, act, actU, VW, VH, beat, tSec, u, offsetX) {
  const { W, H, mode, template, images } = state;
  const route = sceneFor(template.id, act);
  const cam = getCamera(act, actU, VW, VH, W, H, beat);
  const pc = {
    ...baseCtx,
    W: VW, H: VH, u, tSec, beat, to: state.to, from: state.from, ps: state.ps,
    ...route,
  };
  const cast = computeCastShow({
    templateId: template.id, count: template.castCount, W, H, mode,
    camX: cam.x, camY: cam.y, act, actU, beat,
  });
  // Back rows first, and center characters in front of outer ones.
  const ordered = cast.slice().sort((a, b) => (a.footY - b.footY) || (Math.abs(b.x - VW / 2) - Math.abs(a.x - VW / 2)));

  ctx.save();
  ctx.beginPath();
  ctx.rect(offsetX, 0, W, H);
  ctx.clip();
  ctx.translate(offsetX, 0);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawSceneBackground(ctx, route.set, pc);
  for (const p of ordered) {
    drawCharacter(ctx, {
      templateId: template.id,
      img: images[p.i] || null,
      x: p.x,
      footY: p.footY,
      scale: p.scale,
      beat,
      u,
      tSec,
      roleIndex: p.i,
      roleName: template.roles[p.i] || 'Special Guest',
      act,
      actU,
      accent: template.accent,
      motion: p.motion,
    });
  }
  drawSceneForeground(ctx, route.set, pc);
  ctx.restore();
  ctx.restore();
}

function drawTravelSeam(ctx, state, sc, toAct, p, preview = false) {
  const { W, H, template, mode } = state;
  const tall = mode === 'tall';
  const route = sceneFor(template.id, toAct);
  const x = W * (1 - p);
  const bw = Math.max(46, W * 0.05);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - bw / 2, 0, bw, H);
  ctx.clip();
  ctx.fillStyle = INK;
  ctx.fillRect(x - bw / 2, 0, bw, H);
  ctx.fillStyle = template.accent;
  ctx.fillRect(x - bw / 2, 0, 7, H);
  ctx.fillRect(x + bw / 2 - 7, 0, 7, H);
  ctx.strokeStyle = CREAM;
  ctx.lineWidth = Math.max(4, bw * 0.09);
  ctx.setLineDash([26, 24]);
  ctx.lineDashOffset = -p * 220;
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.lineTo(x, H);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Bouncing vehicle riding the seam.
  const bounce = Math.abs(Math.sin(p * Math.PI * 5)) * H * 0.014;
  const cy = H * (tall ? 0.4 : 0.36) - bounce;
  const rad = Math.max(34, Math.min(W, H) * 0.06);
  ctx.save();
  ctx.translate(x, cy);
  ctx.rotate(Math.sin(p * Math.PI * 6) * 0.08);
  circle(ctx, 0, 0, rad, CREAM, INK, 6);
  label(ctx, TRAVEL_VEHICLES[template.id] || '🚌', 2, 3, { size: rad * 1.15, align: 'center', font: FONT_BODY });
  ctx.restore();

  if (preview) return;

  // NEXT STOP banner, below the badges and above the cast.
  const text = `NEXT STOP: ${route.label.toUpperCase()}`;
  const maxW = W * (tall ? 0.8 : 0.5);
  const fs = fitFontSize(ctx, text, maxW - 36, tall ? 25 : Math.max(22, H * 0.038), 15, 800, FONT_DISPLAY);
  ctx.font = `800 ${fs}px ${FONT_DISPLAY}`;
  const tw = ctx.measureText(text).width + fs * 1.9;
  const bh = fs * 1.95;
  const by = H * (tall ? 0.165 : 0.148) + Math.sin(p * Math.PI) * 8;
  ctx.save();
  ctx.translate(W / 2, by);
  ctx.rotate(-0.025);
  rr(ctx, -tw / 2 + 5, -bh / 2 + 6, tw, bh, bh / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fill();
  rr(ctx, -tw / 2, -bh / 2, tw, bh, bh / 2);
  fillStroke(ctx, template.accent, INK, Math.max(4, fs * 0.16));
  label(ctx, text, 0, 1, { size: fs, weight: 800, fill: INK, align: 'center', font: FONT_DISPLAY });
  ctx.restore();
}

function drawSceneSign(ctx, state, sc, route, act) {
  const { W, H, mode, template } = state;
  const tall = mode === 'tall';
  const square = mode === 'square';
  const text = `${act + 1}/3 · ${route.label.toUpperCase()}`;
  const maxW = W * (tall ? 0.62 : square ? 0.34 : 0.28);
  const baseFs = tall ? 23 : Math.max(17, H * 0.032);
  const fs = fitFontSize(ctx, text, maxW - fsPad(baseFs), baseFs, 13, 800, FONT_DISPLAY);
  ctx.font = `800 ${fs}px ${FONT_DISPLAY}`;
  const tw = Math.min(maxW, ctx.measureText(text).width + fs * 2.5);
  const bh = fs * 1.9;
  const cx = W / 2;
  const cy = H * (tall ? 0.094 : 0.108) + Math.sin(sc.tSec * 1.8 + act) * 2;
  ctx.save();
  ctx.globalAlpha = 0.97;
  ctx.translate(cx, cy);
  ctx.rotate((act === 1 ? 1 : -1) * 0.012 + Math.sin(sc.tSec * 1.3 + act * 2) * 0.007);
  rr(ctx, -tw / 2 + 5, -bh / 2 + 6, tw, bh, bh / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fill();
  rr(ctx, -tw / 2, -bh / 2, tw, bh, bh / 2);
  fillStroke(ctx, CREAM, INK, Math.max(4, fs * 0.16));
  circle(ctx, -tw / 2 + bh * 0.5, 0, bh * 0.18, template.accent, INK, 2.5);
  label(ctx, text, bh * 0.2, 1, { size: fs, weight: 800, fill: INK, align: 'center', font: FONT_DISPLAY });
  ctx.restore();

  // Tiny comic caption under the stop sign (wide/square only, and skipped on the
  // rooftop set so it never covers the billboard lettering).
  if (!tall && route.sub && route.set !== 'sax') {
    const sub = String(route.sub).toUpperCase();
    const sfs = fitFontSize(ctx, sub, maxW * 0.95 - 24, Math.max(13, fs * 0.56), 10, 800, FONT_BODY);
    ctx.save();
    ctx.globalAlpha = 0.94;
    ctx.font = `800 ${sfs}px ${FONT_BODY}`;
    const sw = ctx.measureText(sub).width + sfs * 1.6;
    const sy = cy + bh / 2 + sfs * 1.35;
    ctx.translate(cx, sy);
    ctx.rotate(0.018 * (act === 1 ? -1 : 1));
    rr(ctx, -sw / 2, -sfs, sw, sfs * 2, sfs);
    fillStroke(ctx, 'rgba(14,8,28,0.78)', template.accent, 2);
    label(ctx, sub, 0, 1, { size: sfs, weight: 800, fill: CREAM, align: 'center', font: FONT_BODY });
    ctx.restore();
  }
}

function fsPad(fs) {
  return fs * 2.5;
}

function drawShowEffects(ctx, state, sc, act) {
  const { W, H, mode, template } = state;
  const tall = mode === 'tall';
  const { u, tSec } = sc;

  // Floating emoji drift upward through the whole show.
  if (u > 0.06) {
    const list = FLOAT_EMOJI[template.id] || FLOAT_EMOJI.disco;
    const count = tall ? 7 : 9;
    const fade = smooth(0, 1, (u - 0.06) / 0.05) * (u > 0.9 ? clamp((0.928 - u) / 0.028, 0, 1) : 1);
    if (fade > 0.01) {
      for (let k = 0; k < count; k++) {
        const speed = 0.03 + 0.012 * (k % 3);
        const prog = fract(tSec * speed + k * 0.173);
        const raw = fract(k * 0.381 + 0.07 * Math.sin(tSec * 0.5 + k));
        const x = W * (0.06 + 0.88 * raw);
        const y = H * (0.82 - prog * 0.68) + Math.sin(tSec * 2 + k) * H * 0.012;
        const edge = Math.min(1, Math.sin(Math.PI * prog) * 2.2);
        const size = H * (0.036 + 0.012 * (k % 3 === 0 ? 0 : 1)) * (tall ? 1.1 : 1);
        ctx.save();
        ctx.globalAlpha = 0.84 * fade * edge;
        ctx.translate(x, y);
        ctx.rotate(Math.sin(tSec * 1.6 + k * 1.7) * 0.38);
        label(ctx, list[k % list.length], 0, 0, { size, align: 'center', font: FONT_BODY });
        ctx.restore();
      }
    }
  }

  // Comic starburst call-outs.
  for (const b of COMIC_BURSTS[template.id] || []) {
    if (u >= b.start && u <= b.end) {
      drawComicBurst(ctx, state, b, (u - b.start) / (b.end - b.start), tSec);
    }
  }

  // Finale confetti shower.
  if (u > 0.845) drawFinaleConfetti(ctx, state, u, (u - 0.845) / 0.155);
}

function drawComicBurst(ctx, state, b, p, tSec) {
  const { W, H, mode, template } = state;
  const tall = mode === 'tall';
  const pop = p < 0.22 ? easeOutBack(p / 0.22) : 1;
  const fadeOut = p > 0.8 ? clamp((1 - p) / 0.2, 0, 1) : 1;
  const cx = W * (tall ? (b.x < 0.5 ? 0.3 : 0.7) : b.x);
  const cy = H * (b.y + (tall ? 0.07 : 0));
  const maxW = W * (tall ? 0.56 : 0.3);
  const baseFs = Math.min(H * 0.085, W * 0.062);
  const fs = fitFontSize(ctx, b.text, maxW - baseFs * 0.9, baseFs, 20, 800, FONT_DISPLAY);
  ctx.font = `800 ${fs}px ${FONT_DISPLAY}`;
  const tw = ctx.measureText(b.text).width;
  const bw = tw + fs * 1.1;
  const bh = fs * 1.5;
  ctx.save();
  ctx.globalAlpha = fadeOut;
  ctx.translate(cx, cy);
  ctx.rotate(b.rot + Math.sin(tSec * 6) * 0.025);
  ctx.scale(pop, pop * (1 + 0.06 * Math.sin(tSec * 14)));
  const spikes = 14;
  for (let pass = 0; pass < 2; pass++) {
    const inner = pass === 1;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (i / (spikes * 2)) * TAU - Math.PI / 2;
      const rad = (i % 2 === 0 ? 1 : 0.78) * (inner ? 0.84 : 1);
      const px = Math.cos(ang) * (bw / 2 + fs * 0.42) * rad;
      const py = Math.sin(ang) * (bh / 2 + fs * 0.5) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    if (inner) fillStroke(ctx, CREAM, null, 0);
    else fillStroke(ctx, template.accent, INK, Math.max(5, fs * 0.14));
  }
  label(ctx, b.text, 0, 2, { size: fs, weight: 800, fill: INK, align: 'center', font: FONT_DISPLAY });
  ctx.restore();
}

function drawFinaleConfetti(ctx, state, u, p) {
  const { W, H, mode } = state;
  const tall = mode === 'tall';
  const fade = smooth(0, 1, p * 6) * (u > 0.905 ? clamp((0.928 - u) / 0.028, 0, 1) : 1);
  if (fade <= 0.01) return;
  const count = tall ? 26 : 32;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const r1 = fract(Math.sin(i * 127.1 + 11.3) * 43758.5453);
    const r2 = fract(Math.sin(i * 269.5 + 3.7) * 24634.6345);
    const r3 = fract(Math.sin(i * 419.2 + 7.1) * 17341.123);
    const delay = r3 * 0.38;
    const q = clamp((p - delay) / (1 - delay));
    if (q <= 0) continue;
    const x = W * (0.03 + 0.94 * r1) + Math.sin(q * 9 + i) * W * 0.025;
    const y = H * (-0.06 + q * 1.02 * (0.72 + 0.3 * r2));
    const rot = q * (5 + r2 * 6) * (i % 2 ? 1 : -1) + i;
    const w = Math.max(7, W * 0.009 * (0.7 + r2 * 0.9));
    const h = w * (0.45 + 0.5 * Math.abs(Math.sin(q * 12 + i)));
    ctx.save();
    ctx.globalAlpha = 0.92 * fade;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }
  ctx.restore();
}

// ───────────────────────── overlay pieces ─────────────────────────

function drawBadges(ctx, state, sc) {
  const { W, H, mode, template, to } = state;
  const tall = mode === 'tall';
  const mx = Math.max(14, W * 0.024);
  const my = Math.max(14, H * 0.024);
  const baseFs = tall ? 21 : mode === 'square' ? 25 : 23;
  const padX = baseFs * 0.8;
  const padY = baseFs * 0.48;

  const leftText = `${template.emoji}  ${template.title}`;
  const lf = fitFontSize(ctx, leftText, W * (tall ? 0.52 : 0.46), baseFs, 13, 800, FONT_DISPLAY);
  ctx.font = `800 ${lf}px ${FONT_DISPLAY}`;
  const lw = ctx.measureText(leftText).width + padX * 2;
  const ph = lf + padY * 2;

  rr(ctx, mx, my, lw, ph, ph / 2);
  fillStroke(ctx, 'rgba(14,8,28,0.76)', 'rgba(255,246,233,0.3)', 2);
  label(ctx, leftText, mx + padX, my + ph / 2 + 1, { size: lf, weight: 800, fill: CREAM, font: FONT_DISPLAY });

  const rightText = `★ Starring ${to}`;
  const rf = fitFontSize(ctx, rightText, W * (tall ? 0.42 : 0.34), baseFs, 12, 800, FONT_DISPLAY);
  ctx.font = `800 ${rf}px ${FONT_DISPLAY}`;
  const rw = ctx.measureText(rightText).width + padX * 2;
  const rh = rf + padY * 2;
  let rx = W - mx - rw;
  let ry = my;
  if (mx + lw + 10 > rx) {
    ry = my + ph + 8;
    rx = W - mx - rw;
  }
  rr(ctx, rx, ry, rw, rh, rh / 2);
  fillStroke(ctx, template.accent, INK, 3);
  label(ctx, rightText, rx + rw / 2, ry + rh / 2 + 1, { size: rf, weight: 800, fill: INK, align: 'center', font: FONT_DISPLAY });
}

function layoutLyric(ctx, text, maxWidth, baseSize, minRatio = 0.62) {
  const wordsCount = text.split(/\s+/).filter(Boolean).length;
  let size = baseSize;
  let lines = [text];
  for (; size >= baseSize * minRatio; size -= 2) {
    ctx.font = `800 ${size}px ${FONT_DISPLAY}`;
    const test = wrapTextSimple(ctx, text, maxWidth, 2);
    const covered = test.join(' ').split(/\s+/).filter(Boolean).length === wordsCount;
    const fits = test.every((l) => ctx.measureText(l).width <= maxWidth + 1);
    lines = test;
    if (covered && fits) break;
  }
  return { size, lines: lines.length ? lines : [text] };
}

function drawKaraoke(ctx, state, sc) {
  const { W, H, mode, template, to, from, ps } = state;
  const tall = mode === 'tall';
  const lines = template.lines;
  let lineIdx = 0;
  let lineProgress = 0;
  if (sc.u >= lines[0].at) {
    for (let i = 0; i < lines.length; i++) {
      if (sc.u >= lines[i].at) {
        lineIdx = i;
        lineProgress = clamp((sc.u - lines[i].at) / (lines[i].end - lines[i].at));
      }
    }
  }
  const line = lines[lineIdx];
  const text = personalText(line.text, { to, from });

  // Bottom readability gradient
  const gTop = H * (tall ? 0.74 : 0.69);
  const g = ctx.createLinearGradient(0, gTop, 0, H);
  g.addColorStop(0, 'rgba(8,4,18,0)');
  g.addColorStop(0.4, 'rgba(8,4,18,0.46)');
  g.addColorStop(0.72, 'rgba(8,4,18,0.84)');
  g.addColorStop(1, 'rgba(5,2,12,0.96)');
  ctx.fillStyle = g;
  ctx.fillRect(0, gTop, W, H - gTop);

  // Decorative glow bar behind the lyric line
  const centerY = H * (tall ? 0.892 : 0.874);
  const baseSize = tall ? 45 : mode === 'square' ? 55 : 51;
  const maxWidth = W * (tall ? 0.87 : 0.82);
  const { size, lines: wrapped } = layoutLyric(ctx, text, maxWidth, baseSize);
  const lineH = size * 1.1;
  const allWords = text.split(/\s+/).filter(Boolean);
  const wordsCount = allWords.length;

  // soft plate behind the words
  ctx.save();
  ctx.font = `800 ${size}px ${FONT_DISPLAY}`;
  let wi = 0;
  const laid = wrapped.map((lineText) => {
    const ws = lineText.split(/\s+/).filter(Boolean);
    const widths = ws.map((w) => ctx.measureText(w).width);
    const space = ctx.measureText(' ').width;
    const total = widths.reduce((a, b) => a + b, 0) + space * (ws.length - 1);
    let x = W / 2 - total / 2;
    const items = ws.map((w, k) => {
      const wsT = (wi / wordsCount) * 0.9;
      const weT = ((wi + 1) / wordsCount) * 0.9;
      const item = { w, x, wsT, weT };
      x += widths[k] + space;
      wi++;
      return item;
    });
    return { y: centerY + 0, items, total };
  });

  const nLines = laid.length;
  laid.forEach((L, i) => {
    L.y = centerY + (i - (nLines - 1) / 2) * lineH;
    for (const it of L.items) {
      const p = clamp((lineProgress - it.wsT) / (it.weT - it.wsT));
      it.sung = lineProgress >= it.weT;
      it.current = lineProgress >= it.wsT && lineProgress < it.weT;
      it.bob = it.current ? -Math.sin(p * Math.PI) * size * 0.09 : 0;
    }
  });

  // outline pass
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(11,6,24,0.96)';
  ctx.lineWidth = size * 0.21;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  laid.forEach((L) => {
    L.items.forEach((it) => ctx.strokeText(it.w, it.x, L.y + it.bob + size * 0.045));
  });
  // fill pass
  laid.forEach((L) => {
    L.items.forEach((it) => {
      ctx.fillStyle = it.sung ? '#FFE45C' : it.current ? '#FFFFFF' : 'rgba(255,246,233,0.86)';
      ctx.fillText(it.w, it.x, L.y + it.bob);
    });
  });
  ctx.restore();

  // progress bar
  const margin = tall ? H * 0.03 : H * 0.032;
  const barW = Math.min(W * (tall ? 0.42 : 0.24), 420);
  const barH = Math.max(5, H * 0.007);
  const barX = W / 2 - barW / 2;
  const barY = H - margin - barH;
  rr(ctx, barX, barY, barW, barH, barH / 2);
  fillStroke(ctx, 'rgba(255,246,233,0.2)', null, 0);
  const fillW = Math.max(barH, barW * clamp(sc.u / 0.925));
  rr(ctx, barX, barY, fillW, barH, barH / 2);
  fillStroke(ctx, template.accent, null, 0);
  // small star at the playhead
  const tw = 0.75 + 0.25 * Math.sin(sc.tSec * 6);
  star(ctx, barX + fillW, barY + barH / 2, barH * 1.5 * tw, barH * 0.7 * tw, CREAM, INK, 3, 5, -Math.PI / 2);

  // line counter dots
  const dotY = barY - Math.max(16, H * 0.026);
  const dotGap = Math.max(11, W * 0.012);
  lines.forEach((_, i) => {
    const active = i === lineIdx && sc.u < 0.925;
    const done = sc.u >= lines[i].end;
    circle(ctx, W / 2 + (i - (lines.length - 1) / 2) * dotGap, dotY, active ? 5 : 3.2, active ? template.accent : done ? CREAM : 'rgba(255,246,233,0.3)', active ? CREAM : null, active ? 2 : 0);
  });
}

function drawEndCard(ctx, state, sc) {
  const { W, H, mode, template, to, from, ps } = state;
  const tall = mode === 'tall';
  const p = clamp((sc.u - 0.922) / 0.04);
  if (p <= 0) return;
  const pop = easeOutBack(p);

  const endText = template.endLine.replaceAll('{from}', from).replaceAll('{to}', to);
  const cardW = W * (tall ? 0.87 : mode === 'square' ? 0.8 : 0.64);
  const padX = cardW * 0.065;
  const maxW = cardW - padX * 2;
  const baseSize = tall ? 36 : mode === 'square' ? 46 : 42;

  let size = baseSize;
  let endLines = [endText];
  const wordsCount = endText.split(/\s+/).length;
  for (; size >= baseSize * 0.66; size -= 2) {
    ctx.font = `800 ${size}px ${FONT_DISPLAY}`;
    const test = wrapTextSimple(ctx, endText, maxW, 2);
    const covered = test.join(' ').split(/\s+/).length === wordsCount;
    const fits = test.every((l) => ctx.measureText(l).width <= maxW + 1);
    endLines = test;
    if (covered && fits) break;
  }
  const lineH = size * 1.08;

  let psSize = Math.max(19, Math.round(size * 0.52));
  let psLines = [];
  if (ps) {
    const psText = `P.S. ${ps}`;
    const psWords = psText.split(/\s+/).length;
    for (; psSize >= 16; psSize -= 1) {
      ctx.font = `500 ${psSize}px ${FONT_BODY}`;
      const test = wrapTextSimple(ctx, psText, maxW, 2);
      const covered = test.join(' ').split(/\s+/).length === psWords;
      const fits = test.every((l) => ctx.measureText(l).width <= maxW + 1);
      psLines = test;
      if (covered && fits) break;
    }
  }
  const psLH = psSize * 1.3;
  const brandSize = tall ? 15 : 17;
  const padY = Math.max(tall ? 42 : 38, size * 0.9);
  const gapPS = psLines.length ? psLH * psLines.length + 12 : 0;
  const brandBlock = 12 + brandSize;
  const cardH = padY * 2 + lineH * endLines.length + gapPS + brandBlock;
  const margin = tall ? H * 0.03 : H * 0.032;
  const cy = H - margin - cardH / 2;

  ctx.save();
  // Fade the card in quickly so the karaoke line behind it never bleeds through.
  ctx.globalAlpha = clamp(p * 6, 0, 1);
  ctx.translate(W / 2, cy);
  ctx.rotate(-0.012 + Math.sin(sc.tSec * 1.6) * 0.004);
  ctx.scale(0.9 + 0.1 * pop, 0.9 + 0.1 * pop);

  // shadow + card
  rr(ctx, -cardW / 2 + 10, -cardH / 2 + 12, cardW, cardH, 26);
  fillStroke(ctx, 'rgba(0,0,0,0.35)', null, 0);
  rr(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 26);
  fillStroke(ctx, CREAM, INK, 7);
  rr(ctx, -cardW / 2 + 11, -cardH / 2 + 11, cardW - 22, cardH - 22, 18);
  fillStroke(ctx, null, template.accent, 3.5);

  // top tag
  rr(ctx, -64, -cardH / 2 - 17, 128, 32, 16);
  fillStroke(ctx, template.accent, INK, 5);
  label(ctx, "THAT'S A WRAP", 0, -cardH / 2 - 1, { size: 14, weight: 800, fill: INK, align: 'center', font: FONT_DISPLAY });

  // sticker badge
  ctx.save();
  ctx.translate(-cardW / 2 + 12, -cardH / 2 + 10);
  ctx.rotate(-0.2 + Math.sin(sc.tSec * 3) * 0.04);
  circle(ctx, 0, 0, tall ? 32 : 36, template.accent, INK, 6);
  label(ctx, template.emoji, 0, 2, { size: tall ? 30 : 34, align: 'center', font: FONT_BODY });
  ctx.restore();

  // message
  let ty = -cardH / 2 + padY + lineH * 0.45;
  ctx.font = `800 ${size}px ${FONT_DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  endLines.forEach((l) => {
    ctx.fillText(l, 0, ty);
    ty += lineH;
  });
  if (psLines.length) {
    ty += 2;
    ctx.font = `500 ${psSize}px ${FONT_BODY}`;
    ctx.fillStyle = '#3A2A55';
    psLines.forEach((l) => {
      ctx.fillText(l, 0, ty + psSize * 0.32);
      ty += psLH;
    });
    ty += 10;
  } else {
    ty += 4;
  }

  // brand line
  ty += 8;
  ctx.font = `700 ${brandSize}px ${FONT_BODY}`;
  ctx.fillStyle = '#6C5580';
  ctx.fillText(`✦  MADE WITH CAROLCREW  ✦`, 0, ty + brandSize * 0.4);
  ctx.restore();
}

function drawOverlay(ctx, state, sc) {
  drawBadges(ctx, state, sc);
  if (sc.u >= 0.922) {
    // still paint the dark lower gradient + progress bar behind the end card
    const { W, H, mode } = state;
    const tall = mode === 'tall';
    const gTop = H * (tall ? 0.74 : 0.69);
    const g = ctx.createLinearGradient(0, gTop, 0, H);
    g.addColorStop(0, 'rgba(8,4,18,0)');
    g.addColorStop(0.4, 'rgba(8,4,18,0.46)');
    g.addColorStop(0.72, 'rgba(8,4,18,0.84)');
    g.addColorStop(1, 'rgba(5,2,12,0.96)');
    ctx.fillStyle = g;
    ctx.fillRect(0, gTop, W, H - gTop);
  }
  drawKaraoke(ctx, state, sc);
  drawEndCard(ctx, state, sc);
}
