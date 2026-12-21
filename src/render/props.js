// Hand-held props for the cartoon cast.
import { TAU, INK, CREAM, rr, fillStroke, circle, ellipse, limb, capsule, sparkle } from './draw.js';

export function drawSax(ctx, { dy = 0, rot = 0, scale = 1, gold = '#FFC83D', accent = '#FFF2C4' } = {}) {
  ctx.save();
  ctx.translate(30, -140);
  ctx.translate(0, dy);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.translate(-30, 140);

  // Mouthpiece
  ctx.save();
  ctx.translate(38, -230);
  ctx.rotate(-0.55);
  rr(ctx, -15, -7, 26, 14, 6);
  fillStroke(ctx, '#2A1B2E', INK, 5);
  ctx.restore();

  // Neck + body tube
  limb(ctx, [[42, -226], [57, -210], [59, -188], [53, -152], [49, -120], [38, -94], [14, -84], [-2, -96]], 22, gold, INK, 6);

  // Body highlight
  ctx.save();
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(59, -196);
  ctx.lineTo(54, -160);
  ctx.stroke();
  ctx.restore();

  // Bell
  ctx.save();
  ctx.translate(-3, -97);
  ctx.rotate(-0.68);
  ctx.beginPath();
  ctx.moveTo(-10, 6);
  ctx.lineTo(10, 6);
  ctx.lineTo(36, -60);
  ctx.quadraticCurveTo(0, -75, -36, -60);
  ctx.closePath();
  fillStroke(ctx, gold, INK, 6);
  ellipse(ctx, 0, -60, 35, 12, '#59280F', INK, 6);
  ellipse(ctx, 0, -58, 23, 6, '#8C4A28');
  ctx.restore();

  // Keys and rods
  const keys = [[58, -186], [56, -170], [54, -154], [52, -138], [48, -122]];
  keys.forEach(([x, y], i) => {
    circle(ctx, x, y, 6.2, '#FFF3D0', INK, 4);
    if (i < keys.length - 1) {
      ctx.beginPath();
      ctx.moveTo(x - 2, y);
      ctx.lineTo(keys[i + 1][0] - 2, keys[i + 1][1]);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  });
  ctx.beginPath();
  ctx.moveTo(30, -118);
  ctx.quadraticCurveTo(65, -101, 57, -66);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.restore();
}

export function drawGift(ctx, x, y, { rot = 0, scale = 1, color = '#D7263D', ribbon = '#FFE45C' } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  rr(ctx, -30, -16, 60, 48, 6);
  fillStroke(ctx, color, INK, 5);
  rr(ctx, -35, -30, 70, 19, 5);
  fillStroke(ctx, color, INK, 5);
  rr(ctx, -7, -30, 14, 62, 2);
  fillStroke(ctx, ribbon, INK, 3.5);
  rr(ctx, -34, -4, 68, 8, 2);
  fillStroke(ctx, ribbon, INK, 3.5);
  ellipse(ctx, -16, -38, 17, 10, ribbon, INK, 5, -0.45);
  ellipse(ctx, 16, -38, 17, 10, ribbon, INK, 5, 0.45);
  circle(ctx, 0, -34, 7, ribbon, INK, 4);
  ctx.restore();
}

export function drawCakeSlice(ctx, x, y, { scale = 1, rot = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ellipse(ctx, 0, 22, 44, 12, '#FFF6E9', INK, 5);
  ellipse(ctx, 0, 20, 31, 7, '#E9D7C4');
  ctx.beginPath();
  ctx.moveTo(-30, 14);
  ctx.lineTo(-8, -34);
  ctx.lineTo(32, 6);
  ctx.quadraticCurveTo(12, 24, -30, 14);
  ctx.closePath();
  fillStroke(ctx, '#FFD9A0', INK, 5);
  ctx.beginPath();
  ctx.moveTo(-25, 6);
  ctx.quadraticCurveTo(4, 14, 30, 0);
  ctx.lineTo(32, 6);
  ctx.quadraticCurveTo(12, 24, -30, 14);
  ctx.closePath();
  fillStroke(ctx, '#FF8FB5', INK, 4);
  ctx.beginPath();
  ctx.moveTo(-8, -34);
  ctx.lineTo(-26, -28);
  ctx.quadraticCurveTo(-20, -8, 6, -4);
  ctx.quadraticCurveTo(18, -10, 18, -16);
  ctx.closePath();
  fillStroke(ctx, '#FFF6E9', INK, 4);
  circle(ctx, -4, -38, 9, '#FF4F5E', INK, 4);
  ctx.restore();
}

export function drawMug(ctx, x, y, { rot = 0, color = '#FFF6E9', accent = '#FF4FA3', steam = true } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  if (steam) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,246,233,0.75)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -34);
    ctx.bezierCurveTo(-16, -48, 8, -54, -2, -70);
    ctx.moveTo(12, -32);
    ctx.bezierCurveTo(0, -44, 22, -52, 12, -64);
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(28, 0, 15, -Math.PI * 0.45, Math.PI * 0.45);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.stroke();
  rr(ctx, -24, -24, 48, 50, 9);
  fillStroke(ctx, color, INK, 5);
  rr(ctx, -24, -4, 48, 12, 3);
  fillStroke(ctx, accent, INK, 3.5);
  ctx.restore();
}

