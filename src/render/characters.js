// Cartoon bodies, outfits, hats, poses, and photo faces.
import {
  TAU, INK, CREAM, FONT_DISPLAY, smooth, clamp, rr, fillStroke, circle, ellipse, pathPoly,
  star, sparkle, limb, solveArm, label, drawImgCover,
} from './draw.js';
import {
  drawSax, drawGift, drawCakeSlice, drawMug, drawFork, drawSnare, drawStick, drawSpoon, drawCowbellProp,
} from './props.js';

const HEAD_Y = -266;
const HEAD_R = 61;

// ───────────────────────── shared pieces ─────────────────────────

function withBody(ctx, c, bounce, tilt, sway, fn) {
  const m = c.motion || {};
  const jump = m.jump || 0;
  const spin = m.spin || 0;
  const sq = m.squash || 0;
  const dx = m.dx || 0;
  const mt = m.tilt || 0;
  ctx.save();
  ctx.translate(c.x, c.footY);
  const shrink = Math.min(0.45, jump / 520);
  ellipse(ctx, 0, 3, 86 * (1 - shrink * 0.5), Math.max(7, 15 * (1 - shrink)), `rgba(8,4,20,${(0.28 - shrink * 0.13).toFixed(3)})`);
  ctx.translate(0, -jump);
  // Little speed arcs while a character spins.
  if (Math.abs(spin) > 0.18) {
    const prog = Math.min(1, Math.abs(spin) / TAU);
    ctx.save();
    ctx.translate(0, -108);
    ctx.globalAlpha = 0.55 * Math.sin(Math.PI * prog);
    ctx.strokeStyle = c.accent || '#FFE45C';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const radius = 84 + i * 14;
      const a0 = spin * 1.15 + i * 1.3;
      ctx.beginPath();
      ctx.arc(0, 0, radius, a0, a0 + 0.55);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.scale(c.scale * (1 + sq), c.scale * (1 - sq));
  ctx.translate(0, -106);
  ctx.rotate(spin);
  ctx.translate(0, 106);
  ctx.translate(sway + dx, -bounce);
  ctx.translate(0, -105);
  ctx.rotate(tilt + mt);
  ctx.translate(0, 105);
  fn();
  ctx.restore();
}

function drawFace(ctx, img, ring = CREAM, cy = HEAD_Y, r = HEAD_R) {
  circle(ctx, 0, cy, r + 7, ring, INK, 7);
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, cy, r, 0, TAU);
  ctx.clip();
  drawImgCover(ctx, img, -r, cy - r, r * 2, r * 2);
  const lg = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  lg.addColorStop(0, 'rgba(255,255,255,0.16)');
  lg.addColorStop(0.45, 'rgba(255,255,255,0)');
  lg.addColorStop(1, 'rgba(10,4,26,0.24)');
  ctx.fillStyle = lg;
  ctx.fillRect(-r, cy - r, r * 2, r * 2);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(0, cy, r, 0, TAU);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, cy, r - 7, Math.PI * 1.06, Math.PI * 1.42);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawTorsoShape(ctx, color, { topHalf = 52, waistHalf = 43, top = -204, bottom = -88, lw = 6 } = {}) {
  ctx.beginPath();
  ctx.moveTo(-topHalf, top + 16);
  ctx.quadraticCurveTo(-topHalf, top, -topHalf + 18, top);
  ctx.lineTo(topHalf - 18, top);
  ctx.quadraticCurveTo(topHalf, top, topHalf, top + 16);
  ctx.lineTo(waistHalf, bottom - 12);
  ctx.quadraticCurveTo(waistHalf, bottom, waistHalf - 14, bottom);
  ctx.lineTo(-waistHalf + 14, bottom);
  ctx.quadraticCurveTo(-waistHalf, bottom, -waistHalf, bottom - 12);
  ctx.closePath();
  fillStroke(ctx, color, INK, lw);
}

function drawShoe(ctx, x, y, dir, opt = {}) {
  const { upper = CREAM, sole = INK, accent = '#FF4FA3', style = 'sneaker' } = opt;
  ctx.save();
  ctx.translate(x, y);
  if (dir < 0) ctx.scale(-1, 1);

  if (style === 'platform') {
    rr(ctx, -24, -20, 52, 22, 10);
    fillStroke(ctx, upper, INK, 6);
    rr(ctx, -27, -2, 66, 12, 5);
    fillStroke(ctx, accent, INK, 5);
    rr(ctx, -29, 6, 70, 8, 3);
    fillStroke(ctx, sole, INK, 4.5);
    circle(ctx, 18, -10, 4, accent, INK, 3);
  } else if (style === 'dress') {
    ctx.beginPath();
    ctx.moveTo(-22, -22);
    ctx.quadraticCurveTo(0, -34, 22, -24);
    ctx.quadraticCurveTo(42, -20, 52, -10);
    ctx.quadraticCurveTo(58, 0, 42, 2);
    ctx.lineTo(-22, 2);
    ctx.quadraticCurveTo(-30, -8, -22, -22);
    ctx.closePath();
    fillStroke(ctx, upper, INK, 6);
    ctx.beginPath();
    ctx.moveTo(-22, -2);
    ctx.quadraticCurveTo(10, 6, 50, -4);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();
  } else if (style === 'elf') {
    ctx.beginPath();
    ctx.moveTo(-22, -24);
    ctx.quadraticCurveTo(4, -34, 26, -22);
    ctx.quadraticCurveTo(46, -26, 60, -48);
    ctx.quadraticCurveTo(68, -34, 50, -12);
    ctx.quadraticCurveTo(42, 2, 18, 2);
    ctx.lineTo(-24, 2);
    ctx.quadraticCurveTo(-30, -10, -22, -24);
    ctx.closePath();
    fillStroke(ctx, upper, INK, 6);
    circle(ctx, 60, -48, 7, '#FFE45C', INK, 4);
    rr(ctx, -25, 0, 62, 7, 3);
    fillStroke(ctx, sole, INK, 4);
  } else if (style === 'chunky') {
    rr(ctx, -26, -28, 60, 28, 13);
    fillStroke(ctx, upper, INK, 6);
    rr(ctx, -30, -9, 74, 15, 7);
    fillStroke(ctx, sole, INK, 5);
    rr(ctx, -26, -4, 16, 7, 3);
    fillStroke(ctx, accent, INK, 3.5);
    ctx.beginPath();
    ctx.arc(20, -10, 16, -Math.PI / 2, Math.PI / 2);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.stroke();
    [0, 1, 2].forEach((i) => {
      ctx.beginPath();
      ctx.moveTo(-8 + i * 8, -24 + i * 5);
      ctx.lineTo(4 + i * 8, -21 + i * 5);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.stroke();
    });
  } else if (style === 'slipper') {
    ellipse(ctx, 8, -10, 34, 16, upper, INK, 6);
    ellipse(ctx, 6, -8, 22, 9, accent, INK, 4);
  } else {
    rr(ctx, -24, -26, 58, 26, 12);
    fillStroke(ctx, upper, INK, 6);
    rr(ctx, -27, -7, 68, 13, 6);
    fillStroke(ctx, sole, INK, 5);
    ctx.beginPath();
    ctx.arc(26, -9, 13, -Math.PI / 2, Math.PI / 2);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.5;
    ctx.stroke();
    [0, 1, 2].forEach((i) => {
      ctx.beginPath();
      ctx.moveTo(-6 + i * 8, -21 + i * 4);
      ctx.lineTo(6 + i * 8, -18 + i * 4);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.stroke();
    });
  }
  ctx.restore();
}

function straightLeg(ctx, side, { footX, footY, color, shoe, width = 31, cuff = null, stripe = null }) {
  const hip = [side * 23, -92];
  const ankle = [footX, footY - 16];
  const knee = [(hip[0] + ankle[0]) / 2 + side * 4, (hip[1] + ankle[1]) / 2];
  limb(ctx, [hip, knee, ankle], width, color, INK, 6);
  if (stripe) {
    ctx.save();
    ctx.strokeStyle = stripe;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(knee[0] + side * 8, knee[1] - 6);
    ctx.lineTo(ankle[0] + side * 8, ankle[1] + 4);
    ctx.stroke();
    ctx.restore();
  }
  if (cuff) {
    rr(ctx, ankle[0] - 19, ankle[1] - 12, 38, 14, 7);
    fillStroke(ctx, cuff, INK, 5);
  }
  drawShoe(ctx, footX, footY, side, shoe);
}

