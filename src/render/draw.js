// Shared 2D drawing helpers for the cartoon renderer.
export const TAU = Math.PI * 2;
export const INK = '#1A1026';
export const CREAM = '#FFF6E9';
export const FONT_DISPLAY = '"Bricolage Grotesque", "Arial Black", "Helvetica Neue", sans-serif';
export const FONT_BODY = '"Space Grotesk", "Trebuchet MS", sans-serif';

export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeOutBack = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = clamp(t);
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(Math.abs(r), Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function fillStroke(ctx, fill, stroke = INK, lw = 6) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke && lw > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

export function circle(ctx, x, y, r, fill, stroke = INK, lw = 6) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  fillStroke(ctx, fill, stroke, lw);
}

export function ellipse(ctx, x, y, rx, ry, fill, stroke = null, lw = 0, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  fillStroke(ctx, fill, stroke, lw);
}

export function pathPoly(ctx, pts, fill, stroke = INK, lw = 6, close = true) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  if (close) ctx.closePath();
  fillStroke(ctx, fill, stroke, lw);
}

export function starPath(ctx, cx, cy, r1, r2, n = 5, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? r1 : r2;
    const a = rot + (i * Math.PI) / n;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export function star(ctx, cx, cy, r1, r2, fill, stroke = INK, lw = 5, n = 5, rot = -Math.PI / 2) {
  starPath(ctx, cx, cy, r1, r2, n, rot);
  fillStroke(ctx, fill, stroke, lw);
}

export function sparkle(ctx, x, y, r, color = '#FFF6E9', alpha = 1, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha *= alpha;
  starPath(ctx, 0, 0, r, r * 0.22, 4, 0);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

export function heart(ctx, cx, cy, s, fill, stroke = INK, lw = 5, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, s * 0.86);
  ctx.bezierCurveTo(-s * 1.25, s * 0.08, -s * 0.9, -s * 0.82, 0, -s * 0.24);
  ctx.bezierCurveTo(s * 0.9, -s * 0.82, s * 1.25, s * 0.08, 0, s * 0.86);
  ctx.closePath();
  fillStroke(ctx, fill, stroke, lw);
  ctx.restore();
}

export function cloud(ctx, x, y, s, fill, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;
  ctx.beginPath();
  ctx.arc(-54, 8, 34, 0, TAU);
  ctx.arc(-18, -14, 44, 0, TAU);
  ctx.arc(30, -6, 38, 0, TAU);
  ctx.arc(64, 12, 27, 0, TAU);
  ctx.rect(-54, 8, 118, 32);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

export function drawImgCover(ctx, img, x, y, w, h, zoom = 1) {
  if (!img || !img.width) {
    ctx.fillStyle = '#3B2A63';
    ctx.fillRect(x, y, w, h);
    return;
  }
  const scale = Math.max(w / img.width, h / img.height) * zoom;
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

export function capsule(ctx, x1, y1, x2, y2, width, color, outline = INK, ow = 6) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  if (outline && ow > 0) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = width + ow * 2;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function limb(ctx, pts, width, color, outline = INK, ow = 6) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  if (outline && ow > 0) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = width + ow * 2;
    ctx.stroke();
  }
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

// Two-bone arm IK. Returns elbow and clamped hand positions.
export function solveArm(sx, sy, hx, hy, l1 = 50, l2 = 50, bendDir = 1) {
  let dx = hx - sx;
  let dy = hy - sy;
  let d = Math.hypot(dx, dy);
  const maxD = l1 + l2 - 1;
  if (d > maxD) {
    dx *= maxD / d;
    dy *= maxD / d;
    d = maxD;
  }
  d = Math.max(d, 6);
  const ux = dx / d;
  const uy = dy / d;
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return {
    elbow: [sx + ux * a - uy * h * bendDir, sy + uy * a + ux * h * bendDir],
    hand: [sx + dx, sy + dy],
  };
}

export function wrapWords(ctx, text, maxWidth, maxLines = 2) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width <= maxWidth || !line) {
      line = test;
    } else {
      lines.push(line);
      line = w;
      if (lines.length === maxLines) break;
    }
  }
  if (lines.length < maxLines && line) lines.push(line);
  return lines;
}

export function wrapTextSimple(ctx, text, maxWidth, maxLines = 3) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width <= maxWidth || !line) {
      line = test;
    } else {
      lines.push(line);
      line = w;
      if (lines.length === maxLines) break;
    }
  }
  if (lines.length < maxLines && line) lines.push(line);
  return lines;
}

export function label(ctx, str, x, y, opt = {}) {
  const {
    size = 20, weight = 700, fill = CREAM, align = 'left', baseline = 'middle',
    stroke = null, strokeWidth = 0, font = FONT_BODY, alpha = 1, shadow = null,
  } = opt;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (shadow) {
    ctx.fillStyle = shadow.color || 'rgba(0,0,0,0.45)';
    ctx.fillText(str, x + shadow.x, y + shadow.y);
  }
  if (stroke && strokeWidth) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = strokeWidth;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function fitFontSize(ctx, text, maxWidth, baseSize, minSize, weight = 800, font = FONT_DISPLAY) {
  let size = baseSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${font}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  }
  return size;
}

export function ensureFonts() {
  if (typeof document === 'undefined' || !document.fonts) return Promise.resolve();
  const loads = [
    document.fonts.load('800 48px "Bricolage Grotesque"'),
    document.fonts.load('700 24px "Space Grotesk"'),
  ];
  return Promise.allSettled(loads);
}