export function drawFork(ctx, x, y, { rot = 0, scale = 1, color = '#DCE6F5' } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  // handle
  rr(ctx, -5, -8, 10, 72, 5);
  fillStroke(ctx, color, INK, 5);
  // neck
  ctx.beginPath();
  ctx.moveTo(-5, -8);
  ctx.lineTo(-5, -24);
  ctx.quadraticCurveTo(-20, -34, -18, -44);
  ctx.lineTo(-18, -74);
  ctx.lineTo(-10, -74);
  ctx.lineTo(-10, -46);
  ctx.lineTo(-4, -46);
  ctx.lineTo(-4, -76);
  ctx.lineTo(4, -76);
  ctx.lineTo(4, -46);
  ctx.lineTo(10, -46);
  ctx.lineTo(10, -74);
  ctx.lineTo(18, -74);
  ctx.lineTo(18, -44);
  ctx.quadraticCurveTo(20, -34, 5, -24);
  ctx.lineTo(5, -8);
  ctx.closePath();
  fillStroke(ctx, color, INK, 5);
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.lineTo(0, 52);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

export function drawSnare(ctx, x, y, { hit = 0, a = '#FFF6E9', b = '#FF4FA3' } = {}) {
  ctx.save();
  ctx.translate(x, y);
  // shell
  ctx.beginPath();
  ctx.moveTo(-48, -8);
  ctx.lineTo(-44, 26);
  ctx.quadraticCurveTo(0, 42, 44, 26);
  ctx.lineTo(48, -8);
  ctx.closePath();
  fillStroke(ctx, a, INK, 6);
  // stripes
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-48, -8);
  ctx.lineTo(-44, 26);
  ctx.quadraticCurveTo(0, 42, 44, 26);
  ctx.lineTo(48, -8);
  ctx.closePath();
  ctx.clip();
  [-22, 0, 22].forEach((sx) => {
    ctx.beginPath();
    ctx.moveTo(sx - 8, -14);
    ctx.lineTo(sx + 8, -14);
    ctx.lineTo(sx + 10, 42);
    ctx.lineTo(sx - 10, 42);
    ctx.closePath();
    ctx.fillStyle = b;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.stroke();
  });
  ctx.restore();
  // top
  ellipse(ctx, 0, -8, 48, 15, '#FFFDF6', INK, 6);
  ellipse(ctx, 0, -7, 36, 9, 'rgba(26,16,38,0.08)');
  // lugs
  [-30, 30].forEach((lx) => {
    rr(ctx, lx - 4, 2, 8, 22, 3);
    fillStroke(ctx, '#C7CCD8', INK, 3.5);
  });
  if (hit > 0.2) {
    sparkle(ctx, -58, -38, 12 * hit, '#FFE45C', hit);
    sparkle(ctx, 62, -30, 9 * hit, '#FFE45C', hit);
  }
  ctx.restore();
}

export function drawStick(ctx, x, y, rot = 0, len = 46) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  capsule(ctx, -len * 0.55, 0, len * 0.45, 0, 6, '#F1D7A6', INK, 4);
  ctx.restore();
}

export function drawSpoon(ctx, x, y, { rot = 0, scale = 1, color = '#D9A05B' } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  capsule(ctx, 0, 34, 0, -14, 8, color, INK, 5);
  ellipse(ctx, 0, -34, 17, 25, color, INK, 5);
  ellipse(ctx, -4, -40, 6, 10, 'rgba(255,255,255,0.32)');
  ctx.restore();
}

export function drawCowbellProp(ctx, x, y, { rot = 0, scale = 1, gold = '#FFE45C' } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  rr(ctx, -6, -42, 12, 24, 5);
  fillStroke(ctx, '#D8DDE8', INK, 4.5);
  ctx.beginPath();
  ctx.moveTo(-20, 22);
  ctx.lineTo(-14, -22);
  ctx.quadraticCurveTo(0, -30, 14, -22);
  ctx.lineTo(20, 22);
  ctx.quadraticCurveTo(0, 32, -20, 22);
  ctx.closePath();
  fillStroke(ctx, gold, INK, 5);
  ellipse(ctx, 0, 22, 18, 6, '#3A2615', INK, 4);
  ctx.beginPath();
  ctx.moveTo(-8, -16);
  ctx.lineTo(-11, 10);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

export function drawSaxophoneSparkles(ctx, x, y, t, color = '#FFE45C', n = 3, radius = 60) {
  for (let i = 0; i < n; i++) {
    const a = t * 1.8 + (i * TAU) / n;
    const px = x + Math.cos(a) * radius;
    const py = y + Math.sin(a * 1.3) * radius * 0.45;
    const s = 6 + 4 * Math.sin(t * 6 + i);
    sparkle(ctx, px, py, s, color, 0.9, a);
  }
}