function flaredLeg(ctx, side, { footX, footY, color, stripe, shoe, width = 32 }) {
  const hip = [side * 23, -92];
  const ankle = [footX, footY - 22];
  const knee = [(hip[0] + footX) / 2 + side * 3, -50 + footY * 0.3];
  limb(ctx, [hip, knee], width, color, INK, 6);
  ctx.beginPath();
  ctx.moveTo(knee[0] - 18, knee[1] - 2);
  ctx.lineTo(knee[0] + 18, knee[1] - 2);
  ctx.lineTo(ankle[0] + 31, ankle[1]);
  ctx.quadraticCurveTo(ankle[0], ankle[1] + 12, ankle[0] - 31, ankle[1]);
  ctx.closePath();
  fillStroke(ctx, color, INK, 6);
  if (stripe) {
    ctx.beginPath();
    ctx.moveTo(knee[0] + side * 11, knee[1] + 4);
    ctx.lineTo(ankle[0] + side * 23, ankle[1] - 5);
    ctx.strokeStyle = stripe;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  drawShoe(ctx, footX, footY, side, shoe);
}

function baggyLeg(ctx, side, { footX, footY, color, stripe, pocket, shoe }) {
  const hip = [side * 24, -92];
  const ankle = [footX, footY - 18];
  const knee = [(hip[0] + footX) / 2 + side * 6, (hip[1] + ankle[1]) / 2];
  limb(ctx, [hip, knee, ankle], 42, color, INK, 6);
  if (stripe) {
    ctx.beginPath();
    ctx.moveTo(hip[0] + side * 15, hip[1] - 8);
    ctx.lineTo(knee[0] + side * 16, knee[1]);
    ctx.lineTo(ankle[0] + side * 15, ankle[1] + 10);
    ctx.strokeStyle = stripe;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  if (pocket) {
    rr(ctx, knee[0] + side * 4 - 10, knee[1] - 8, 22, 26, 5);
    fillStroke(ctx, pocket, INK, 4.5);
  }
  drawShoe(ctx, footX, footY, side, shoe);
}

function drawArm(ctx, side, hx, hy, { sleeve, glove = CREAM, w = 26, bend = null, l1 = 52, l2 = 52, gloveR = 16, outline = INK, ow = 6, drawGlove = true } = {}) {
  const sx = side * 54;
  const sy = -187;
  const dir = bend ?? (hy < sy - 25 ? side : -side);
  const { elbow, hand } = solveArm(sx, sy, hx, hy, l1, l2, dir);
  limb(ctx, [[sx, sy], elbow, hand], w, sleeve, outline, ow);
  if (drawGlove) circle(ctx, hand[0], hand[1], gloveR, glove, outline, ow);
  return { hand, elbow };
}

// ───────────────────────── hair & hats ─────────────────────────

function hairBack(ctx, kind, color) {
  if (kind === 'fro') {
    const blobs = [
      [-58, -284, 34], [-48, -314, 35], [-16, -332, 37], [22, -330, 36], [52, -308, 33],
      [68, -280, 31], [-72, -254, 25], [73, -252, 25],
    ];
    blobs.forEach(([x, y, r]) => circle(ctx, x, y, r, color, INK, 6));
  } else if (kind === 'wavy') {
    circle(ctx, -58, -276, 35, color, INK, 6);
    circle(ctx, 58, -276, 35, color, INK, 6);
    ellipse(ctx, 0, -292, 73, 48, color, INK, 6);
    circle(ctx, -66, -240, 24, color, INK, 6);
    circle(ctx, 66, -240, 24, color, INK, 6);
  } else if (kind === 'bun') {
    circle(ctx, 0, -344, 29, color, INK, 6);
    ellipse(ctx, 0, -294, 68, 44, color, INK, 6);
  } else if (kind === 'curly') {
    const blobs = [[-56, -300, 28], [-28, -326, 28], [6, -334, 28], [40, -318, 27], [62, -288, 26], [-70, -270, 23], [71, -266, 23]];
    blobs.forEach(([x, y, r]) => circle(ctx, x, y, r, color, INK, 6));
  } else if (kind === 'updo') {
    circle(ctx, 0, -352, 32, color, INK, 6);
    circle(ctx, -22, -370, 19, color, INK, 6);
    circle(ctx, 16, -374, 17, color, INK, 6);
    ellipse(ctx, 0, -296, 70, 44, color, INK, 6);
    circle(ctx, -64, -252, 24, color, INK, 6);
    circle(ctx, 64, -252, 24, color, INK, 6);
  } else if (kind === 'bedhead') {
    ellipse(ctx, 0, -294, 69, 46, color, INK, 6);
    pathPoly(ctx, [[-64, -312], [-88, -334], [-52, -324]], color, INK, 6);
    pathPoly(ctx, [[-30, -334], [-34, -368], [-4, -340]], color, INK, 6);
    pathPoly(ctx, [[20, -338], [42, -370], [46, -332]], color, INK, 6);
    pathPoly(ctx, [[56, -320], [88, -334], [70, -304]], color, INK, 6);
  } else {
    // shag
    ellipse(ctx, 0, -294, 71, 46, color, INK, 6);
    pathPoly(ctx, [[-64, -296], [-88, -272], [-58, -268]], color, INK, 6);
    pathPoly(ctx, [[64, -296], [88, -272], [58, -268]], color, INK, 6);
  }
}

function hairFront(ctx, kind, color) {
  if (kind === 'fro') {
    [[-32, -322, 15], [-4, -332, 16], [26, -326, 15], [52, -304, 13]].forEach(([x, y, r]) => circle(ctx, x, y, r, color, INK, 5));
  } else if (kind === 'wavy') {
    ctx.beginPath();
    ctx.moveTo(-62, -288);
    ctx.quadraticCurveTo(-44, -334, -6, -330);
    ctx.quadraticCurveTo(22, -342, 56, -306);
    ctx.quadraticCurveTo(28, -318, 10, -312);
    ctx.quadraticCurveTo(-18, -302, -46, -282);
    ctx.closePath();
    fillStroke(ctx, color, INK, 5.5);
    ctx.beginPath();
    ctx.moveTo(58, -292);
    ctx.quadraticCurveTo(64, -318, 42, -326);
    ctx.quadraticCurveTo(52, -304, 48, -290);
    ctx.closePath();
    fillStroke(ctx, color, INK, 5.5);
  } else if (kind === 'curly') {
    [[-38, -314, 15], [-10, -326, 16], [20, -326, 16], [46, -308, 14]].forEach(([x, y, r]) => circle(ctx, x, y, r, color, INK, 5));
  } else if (kind === 'bedhead') {
    ctx.beginPath();
    ctx.moveTo(-62, -290);
    ctx.quadraticCurveTo(-48, -336, -8, -334);
    ctx.quadraticCurveTo(30, -342, 62, -298);
    ctx.quadraticCurveTo(30, -314, 6, -312);
    ctx.quadraticCurveTo(-24, -304, -44, -286);
    ctx.closePath();
    fillStroke(ctx, color, INK, 5.5);
  } else {
    // shag / bun / smooth top swoop
    ctx.beginPath();
    ctx.moveTo(-62, -288);
    ctx.quadraticCurveTo(-56, -336, -10, -334);
    ctx.quadraticCurveTo(32, -344, 64, -300);
    ctx.quadraticCurveTo(36, -316, 12, -314);
    ctx.quadraticCurveTo(-22, -306, -46, -284);
    ctx.closePath();
    fillStroke(ctx, color, INK, 5.5);
  }
}

function hatSanta(ctx, color = '#E63946') {
  ctx.beginPath();
  ctx.moveTo(-40, -338);
  ctx.quadraticCurveTo(-22, -394, 40, -404);
  ctx.quadraticCurveTo(74, -406, 94, -372);
  ctx.quadraticCurveTo(64, -384, 44, -358);
  ctx.quadraticCurveTo(20, -342, 42, -330);
  ctx.closePath();
  fillStroke(ctx, color, INK, 6);
  circle(ctx, 96, -370, 19, CREAM, INK, 6);
  [[-62, -334, 19], [-36, -340, 23], [-4, -342, 24], [28, -340, 23], [58, -334, 20]].forEach(([x, y, r]) => circle(ctx, x, y, r, CREAM, INK, 6));
}

function hatElf(ctx, color = '#1E8F5B', trim = CREAM) {
  circle(ctx, 80, -410, 12, '#FFE45C', INK, 5);
  ctx.beginPath();
  ctx.moveTo(-44, -334);
  ctx.quadraticCurveTo(-8, -384, 58, -414);
  ctx.quadraticCurveTo(76, -398, 74, -376);
  ctx.quadraticCurveTo(44, -374, 42, -326);
  ctx.closePath();
  fillStroke(ctx, color, INK, 6);
  ctx.beginPath();
  ctx.moveTo(-10, -360);
  ctx.quadraticCurveTo(20, -380, 48, -398);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.stroke();
  rr(ctx, -54, -346, 104, 20, 10);
  fillStroke(ctx, trim, INK, 6);
}

function elfEars(ctx, color = '#E8A87C') {
  [-1, 1].forEach((s) => {
    ctx.beginPath();
    ctx.moveTo(s * 62, -276);
    ctx.lineTo(s * 98, -292);
    ctx.lineTo(s * 66, -246);
    ctx.closePath();
    fillStroke(ctx, color, INK, 6);
  });
}

function hatParty(ctx, color = '#FF4FA3', accent = '#FFE45C') {
  circle(ctx, 8, -426, 12, accent, INK, 5);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-40, -332);
  ctx.lineTo(38, -332);
  ctx.lineTo(12, -424);
  ctx.closePath();
  fillStroke(ctx, color, INK, 6);
  ctx.beginPath();
  ctx.moveTo(-40, -332);
  ctx.lineTo(38, -332);
  ctx.lineTo(12, -424);
  ctx.closePath();
  ctx.clip();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 9;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-54, -346 - i * 24);
    ctx.lineTo(54, -370 - i * 24);
    ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(-40, -332);
  ctx.lineTo(38, -332);
  ctx.lineTo(12, -424);
  ctx.closePath();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function hatBucket(ctx, color = '#FF4FA3', band = CREAM) {
  ctx.beginPath();
  ctx.moveTo(-52, -328);
  ctx.quadraticCurveTo(-54, -390, 0, -392);
  ctx.quadraticCurveTo(54, -390, 52, -328);
  ctx.closePath();
  fillStroke(ctx, color, INK, 6);
  rr(ctx, -54, -348, 108, 16, 5);
  fillStroke(ctx, band, INK, 4.5);
  ellipse(ctx, 0, -326, 86, 17, color, INK, 6);
  ctx.beginPath();
  ctx.moveTo(-58, -330);
  ctx.quadraticCurveTo(0, -346, 58, -330);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function hatCap(ctx, color = '#38D6FF', accent = CREAM) {
  ctx.beginPath();
  ctx.ellipse(0, -328, 64, 40, 0, Math.PI, TAU);
  ctx.closePath();
  fillStroke(ctx, color, INK, 6);
  circle(ctx, 0, -368, 8, accent, INK, 4.5);
  rr(ctx, -104, -334, 76, 18, 9);
  fillStroke(ctx, color, INK, 6);
  ctx.beginPath();
  ctx.moveTo(-20, -332);
  ctx.lineTo(20, -332);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.stroke();
}

function hatBeanie(ctx, color = '#FFD84D', cuff = CREAM, pom = '#FF4FA3') {
  ctx.beginPath();
  ctx.ellipse(0, -324, 64, 46, 0, Math.PI, TAU);
  ctx.closePath();
  fillStroke(ctx, color, INK, 6);
  circle(ctx, 0, -380, 17, pom, INK, 6);
  rr(ctx, -66, -340, 132, 26, 12);
  fillStroke(ctx, cuff, INK, 6);
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 13, -335);
    ctx.lineTo(i * 13, -320);
    ctx.strokeStyle = 'rgba(26,16,38,0.4)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

function hatFedora(ctx, color = CREAM, band = '#FF4F5E') {
  ellipse(ctx, 0, -320, 96, 18, color, INK, 6);
  ctx.beginPath();
  ctx.moveTo(-48, -322);
  ctx.quadraticCurveTo(-46, -388, -24, -394);
  ctx.quadraticCurveTo(0, -386, 24, -394);
  ctx.quadraticCurveTo(46, -388, 50, -322);
  ctx.closePath();
  fillStroke(ctx, color, INK, 6);
  rr(ctx, -48, -344, 97, 15, 4);
  fillStroke(ctx, band, INK, 4.5);
  ctx.beginPath();
  ctx.moveTo(-22, -350);
  ctx.lineTo(-16, -378);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function hatBowler(ctx, color = '#6C4AB6', band = '#FFE45C') {
  ellipse(ctx, 0, -316, 88, 16, color, INK, 6);
  ctx.beginPath();
  ctx.moveTo(-50, -320);
  ctx.quadraticCurveTo(-54, -386, 0, -388);
  ctx.quadraticCurveTo(54, -386, 50, -320);
  ctx.closePath();
  fillStroke(ctx, color, INK, 6);
  rr(ctx, -50, -342, 100, 15, 5);
  fillStroke(ctx, band, INK, 4.5);
}

function headband(ctx, color = '#FF4FA3', bow = true) {
  ctx.beginPath();
  ctx.arc(0, -280, 67, Math.PI * 1.1, Math.PI * 1.9);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 9;
  ctx.stroke();
  if (bow) {
    ellipse(ctx, 54, -332, 18, 11, color, INK, 5, 0.45);
    ellipse(ctx, 76, -322, 18, 11, color, INK, 5, -0.3);
    circle(ctx, 64, -326, 8, color, INK, 4.5);
  }
}

function hatTiara(ctx, gem = '#55E6FF') {
  ctx.beginPath();
  ctx.moveTo(-38, -326);
  ctx.lineTo(-38, -356);
  ctx.lineTo(-22, -342);
  ctx.lineTo(-8, -374);
  ctx.lineTo(8, -344);
  ctx.lineTo(22, -372);
  ctx.lineTo(30, -342);
  ctx.lineTo(40, -356);
  ctx.lineTo(40, -326);
  ctx.closePath();
  fillStroke(ctx, '#FFE45C', INK, 5.5);
  circle(ctx, -8, -364, 5, gem, INK, 3);
  circle(ctx, 22, -362, 5, '#FF4FA3', INK, 3);
}

function headset(ctx) {
  ctx.beginPath();
  ctx.arc(0, -276, 70, Math.PI * 1.06, Math.PI * 1.94);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = '#3A3F58';
  ctx.lineWidth = 7;
  ctx.stroke();
  [-1, 1].forEach((s) => {
    rr(ctx, s * 68 - 11, -288, 22, 36, 9);
    fillStroke(ctx, '#3A3F58', INK, 5);
  });
  ctx.beginPath();
  ctx.moveTo(70, -252);
  ctx.quadraticCurveTo(76, -218, 44, -222);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = '#3A3F58';
  ctx.lineWidth = 5;
  ctx.stroke();
  circle(ctx, 44, -222, 9, '#3A3F58', INK, 4.5);
}

function sleepMask(ctx, color = '#7C5CFF') {
  ctx.beginPath();
  ctx.arc(0, -280, 68, Math.PI * 1.12, Math.PI * 1.88);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = '#FFD84D';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.save();
  ctx.translate(-42, -348);
  ctx.rotate(-0.25);
  rr(ctx, -34, -20, 68, 40, 16);
  fillStroke(ctx, color, INK, 5.5);
  ctx.beginPath();
  ctx.arc(-15, 0, 11, 0, Math.PI);
  ctx.arc(15, 0, 11, 0, Math.PI);
  ctx.strokeStyle = CREAM;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

function satinBonnet(ctx, color = '#B69CFF') {
  ctx.beginPath();
  ctx.moveTo(-74, -300);
  ctx.quadraticCurveTo(-84, -398, 0, -400);
  ctx.quadraticCurveTo(84, -398, 76, -298);
  ctx.quadraticCurveTo(42, -322, 0, -322);
  ctx.quadraticCurveTo(-42, -322, -74, -300);
  ctx.closePath();
  fillStroke(ctx, color, INK, 6);
  ctx.beginPath();
  ctx.moveTo(-46, -356);
  ctx.quadraticCurveTo(-24, -384, 4, -386);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.stroke();
  ellipse(ctx, 66, -346, 22, 14, color, INK, 5, 0.6);
  ellipse(ctx, 84, -330, 20, 12, color, INK, 5, -0.5);
  circle(ctx, 74, -338, 9, '#FFD84D', INK, 4.5);
}

function goldHoops(ctx) {
  [-1, 1].forEach((s) => {
    ctx.beginPath();
    ctx.arc(s * 71, -276, 13, 0, TAU);
    ctx.strokeStyle = '#FFE45C';
    ctx.lineWidth = 6;
    ctx.stroke();
  });
}

// ───────────────────────── 1. DISCO ─────────────────────────

export function drawDiscoChar(ctx, c) {
  const { img, beat, u, roleIndex } = c;
  const m = c.motion || {};
  const kickL = m.kickL || 0;
  const kickR = m.kickR || 0;
  const energy = m.energy || 0;
  const suits = ['#FF4FA3', '#FF8A3D', '#38D6FF', '#B7FF3C'];
  const lapels = ['#FFE45C', '#FFE45C', '#FF4FA3', '#FF4FA3'];
  const hairs = ['#3A1E2E', '#B5482A', '#5A2A1A', '#2B1A3A'];
  const kinds = ['fro', 'shag', 'wavy', 'curly'];
  const suit = suits[roleIndex % 4];
  const lapel = lapels[roleIndex % 4];
  const hair = hairs[roleIndex % 4];
  const hk = kinds[roleIndex % 4];
  const chorus = Math.max(smooth(0.62, 0.7, u), energy * 0.85);
  const sway = Math.sin(beat * Math.PI * 0.5) * (8 + 5 * chorus) + Math.sin(beat * Math.PI * 2 + roleIndex * 0.7) * 5 * energy;
  const bounce = Math.abs(Math.sin(beat * Math.PI)) * (7 + 8 * chorus);
  const tilt = Math.sin(beat * Math.PI * 0.5 + roleIndex * 0.45) * (0.055 + 0.04 * chorus);

  withBody(ctx, c, bounce, tilt, sway, () => {
    const kick = Math.max(0, Math.sin(beat * Math.PI * 0.5 + roleIndex * 0.9)) * (5 + 12 * chorus);
    const footL = [-30 - kickL * 72, -(roleIndex % 2 === 1 ? kick : 0) - kickL * 60];
    const footR = [30 + kickR * 72, -(roleIndex % 2 === 0 ? kick : 0) - kickR * 60];
    const shoe = { style: 'platform', upper: '#FFF6E9', sole: '#2B1445', accent: lapel };
    flaredLeg(ctx, -1, { footX: footL[0], footY: footL[1], color: suit, stripe: lapel, shoe });
    flaredLeg(ctx, 1, { footX: footR[0], footY: footR[1], color: suit, stripe: lapel, shoe });

    drawTorsoShape(ctx, suit, { topHalf: 52, waistHalf: 41, top: -204, bottom: -88 });
    // open shirt V
    pathPoly(ctx, [[-19, -202], [0, -148], [19, -202]], '#FFF1DD', INK, 5);
    // big 70s lapels
    pathPoly(ctx, [[-22, -205], [-51, -196], [-15, -146], [-3, -168]], lapel, INK, 5);
    pathPoly(ctx, [[22, -205], [51, -196], [15, -146], [3, -168]], lapel, INK, 5);
    // belt + medallion
    rr(ctx, -43, -108, 86, 15, 5);
    fillStroke(ctx, '#2B1445', INK, 5);
    rr(ctx, -12, -111, 24, 21, 5);
    fillStroke(ctx, '#FFE45C', INK, 4.5);
    ctx.beginPath();
    ctx.arc(0, -194, 17, 0.25, Math.PI - 0.25);
    ctx.strokeStyle = '#FFE45C';
    ctx.lineWidth = 5;
    ctx.stroke();
    circle(ctx, 0, -172, 9, '#FFE45C', INK, 4.5);

    hairBack(ctx, hk, hair);
    goldHoops(ctx);
    drawFace(ctx, img, CREAM);
    hairFront(ctx, hk, hair);
    if (roleIndex === 3) headband(ctx, '#FF4FA3');

    let handL;
    let handR;
    const fast = Math.sin(beat * Math.PI * 2);
    if (chorus > 0.55 || m.pose === 'finale') {
      handL = [-(96 + 18 * Math.sin(beat * Math.PI + roleIndex * 0.4)), -310 + 24 * fast];
      handR = [96 + 18 * Math.sin(beat * Math.PI + roleIndex * 0.4 + 1.3), -310 - 24 * fast];
    } else if (m.pose === 'travel') {
      const flip = (Math.floor(beat * 2) + roleIndex) % 2 === 0 ? 1 : -1;
      const up = [flip * 130, -320 + 10 * fast];
      const hip = [-flip * 66, -122];
      if (flip > 0) {
        handR = up;
        handL = hip;
      } else {
        handL = up;
        handR = hip;
      }
    } else if ((Math.floor(beat / 2) + roleIndex) % 2 === 0) {
      const flip = (Math.floor(beat / 2) + roleIndex) % 4 === 0 ? 1 : -1;
      const up = [flip * 130, -316 + Math.sin(beat * Math.PI) * 8];
      const hip = [-flip * 66, -120];
      if (flip > 0) {
        handR = up;
        handL = hip;
      } else {
        handL = up;
        handR = hip;
      }
    } else {
      handL = [-98, -308 + 18 * fast];
      handR = [98, -308 - 18 * fast];
    }
    drawArm(ctx, -1, handL[0], handL[1], { sleeve: suit, w: 26, bend: handL[1] < -220 ? -1 : 1 });
    drawArm(ctx, 1, handR[0], handR[1], { sleeve: suit, w: 26, bend: handR[1] < -220 ? 1 : -1 });
  });
}

// ───────────────────────── 2. HOLIDAY ─────────────────────────

export function drawHolidayChar(ctx, c) {
  const { img, beat, u, roleIndex } = c;
  const m = c.motion || {};
  const kickL = m.kickL || 0;
  const kickR = m.kickR || 0;
  const energy = m.energy || 0;
  const palettes = [
    { sweater: '#D7263D', trim: '#FFF6E9', pants: '#1E7A55', hatColor: '#D7263D', hat: 'santa', accent: '#FFE45C', hair: '#4A2A1A', hk: 'bun' },
    { sweater: '#1E8F5B', trim: '#FFF6E9', pants: '#7A1F2B', hatColor: '#1E8F5B', hat: 'elf', accent: '#FFE45C', hair: '#B9833C', hk: 'shag' },
    { sweater: '#F4A621', trim: '#FFF6E9', pants: '#1E7A55', hatColor: '#D7263D', hat: 'santa', accent: '#FF4F5E', hair: '#8C8C9C', hk: 'curly' },
    { sweater: '#EFE6D2', trim: '#D7263D', pants: '#1D3557', hatColor: '#1E8F5B', hat: 'elf', accent: '#FFE45C', hair: '#2A1A1A', hk: 'curly' },
  ];
  const p = palettes[roleIndex % 4];
  const chorus = Math.max(smooth(0.62, 0.7, u), energy * 0.85);
  const sway = Math.sin(beat * Math.PI * 0.5 + roleIndex * 0.35) * (10 + 5 * chorus) + Math.sin(beat * Math.PI * 2 + roleIndex * 0.7) * 4 * energy;
  const bounce = Math.abs(Math.sin(beat * Math.PI)) * (8 + 5 * chorus);
  const tilt = Math.sin(beat * Math.PI * 0.5 + roleIndex * 0.35) * (0.06 + 0.035 * chorus);

  withBody(ctx, c, bounce, tilt, sway, () => {
    const kick = Math.max(0, Math.sin(beat * Math.PI * 0.5 + roleIndex * 0.8)) * (10 + 10 * chorus);
    const step = Math.sin(beat * Math.PI * 0.5 + roleIndex) * (5 + 4 * chorus);
    const footL = [-29 - step - kickL * 66, -(roleIndex % 2 === 0 ? kick : 0) - kickL * 56];
    const footR = [29 - step + kickR * 66, -(roleIndex % 2 === 1 ? kick : 0) - kickR * 56];
    const shoe = { style: 'elf', upper: '#4A2B18', sole: INK, accent: p.accent };
    straightLeg(ctx, -1, { footX: footL[0], footY: footL[1], color: p.pants, shoe, cuff: p.trim });
    straightLeg(ctx, 1, { footX: footR[0], footY: footR[1], color: p.pants, shoe, cuff: p.trim });

    drawTorsoShape(ctx, p.sweater, { topHalf: 52, waistHalf: 44, top: -204, bottom: -88 });
    // fair isle chest band
    rr(ctx, -43, -168, 86, 15, 4);
    fillStroke(ctx, p.trim, INK, 4.5);
    [-28, -10, 8, 26].forEach((x, i) => {
      pathPoly(ctx, [[x - 5, -160], [x, -169 + (i % 2) * 2], [x + 5, -160], [x, -153]], i % 2 ? p.sweater : p.accent, null, 0);
    });
    // hem + collar
    rr(ctx, -44, -100, 88, 16, 7);
    fillStroke(ctx, p.trim, INK, 5);
    rr(ctx, -27, -212, 54, 17, 8);
    fillStroke(ctx, p.trim, INK, 5);
    // little snowflakes
    [[-28, -130], [26, -134]].forEach(([x, y]) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = p.trim;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(-7, 0);
        ctx.lineTo(7, 0);
        ctx.stroke();
      }
      ctx.restore();
    });

    hairBack(ctx, p.hk, p.hair);
    if (p.hat === 'elf') elfEars(ctx, '#F1C27D');
    drawFace(ctx, img, p.trim);
    hairFront(ctx, p.hk, p.hair);
    if (p.hat === 'santa') hatSanta(ctx, p.hatColor);
    else hatElf(ctx, p.hatColor, p.trim);

    const finale = m.pose === 'finale' || chorus > 0.7;
    const wave = Math.sin(beat * Math.PI * (finale ? 2 : 1) + roleIndex * 0.6);
    const boost = finale ? 22 : 10 * energy;
    let handL = [-102 - boost, -300 - boost + (16 + 8 * energy) * wave];
    let handR = [102 + boost, -300 - boost - (16 + 8 * energy) * wave];
    let prop = null;

    if (roleIndex === 0) {
      const hoist = finale ? Math.max(0, Math.sin(beat * Math.PI * 2)) * 78 : 0;
      handL = [-58, -150 - hoist + 4 * Math.abs(wave)];
      handR = [108 + 8 * wave, -304 - boost + 16 * wave];
      prop = 'cake';
    } else if (roleIndex === 1) {
      const hoist = finale ? Math.max(0, Math.sin(beat * Math.PI * 2 + 1)) * 68 : 0;
      handL = [-108 - 8 * wave, -304 - boost + 14 * wave];
      handR = [58, -150 - hoist - 4 * Math.abs(wave)];
      prop = 'gift';
    } else if (roleIndex === 3) {
      const hoist = finale ? Math.max(0, Math.sin(beat * Math.PI * 2 + 2)) * 80 : 0;
      handL = [-58, -146 - hoist + 4 * Math.abs(wave)];
      handR = [108 - 8 * wave, -304 - boost - 14 * wave];
      prop = 'mug';
    }

    const aL = drawArm(ctx, -1, handL[0], handL[1], { sleeve: p.sweater, w: 27, bend: handL[1] < -220 ? -1 : 1 });
    const aR = drawArm(ctx, 1, handR[0], handR[1], { sleeve: p.sweater, w: 27, bend: handR[1] < -220 ? 1 : -1 });
    if (prop === 'cake') drawCakeSlice(ctx, aL.hand[0], aL.hand[1] - 16, { scale: 0.92, rot: 0.04 + 0.05 * wave });
    if (prop === 'gift') drawGift(ctx, aR.hand[0], aR.hand[1] - 16, { scale: 0.9, color: '#D7263D', ribbon: '#FFE45C', rot: 0.05 - 0.07 * wave });
    if (prop === 'mug') drawMug(ctx, aL.hand[0], aL.hand[1] - 8, { color: '#FFF6E9', accent: '#D7263D' });
  });
}

// ───────────────────────── 3. OFFICE ─────────────────────────

export function drawOfficeChar(ctx, c) {
  const { img, beat, u, roleIndex } = c;
  const m = c.motion || {};
  const kickL = m.kickL || 0;
  const kickR = m.kickR || 0;
  const energy = m.energy || 0;
  const chorus = Math.max(smooth(0.62, 0.7, u), energy);
  const bounce = Math.abs(Math.sin(beat * Math.PI)) * (7 + 4 * chorus);
  const sway = Math.sin(beat * Math.PI * 0.5 + roleIndex * 0.4) * (6 + 4 * chorus) + Math.sin(beat * Math.PI * 2 + roleIndex * 0.6) * 3 * energy;
  const tilt = Math.sin(beat * Math.PI * 0.5 + roleIndex * 0.4) * (0.045 + 0.03 * chorus);

  withBody(ctx, c, bounce, tilt, sway, () => {
    const alt = Math.sin(beat * Math.PI + roleIndex * 0.7);
    const stepL = Math.max(0, alt);
    const stepR = Math.max(0, -alt);
    const footL = { x: -28 - stepL * 12 - kickL * 64, y: -stepL * 10 - kickL * 56 };
    const footR = { x: 28 + stepR * 12 + kickR * 64, y: -stepR * 10 - kickR * 56 };
    if (roleIndex === 0) {
      // Office party VIP
      straightLeg(ctx, -1, { footX: footL.x, footY: footL.y, color: '#2B2D6E', shoe: { style: 'dress', upper: '#2B2140', sole: '#0E0B20', accent: '#FF4FA3' } });
      straightLeg(ctx, 1, { footX: footR.x, footY: footR.y, color: '#2B2D6E', shoe: { style: 'dress', upper: '#2B2140', sole: '#0E0B20', accent: '#FF4FA3' } });
      drawTorsoShape(ctx, '#FF4FA3', { topHalf: 51, waistHalf: 42 });
      pathPoly(ctx, [[-18, -203], [0, -152], [18, -203]], CREAM, INK, 5);
      pathPoly(ctx, [[-22, -205], [-48, -198], [-12, -150], [-1, -168]], '#FFD84D', INK, 5);
      pathPoly(ctx, [[22, -205], [48, -198], [12, -150], [1, -168]], '#FFD84D', INK, 5);
      rr(ctx, -42, -104, 84, 13, 5);
      fillStroke(ctx, '#2B1445', INK, 5);
      // sash
      ctx.save();
      ctx.translate(0, -158);
      ctx.rotate(0.72);
      rr(ctx, -66, -13, 132, 26, 6);
      fillStroke(ctx, '#FFE45C', INK, 5);
      label(ctx, 'OFFICE VIP', 0, 1, { size: 16, weight: 800, fill: INK, align: 'center', font: FONT_DISPLAY });
      ctx.restore();

      hairBack(ctx, 'bun', '#2B1A2A');
      drawFace(ctx, img, CREAM);
      hairFront(ctx, 'bun', '#2B1A2A');
      hatParty(ctx, '#38D6FF', '#FFE45C');

      const finale = m.pose === 'finale';
      const wave = Math.sin(beat * Math.PI * (finale ? 2 : 1));
      const hoist = finale ? Math.max(0, Math.sin(beat * Math.PI)) * 86 : 0;
      const aL = drawArm(ctx, -1, -58, -148 - hoist + 4 * Math.abs(wave), { sleeve: '#FF4FA3', w: 26, bend: 1 });
      drawArm(ctx, 1, 104 + 8 * wave, -300 - 22 * chorus + 18 * wave, { sleeve: '#FF4FA3', w: 26, bend: 1 });
      drawCakeSlice(ctx, aL.hand[0], aL.hand[1] - 15, { scale: 0.92, rot: 0.04 + 0.05 * wave });
    } else if (roleIndex === 1) {
      // Spreadsheet Goblin
      straightLeg(ctx, -1, { footX: footL.x, footY: footL.y, color: '#3B3F5C', shoe: { style: 'dress', upper: '#5A2D1A', sole: '#1B0F12', accent: '#F4B942' } });
      straightLeg(ctx, 1, { footX: footR.x, footY: footR.y, color: '#3B3F5C', shoe: { style: 'dress', upper: '#5A2D1A', sole: '#1B0F12', accent: '#F4B942' } });
      drawTorsoShape(ctx, '#F4B942', { topHalf: 52, waistHalf: 43 });
      // shirt sleeves are cream on arms, vest body is gold
      pathPoly(ctx, [[-19, -203], [0, -160], [19, -203]], CREAM, INK, 5);
      // tie
      pathPoly(ctx, [[-7, -196], [7, -196], [11, -154], [0, -136], [-11, -154]], '#E63946', INK, 5);
      // vest buttons + pocket
      circle(ctx, 0, -122, 4.5, '#7A4A16', INK, 3);
      rr(ctx, 14, -136, 24, 14, 4);
      fillStroke(ctx, '#E0A02E', INK, 4);
      // lanyard badge
      ctx.beginPath();
      ctx.moveTo(-26, -204);
      ctx.lineTo(4, -140);
      ctx.lineTo(28, -204);
      ctx.strokeStyle = '#38D6FF';
      ctx.lineWidth = 6;
      ctx.lineJoin = 'round';
      ctx.stroke();
      rr(ctx, -7, -142, 28, 34, 4);
      fillStroke(ctx, '#FFF6E9', INK, 4.5);
      rr(ctx, -2, -135, 18, 8, 2);
      fillStroke(ctx, '#38D6FF', INK, 2.5);
      rr(ctx, -2, -123, 18, 4, 2);
      fillStroke(ctx, '#8C8C9C', null, 0);
      rr(ctx, -2, -116, 12, 4, 2);
      fillStroke(ctx, '#8C8C9C', null, 0);

      hairBack(ctx, 'shag', '#7A4A22');
      drawFace(ctx, img, CREAM);
      hairFront(ctx, 'shag', '#7A4A22');

      const finale = m.pose === 'finale';
      const bob = Math.abs(Math.sin(beat * Math.PI * (finale ? 2 : 1)));
      const hoist = finale ? Math.max(0, Math.sin(beat * Math.PI * 2)) * 88 : 0;
      const freeUp = finale ? Math.max(0, Math.sin(beat * Math.PI * 2 + 1)) * 150 : 0;
      const aR = drawArm(ctx, 1, 58, -150 - hoist - 5 * bob, { sleeve: CREAM, w: 26, bend: 1 });
      drawArm(ctx, -1, -66 - 8 * chorus, -118 - freeUp - 10 * energy, { sleeve: CREAM, w: 26, bend: 1 });
      drawMug(ctx, aR.hand[0], aR.hand[1] - 8, { color: '#FFF6E9', accent: '#E63946' });
    } else {
      // HR on Drums
      straightLeg(ctx, -1, { footX: footL.x, footY: footL.y, color: '#3A355C', shoe: { style: 'dress', upper: '#282347', sole: '#0E0B20', accent: '#2FB7A8' } });
      straightLeg(ctx, 1, { footX: footR.x, footY: footR.y, color: '#3A355C', shoe: { style: 'dress', upper: '#282347', sole: '#0E0B20', accent: '#2FB7A8' } });
      drawTorsoShape(ctx, '#2FB7A8', { topHalf: 51, waistHalf: 43 });
      pathPoly(ctx, [[-19, -203], [0, -160], [19, -203]], CREAM, INK, 5);
      // bow tie
      pathPoly(ctx, [[0, -196], [-22, -208], [-22, -184]], '#FFD84D', INK, 5);
      pathPoly(ctx, [[0, -196], [22, -208], [22, -184]], '#FFD84D', INK, 5);
      circle(ctx, 0, -196, 7, '#FFD84D', INK, 4.5);
      // lanyard
      ctx.beginPath();
      ctx.moveTo(-26, -204);
      ctx.lineTo(2, -142);
      ctx.lineTo(28, -204);
      ctx.strokeStyle = '#FF4FA3';
      ctx.lineWidth = 6;
      ctx.lineJoin = 'round';
      ctx.stroke();
      rr(ctx, -8, -143, 28, 34, 4);
      fillStroke(ctx, '#FFF6E9', INK, 4.5);
      rr(ctx, -3, -136, 18, 8, 2);
      fillStroke(ctx, '#FF4FA3', INK, 2.5);
      rr(ctx, -3, -123, 16, 4, 2);
      fillStroke(ctx, '#8C8C9C', null, 0);

      hairBack(ctx, 'fro', '#2B1A2A');
      drawFace(ctx, img, CREAM);
      hairFront(ctx, 'fro', '#2B1A2A');
      headset(ctx);

      // Snare + flailing sticks
      const finale = m.pose === 'finale';
      const hitA = Math.abs(Math.sin(beat * Math.PI * (finale ? 2 : 1)));
      const hitB = Math.abs(Math.cos(beat * Math.PI * (finale ? 2 : 1)));
      const lift = 12 + 12 * chorus;
      drawSnare(ctx, 0, -106, { hit: Math.max(hitA, hitB) * 0.86, b: '#FF4FA3' });
      const aL = drawArm(ctx, -1, -28, -156 - lift * hitA, { sleeve: '#2FB7A8', w: 25, bend: 1 });
      const aR = drawArm(ctx, 1, 28, -156 - lift * hitB, { sleeve: '#2FB7A8', w: 25, bend: -1 });
      drawStick(ctx, aL.hand[0], aL.hand[1], 1.1 + 0.35 * Math.sin(beat * Math.PI), 52);
      drawStick(ctx, aR.hand[0], aR.hand[1], 2.04 - 0.35 * Math.cos(beat * Math.PI), 52);
    }
  });
}

// ───────────────────────── 4. FUNK ─────────────────────────

export function drawFunkChar(ctx, c) {
  const { img, beat, u, roleIndex } = c;
  const m = c.motion || {};
  const kickL = m.kickL || 0;
  const kickR = m.kickR || 0;
  const energy = m.energy || 0;
  const palettes = [
    { hoodie: '#D7FF3F', trim: '#1A1026', pants: '#24203A', stripe: '#D7FF3F', pocket: '#B8E62E', shoe: '#FFF6E9', sole: '#FF4FA3', hair: '#2A1A1A', hk: 'curly', hat: 'bucket', hatColor: '#FF4FA3', band: CREAM },
    { hoodie: '#FF4FA3', trim: '#FFF6E9', pants: '#1E1B30', stripe: '#FF4FA3', pocket: '#E0358A', shoe: '#FFF6E9', sole: '#38D6FF', hair: '#5A321A', hk: 'shag', hat: 'cap', hatColor: '#38D6FF' },
    { hoodie: '#38D6FF', trim: '#1A1026', pants: '#22203A', stripe: '#38D6FF', pocket: '#1EB8E0', shoe: '#FFF6E9', sole: '#FFD84D', hair: '#2B1A2E', hk: 'curly', hat: 'beanie', hatColor: '#FFD84D' },
    { hoodie: '#FF8A3D', trim: '#FFF6E9', pants: '#2A2140', stripe: '#D7FF3F', pocket: '#E6722A', shoe: '#FFF6E9', sole: '#B69CFF', hair: '#3A1A2A', hk: 'fro', hat: 'bonnet', hatColor: '#B69CFF' },
  ];
  const p = palettes[roleIndex % 4];
  const drop = Math.max(smooth(0.68, 0.73, u), energy);
  const bounce = Math.abs(Math.sin(beat * Math.PI + roleIndex * 0.25)) * (11 + 5 * drop);
  const sway = Math.sin(beat * Math.PI * 0.5 + roleIndex * 0.4) * (9 + 5 * drop) + Math.sin(beat * Math.PI * 2 + roleIndex * 0.5) * 4 * energy;
  const tilt = Math.sin(beat * Math.PI * 0.5 + roleIndex * 0.4) * (0.065 + 0.035 * drop);

  withBody(ctx, c, bounce, tilt, sway, () => {
    const tapL = Math.max(0, Math.sin(beat * Math.PI + roleIndex * 0.9)) * (8 + 4 * drop);
    const tapR = Math.max(0, -Math.sin(beat * Math.PI + roleIndex * 0.9)) * (8 + 4 * drop);
    const footL = [-38 - kickL * 68, -tapL - kickL * 58];
    const footR = [38 + kickR * 68, -tapR - kickR * 58];
    const shoe = { style: 'chunky', upper: p.shoe, sole: p.sole, accent: p.hoodie };
    baggyLeg(ctx, -1, { footX: footL[0], footY: footL[1], color: p.pants, stripe: p.stripe, pocket: p.pocket, shoe });
    baggyLeg(ctx, 1, { footX: footR[0], footY: footR[1], color: p.pants, stripe: p.stripe, pocket: p.pocket, shoe });

    // hood bump behind shoulders
    ellipse(ctx, 0, -201, 64, 24, p.pocket, INK, 6);
    drawTorsoShape(ctx, p.hoodie, { topHalf: 57, waistHalf: 50, top: -204, bottom: -82 });
    // kangaroo pocket
    ctx.beginPath();
    ctx.moveTo(-30, -128);
    ctx.lineTo(30, -128);
    ctx.lineTo(36, -96);
    ctx.quadraticCurveTo(0, -86, -36, -96);
    ctx.closePath();
    fillStroke(ctx, p.pocket, INK, 5);
    // drawstrings
    [-15, 15].forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(x, -204);
      ctx.lineTo(x * 1.15, -162);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.strokeStyle = p.trim === '#1A1026' ? CREAM : p.trim;
      ctx.lineWidth = 4.5;
      ctx.stroke();
      circle(ctx, x * 1.15, -159, 5, p.trim === '#1A1026' ? CREAM : p.trim, INK, 3);
    });
    // gold chain
    ctx.beginPath();
    ctx.moveTo(-30, -202);
    ctx.quadraticCurveTo(0, -160, 30, -202);
    ctx.strokeStyle = '#FFD84D';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.setLineDash([2, 12]);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.setLineDash([]);

    hairBack(ctx, p.hk, p.hair);
    drawFace(ctx, img, CREAM);
    hairFront(ctx, p.hk, p.hair);
    if (p.hat === 'bucket') hatBucket(ctx, p.hatColor, p.band);
    else if (p.hat === 'cap') hatCap(ctx, p.hatColor, p.hoodie);
    else if (p.hat === 'beanie') hatBeanie(ctx, p.hatColor, CREAM, p.hoodie);
    else satinBonnet(ctx, p.hatColor);

    const finale = m.pose === 'finale';
    const pump = Math.sin(beat * Math.PI + roleIndex);
    const big = finale ? 1.55 : 1;
    if (roleIndex === 0) {
      // Raise-the-roof both arms, with extra bounce in the finale.
      const pump2 = Math.sin(beat * Math.PI * (finale ? 2 : 1));
      drawArm(ctx, -1, -102 + 14 * pump, -306 - 16 * (drop + 0.25) + 20 * pump2 * big, { sleeve: p.hoodie, w: 29, bend: -1, gloveR: 17 });
      drawArm(ctx, 1, 102 + 14 * pump, -306 - 16 * (drop + 0.25) - 20 * pump2 * big, { sleeve: p.hoodie, w: 29, bend: 1, gloveR: 17 });
    } else if (roleIndex === 2) {
      // Cowbell and drumstick.
      const aL = drawArm(ctx, -1, -100 + 10 * pump, -298 - 24 * Math.abs(pump), { sleeve: p.hoodie, w: 29, bend: -1, gloveR: 17 });
      const aR = drawArm(ctx, 1, 100 - 10 * pump, -304 + 20 * pump * big, { sleeve: p.hoodie, w: 29, bend: 1, gloveR: 17 });
      drawCowbellProp(ctx, aL.hand[0] - 8, aL.hand[1] - 12, { rot: -0.25 + 0.35 * pump, scale: 0.82 });
      drawStick(ctx, aR.hand[0], aR.hand[1], 2.3 + 0.6 * Math.sin(beat * Math.PI), 38);
    } else {
      // Two spoons conducting the party.
      const aL = drawArm(ctx, -1, -98, -258 + 42 * pump * big, { sleeve: p.hoodie, w: 29, gloveR: 17 });
      const aR = drawArm(ctx, 1, 98, -258 - 42 * pump * big, { sleeve: p.hoodie, w: 29, gloveR: 17 });
      drawSpoon(ctx, aL.hand[0] - 4, aL.hand[1] - 6, { rot: -0.35 - 0.15 * pump, scale: 0.9 });
      drawSpoon(ctx, aR.hand[0] + 4, aR.hand[1] - 6, { rot: 0.35 + 0.15 * pump, scale: 0.9 });
    }
  });
}

