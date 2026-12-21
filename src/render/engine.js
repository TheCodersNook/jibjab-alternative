// Frame composition: background, cast, foreground, karaoke lyrics, badges, end card.
import {
  TAU, INK, CREAM, FONT_DISPLAY, FONT_BODY, clamp, smooth, easeOutBack, rr, fillStroke, circle,
  ellipse, star, sparkle, label, fitFontSize, wrapTextSimple,
} from './draw.js';
import { drawSceneBackground, drawSceneForeground } from './scenes.js';
import { drawCharacter } from './characters.js';

export const BPM_BY_TEMPLATE = { disco: 120, lastSlice: 120, breakroom: 120, funk: 130, nocturne: 80, sax: 120 };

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
  const { W, H, mode, template, images } = state;
  const u = clamp(uInput, 0, 1);
  const duration = state.duration || 24;
  const tSec = u * duration;
  const bpm = BPM_BY_TEMPLATE[template.id] || 120;
  const beat = (tSec * bpm) / 60;
  const tall = mode === 'tall';
  const sceneCtx = {
    W, H, mode, tall, square: mode === 'square', u, tSec, beat, template,
    to: state.to, from: state.from, ps: state.ps,
  };

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, W, H);

  drawSceneBackground(ctx, template.id, sceneCtx);

  // Draw back rows first, and center characters in front of outer ones.
  const ordered = computePositions(W, H, mode, template.castCount)
    .map((p, i) => ({ ...p, i }))
    .sort((a, b) => (a.footY - b.footY) || (Math.abs(b.x - W / 2) - Math.abs(a.x - W / 2)));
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
    });
  }

  drawSceneForeground(ctx, template.id, sceneCtx);
  drawOverlay(ctx, state, sceneCtx);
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
  ctx.fillText(`✦  MADE WITH JIBJAB ALTERNATIVE  ✦`, 0, ty + brandSize * 0.4);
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