// ───────────────────────── 5. NOCTURNE ─────────────────────────

export function drawNocturneChar(ctx, c) {
  const { img, beat, u, roleIndex } = c;
  const m = c.motion || {};
  const energy = m.energy || 0;
  const drop = Math.max(smooth(0.48, 0.54, u), energy * 0.85);
  const sway = Math.sin(beat * 0.6 + roleIndex * 0.8) * (6 + 5 * drop);
  const bounce = Math.abs(Math.sin(beat * 0.75 + roleIndex * 0.5)) * (4 + 10 * drop);
  const tilt = Math.sin(beat * 0.6 + roleIndex * 0.6) * (0.035 + 0.035 * drop);

  withBody(ctx, c, bounce, tilt, sway, () => {
    if (roleIndex === 0) {
      // Dramatic Diva in a burgundy gown
      const gown = '#8E1B3A';
      const dark = '#5B1230';
      // flowing cape behind
      ctx.beginPath();
      ctx.moveTo(-54, -198);
      ctx.quadraticCurveTo(-128, -140, -138, 6);
      ctx.quadraticCurveTo(-86, -18, -58, -80);
      ctx.closePath();
      fillStroke(ctx, dark, INK, 6);
      ctx.beginPath();
      ctx.moveTo(54, -198);
      ctx.quadraticCurveTo(118, -150, 130, -10);
      ctx.quadraticCurveTo(82, -34, 56, -84);
      ctx.closePath();
      fillStroke(ctx, dark, INK, 6);
      // gown skirt
      ctx.beginPath();
      ctx.moveTo(-42, -104);
      ctx.quadraticCurveTo(-82, -66, -96, 14);
      ctx.quadraticCurveTo(0, 32, 96, 14);
      ctx.quadraticCurveTo(82, -66, 42, -104);
      ctx.closePath();
      fillStroke(ctx, gown, INK, 6);
      ctx.beginPath();
      ctx.moveTo(-22, -92);
      ctx.quadraticCurveTo(-40, -40, -54, 14);
      ctx.moveTo(20, -92);
      ctx.quadraticCurveTo(38, -40, 55, 14);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.stroke();
      // torso
      drawTorsoShape(ctx, gown, { topHalf: 50, waistHalf: 38, top: -204, bottom: -94 });
      // sweetheart neckline
      ctx.beginPath();
      ctx.moveTo(-32, -202);
      ctx.quadraticCurveTo(-18, -184, 0, -196);
      ctx.quadraticCurveTo(18, -184, 32, -202);
      ctx.closePath();
      fillStroke(ctx, '#F5C86B', INK, 5);
      // waist sash
      rr(ctx, -40, -108, 80, 14, 6);
      fillStroke(ctx, '#F5C86B', INK, 5);
      // pearls
      for (let i = -3; i <= 3; i++) circle(ctx, i * 9, -194 + Math.abs(i) * 3.5, 5, CREAM, INK, 3);

      hairBack(ctx, 'updo', '#2A1626');
      // ruff collar
      [[-52, -198, 20], [-28, -206, 22], [0, -210, 23], [28, -206, 22], [52, -198, 20]].forEach(([x, y, r]) => circle(ctx, x, y, r, CREAM, INK, 5.5));
      drawFace(ctx, img, '#F5C86B');
      hairFront(ctx, 'updo', '#2A1626');
      hatTiara(ctx, '#55E6FF');

      // Arms: fork held high; other hand alternates between forehead and hip,
      // then grabs a second fork for the finale.
      const finale = m.pose === 'finale' || drop > 0.82;
      const wob = Math.sin(beat * (finale ? 1.8 : 1.1));
      const aL = drawArm(ctx, -1, -114 + 12 * wob, -304 + 12 * wob, { sleeve: gown, w: 27, bend: -1 });
      const rightY = finale ? -302 - 14 * wob : (Math.floor(beat / 2) % 2 === 0 ? -312 : -128);
      const aR = drawArm(ctx, 1, 52 + (finale ? 16 * wob : 2), rightY, { sleeve: gown, w: 27, bend: 1 });
      drawFork(ctx, aL.hand[0] - 2, aL.hand[1] - 22, { rot: -0.18 + 0.1 * wob, scale: 1.02 });
      if (finale) drawFork(ctx, aR.hand[0] + 2, aR.hand[1] - 20, { rot: 0.2 - 0.1 * wob, scale: 0.98 });
    } else {
      // Hungry Witness in an emerald robe
      const robe = '#1F6F5C';
      const dark = '#155043';
      // robe tails
      ctx.beginPath();
      ctx.moveTo(-48, -104);
      ctx.quadraticCurveTo(-80, -40, -68, 4);
      ctx.quadraticCurveTo(-38, -12, -22, -66);
      ctx.closePath();
      fillStroke(ctx, dark, INK, 6);
      ctx.beginPath();
      ctx.moveTo(48, -104);
      ctx.quadraticCurveTo(80, -40, 68, 4);
      ctx.quadraticCurveTo(38, -12, 22, -66);
      ctx.closePath();
      fillStroke(ctx, dark, INK, 6);
      // pajama legs + slippers
      straightLeg(ctx, -1, { footX: -28, footY: 0, color: '#1B5E50', shoe: { style: 'slipper', upper: '#F1D7A6', accent: '#8E1B3A' }, width: 33 });
      straightLeg(ctx, 1, { footX: 28, footY: 0, color: '#1B5E50', shoe: { style: 'slipper', upper: '#F1D7A6', accent: '#8E1B3A' }, width: 33 });
      drawTorsoShape(ctx, robe, { topHalf: 53, waistHalf: 45, top: -204, bottom: -88 });
      // lapels + piping
      pathPoly(ctx, [[-20, -203], [0, -158], [20, -203]], CREAM, INK, 5);
      ctx.beginPath();
      ctx.moveTo(-21, -203);
      ctx.lineTo(0, -154);
      ctx.lineTo(21, -203);
      ctx.strokeStyle = '#F5C86B';
      ctx.lineWidth = 5;
      ctx.stroke();
      // belt
      rr(ctx, -44, -110, 88, 15, 6);
      fillStroke(ctx, '#F5C86B', INK, 5);
      rr(ctx, -9, -112, 18, 19, 5);
      fillStroke(ctx, '#8E1B3A', INK, 4);
      // polka dots / robe pattern
      [[-28, -146], [26, -150], [-20, -130], [28, -128]].forEach(([x, y]) => circle(ctx, x, y, 4.5, '#F5C86B', null, 0));

      hairBack(ctx, 'bedhead', '#4A3A44');
      drawFace(ctx, img, CREAM);
      hairFront(ctx, 'bedhead', '#4A3A44');
      sleepMask(ctx, '#7C5CFF');

      const finale = m.pose === 'finale' || drop > 0.82;
      const wob = Math.sin(beat * (finale ? 1.8 : 1.1) + 1.2);
      const lift = finale ? 26 : 0;
      const aL = drawArm(ctx, -1, -102 + 12 * wob, -252 - lift - 16 * wob, { sleeve: robe, w: 28, bend: -1 });
      const aR = drawArm(ctx, 1, 108 - 12 * wob, -286 - lift * 0.6 + 20 * wob, { sleeve: robe, w: 28, bend: 1 });
      drawFork(ctx, aL.hand[0] - 2, aL.hand[1] - 14, { rot: 0.45 + 0.14 * wob, scale: 0.9 });
      drawFork(ctx, aR.hand[0] - 2, aR.hand[1] - 22, { rot: -0.25 - 0.12 * wob, scale: 0.98 });
    }
  });
}

// ───────────────────────── 6. SAX ─────────────────────────

export function drawSaxChar(ctx, c) {
  const { img, beat, u, roleIndex } = c;
  const m = c.motion || {};
  const kickL = m.kickL || 0;
  const kickR = m.kickR || 0;
  const energy = m.energy || 0;
  const palettes = [
    { suit: '#FF4F5E', pants: '#D7374B', lapel: '#FFD84D', hat: 'fedora', hatColor: '#FFF6E9', band: '#FF4F5E', hair: '#2B1A1A', hk: 'shag', shoe: '#FFF6E9', tie: '#2A1638' },
    { suit: '#FFC83D', pants: '#DBA518', lapel: '#2A1638', hat: 'headband', hatColor: '#2ED3C6', hair: '#6B3F1D', hk: 'fro', shoe: '#FFF6E9', tie: '#2A1638' },
    { suit: '#2ED3C6', pants: '#1BA8A0', lapel: '#FFD84D', hat: 'bowler', hatColor: '#6C4AB6', band: '#FFE45C', hair: '#3A2A2A', hk: 'bun', shoe: '#FFF6E9', tie: '#6C4AB6' },
    { suit: '#B08CFF', pants: '#8E68E0', lapel: '#FFD84D', hat: 'cap', hatColor: '#FFD84D', hair: '#2A1A2A', hk: 'curly', shoe: '#FFF6E9', tie: '#2A1638' },
    { suit: '#D7FF3F', pants: '#B3DC28', lapel: '#FF4FA3', hat: 'beanie', hatColor: '#FF4FA3', hair: '#2B1A2A', hk: 'curly', shoe: '#FFF6E9', tie: '#FF4FA3' },
  ];
  const p = palettes[roleIndex % 5];
  const chorus = Math.max(smooth(0.62, 0.7, u), energy * 0.85);
  const groove = Math.sin(beat * Math.PI * 0.5 + (roleIndex - 2) * 0.16);
  const bounce = Math.abs(Math.sin(beat * Math.PI + roleIndex * 0.16)) * (8 + 7 * chorus);
  const sway = groove * (8 + 6 * chorus) + Math.sin(beat * Math.PI * 2 + roleIndex * 0.5) * 4 * energy;
  const tilt = groove * (0.06 + 0.045 * chorus);
  const tiny = roleIndex === 4;
  const saxScale = tiny ? 0.8 : 1;
  const pump = Math.sin(beat * Math.PI + roleIndex * 0.2) * (5 + 3 * chorus + 3 * energy) + (tiny ? 12 : 0) + (m.pose === 'finale' ? 6 : 0);
  const saxRot = -0.04 + groove * (0.05 + 0.03 * energy);

  withBody(ctx, c, bounce, tilt, sway, () => {
    const tapL = Math.max(0, -Math.sin(beat * Math.PI + roleIndex * 0.3)) * (7 + 4 * chorus);
    const tapR = Math.max(0, Math.sin(beat * Math.PI + roleIndex * 0.3)) * (7 + 4 * chorus);
    const shoe = { style: 'platform', upper: p.shoe, sole: '#2A1638', accent: p.suit };
    flaredLeg(ctx, -1, { footX: -29 - kickL * 68, footY: -tapL - kickL * 56, color: p.pants, stripe: CREAM, shoe });
    flaredLeg(ctx, 1, { footX: 29 + kickR * 68, footY: -tapR - kickR * 56, color: p.pants, stripe: CREAM, shoe });

    drawTorsoShape(ctx, p.suit, { topHalf: 51, waistHalf: 42, top: -204, bottom: -88 });
    // shirt + tie
    pathPoly(ctx, [[-18, -203], [0, -156], [18, -203]], CREAM, INK, 5);
    pathPoly(ctx, [[-6, -198], [6, -198], [9, -160], [0, -142], [-9, -160]], p.tie, INK, 4.5);
    // lapels
    pathPoly(ctx, [[-22, -205], [-48, -197], [-12, -152], [-1, -168]], p.lapel, INK, 5);
    pathPoly(ctx, [[22, -205], [48, -197], [12, -152], [1, -168]], p.lapel, INK, 5);
    // belt / buttons
    circle(ctx, 0, -122, 4.5, '#FFD84D', INK, 3);
    circle(ctx, 0, -104, 4.5, '#FFD84D', INK, 3);
    rr(ctx, -42, -98, 84, 12, 5);
    fillStroke(ctx, '#2A1638', INK, 5);

    hairBack(ctx, p.hk, p.hair);
    drawFace(ctx, img, CREAM);
    hairFront(ctx, p.hk, p.hair);
    if (p.hat === 'fedora') hatFedora(ctx, p.hatColor, p.band);
    else if (p.hat === 'headband') headband(ctx, p.hatColor, false);
    else if (p.hat === 'bowler') hatBowler(ctx, p.hatColor, p.band);
    else if (p.hat === 'cap') hatCap(ctx, p.hatColor, p.lapel);
    else hatBeanie(ctx, p.hatColor, CREAM, '#FFE45C');

    // The saxophone
    drawSax(ctx, { dy: pump, rot: saxRot, scale: saxScale });

    // Hands ride the horn
    const upX = 30 + 27 * saxScale;
    const upY = -140 + (-176 + pump + 140) * saxScale;
    const loX = 30 + 20 * saxScale;
    const loY = -140 + (-128 + pump + 140) * saxScale;
    drawArm(ctx, -1, loX - 2, loY + 2, { sleeve: p.suit, w: 25, bend: 1 });
    drawArm(ctx, 1, upX - 2, upY + 2, { sleeve: p.suit, w: 25, bend: -1 });
    if (chorus > 0.35 || m.pose === 'finale') {
      sparkle(ctx, 58 + 12 * Math.sin(beat * 2), -206 + pump, 10 + 4 * Math.abs(Math.sin(beat * 3)), '#FFE45C', 0.8 + 0.2 * Math.sin(beat * 4), beat);
      sparkle(ctx, -62 + 10 * Math.cos(beat * 2), -226 - pump * 0.5, 8 + 3 * Math.abs(Math.cos(beat * 3)), '#FFE45C', 0.7 + 0.25 * Math.sin(beat * 5), -beat);
    }
  });
}

// ───────────────────────── dispatcher ─────────────────────────

export function drawCharacter(ctx, cfg) {
  switch (cfg.templateId) {
    case 'disco': return drawDiscoChar(ctx, cfg);
    case 'lastSlice': return drawHolidayChar(ctx, cfg);
    case 'breakroom': return drawOfficeChar(ctx, cfg);
    case 'funk': return drawFunkChar(ctx, cfg);
    case 'nocturne': return drawNocturneChar(ctx, cfg);
    case 'sax': return drawSaxChar(ctx, cfg);
    default: return drawDiscoChar(ctx, cfg);
  }
}
