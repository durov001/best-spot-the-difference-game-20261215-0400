// TIDEPOOL art — every creature is drawn from bezier silhouettes,
// gradients and soft shadows. No flat boxes, no plain circles: the pool
// has to feel like a place you would happily stare at twice.

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}
function grad(ctx, x0, y0, x1, y1, c0, c1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, c0); g.addColorStop(1, c1);
  return g;
}
function shadow(ctx, x, y, rx, ry, a = 0.18) {
  ctx.save();
  ctx.fillStyle = `rgba(20,40,50,${a})`;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function eye(ctx, x, y, r) {
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#22303c';
  ctx.beginPath(); ctx.arc(x + r * 0.25, y, r * 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x + r * 0.45, y - r * 0.3, r * 0.22, 0, Math.PI * 2); ctx.fill();
}
function smile(ctx, x, y, r) {
  ctx.strokeStyle = 'rgba(34,48,60,.75)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y, r, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
}
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- creatures
function crab(ctx, e) {
  const s = e.s;
  shadow(ctx, e.x, e.y + 20 * s, 34 * s, 8 * s);
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot * 0.4); ctx.scale(e.flip * s, s);
  ctx.strokeStyle = shade(e.color, 0.72); ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(side * 20, 6 + i * 5);
    ctx.quadraticCurveTo(side * 38, 2 + i * 7, side * 42, 16 + i * 4);
    ctx.stroke();
  }
  for (const side of [-1, 1]) { // claws
    ctx.fillStyle = grad(ctx, side * 30, -34, side * 30, -4, shade(e.color, 1.18), shade(e.color, 0.8));
    ctx.beginPath();
    ctx.moveTo(side * 16, -8);
    ctx.bezierCurveTo(side * 34, -36, side * 52, -30, side * 46, -14);
    ctx.bezierCurveTo(side * 42, -4, side * 30, -12, side * 28, -6);
    ctx.bezierCurveTo(side * 24, 2, side * 14, 0, side * 16, -8);
    ctx.fill();
  }
  ctx.fillStyle = grad(ctx, 0, -24, 0, 20, shade(e.color, 1.22), shade(e.color, 0.78));
  ctx.beginPath();
  ctx.moveTo(-30, 2);
  ctx.bezierCurveTo(-30, -20, -14, -26, 0, -26);
  ctx.bezierCurveTo(14, -26, 30, -20, 30, 2);
  ctx.bezierCurveTo(30, 16, 14, 20, 0, 20);
  ctx.bezierCurveTo(-14, 20, -30, 16, -30, 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.28)';
  ctx.beginPath(); ctx.ellipse(-10, -14, 13, 6, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = shade(e.color, 0.7); ctx.lineWidth = 3.5;
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(side * 8, -22);
    ctx.quadraticCurveTo(side * 10, -32, side * 11, -36); ctx.stroke();
    eye(ctx, side * 11, -39, 5.5);
  }
  smile(ctx, 0, -6, 7);
  ctx.fillStyle = 'rgba(255,150,150,.55)';
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(side * 17, -4, 6, 3.6, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function star(ctx, e) {
  const s = e.s;
  shadow(ctx, e.x, e.y + 16 * s, 26 * s, 7 * s);
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot); ctx.scale(s, s);
  ctx.fillStyle = grad(ctx, 0, -30, 0, 26, shade(e.color, 1.25), shade(e.color, 0.75));
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    const a2 = a + Math.PI / 5;
    const tx = Math.cos(a) * 30, ty = Math.sin(a) * 30;
    const vx = Math.cos(a2) * 13, vy = Math.sin(a2) * 13;
    if (i === 0) ctx.moveTo(tx, ty);
    else ctx.quadraticCurveTo(Math.cos(a - Math.PI / 5) * 13, Math.sin(a - Math.PI / 5) * 13, tx, ty);
    ctx.quadraticCurveTo(tx * 0.72, ty * 0.72, vx, vy);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  const r = seeded(e.seed);
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2, d = 6 + r() * 17;
    ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  eye(ctx, -6, -3, 4); eye(ctx, 6, -3, 4); smile(ctx, 0, 2, 5);
  ctx.restore();
}

function anemone(ctx, e) {
  const s = e.s;
  shadow(ctx, e.x, e.y + 14 * s, 24 * s, 6 * s, 0.14);
  ctx.save(); ctx.translate(e.x, e.y); ctx.scale(s, s);
  ctx.fillStyle = grad(ctx, 0, -6, 0, 18, shade(e.color, 0.85), shade(e.color, 0.55));
  ctx.beginPath();
  ctx.moveTo(-20, 16);
  ctx.bezierCurveTo(-22, 0, -10, -8, 0, -8);
  ctx.bezierCurveTo(10, -8, 22, 0, 20, 16);
  ctx.bezierCurveTo(8, 20, -8, 20, -20, 16);
  ctx.fill();
  const r = seeded(e.seed);
  for (let i = 0; i < 15; i++) {
    const a = Math.PI * (0.08 + 0.84 * (i / 14));
    const bx = Math.cos(a) * 15, by = -6 - Math.sin(a) * 4;
    const len = 20 + r() * 12;
    const tx = bx + Math.cos(a) * len * 0.8, ty = by - Math.sin(a) * len;
    ctx.strokeStyle = shade(e.color, 1.05); ctx.lineWidth = 5.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx + Math.cos(a) * len * 0.4, by - len * 0.55, tx, ty);
    ctx.stroke();
    ctx.fillStyle = shade(e.color, 1.35);
    ctx.beginPath(); ctx.arc(tx, ty, 4.2, 0, Math.PI * 2); ctx.fill();
  }
  eye(ctx, -5, 6, 3.4); eye(ctx, 5, 6, 3.4); smile(ctx, 0, 9, 4);
  ctx.restore();
}

function shell(ctx, e) {
  const s = e.s;
  shadow(ctx, e.x, e.y + 12 * s, 24 * s, 6 * s);
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot * 0.5); ctx.scale(s, s);
  const fan = (lift) => {
    ctx.fillStyle = grad(ctx, 0, -26, 0, 14, shade(e.color, 1.18), shade(e.color, 0.72));
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.bezierCurveTo(-26, 6 - lift, -28, -18 - lift, -14, -24 - lift);
    ctx.bezierCurveTo(-6, -29 - lift, 6, -29 - lift, 14, -24 - lift);
    ctx.bezierCurveTo(28, -18 - lift, 26, 6 - lift, 0, 12);
    ctx.fill();
    ctx.strokeStyle = shade(e.color, 0.68); ctx.lineWidth = 2;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(0, 10);
      ctx.quadraticCurveTo(i * 6, -8 - lift, i * 7.5, -23 - lift + Math.abs(i) * 2.4);
      ctx.stroke();
    }
  };
  if (e.open) {
    ctx.save(); ctx.translate(0, 10); ctx.rotate(-0.5); ctx.translate(0, -10); fan(4); ctx.restore();
    ctx.fillStyle = grad(ctx, 0, -4, 0, 14, '#fff7e8', shade(e.color, 0.9));
    ctx.beginPath(); ctx.ellipse(0, 8, 20, 9, 0, 0, Math.PI * 2); ctx.fill();
    const pg = ctx.createRadialGradient(-3, -6, 1, 0, -2, 11);
    pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.55, '#ffe9f2'); pg.addColorStop(1, '#e8b8cc');
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(0, -2, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    ctx.beginPath(); ctx.arc(-3.5, -6, 3, 0, Math.PI * 2); ctx.fill();
  } else {
    fan(0);
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath(); ctx.ellipse(-8, -14, 9, 5, -0.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function fish(ctx, e) {
  const s = e.s;
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot * 0.5); ctx.scale(e.flip * s, s);
  ctx.fillStyle = shade(e.color, 0.78);
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.bezierCurveTo(-30, -14, -36, -16, -34, -4);
  ctx.bezierCurveTo(-33, 2, -33, 6, -34, 12);
  ctx.bezierCurveTo(-28, 14, -20, 8, -16, 0);
  ctx.fill();
  ctx.fillStyle = grad(ctx, 0, -16, 0, 16, shade(e.color, 1.25), shade(e.color, 0.78));
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.bezierCurveTo(-8, -16, 12, -17, 24, -4);
  ctx.bezierCurveTo(28, 0, 28, 2, 24, 6);
  ctx.bezierCurveTo(12, 17, -8, 16, -18, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const x of [-4, 5]) {
    ctx.beginPath(); ctx.moveTo(x, -12);
    ctx.quadraticCurveTo(x + 4, 0, x, 12); ctx.stroke();
  }
  ctx.fillStyle = shade(e.color, 0.85);
  ctx.beginPath();
  ctx.moveTo(-2, 6);
  ctx.bezierCurveTo(4, 16, 12, 16, 10, 8);
  ctx.bezierCurveTo(6, 4, 0, 3, -2, 6);
  ctx.fill();
  eye(ctx, 16, -3, 4.6);
  ctx.strokeStyle = 'rgba(34,48,60,.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(24, 3, 3.4, 0.3, 2.2); ctx.stroke();
  ctx.restore();
}

function weed(ctx, e) {
  const s = e.s;
  ctx.save(); ctx.translate(e.x, e.y); ctx.scale(s, s);
  const r = seeded(e.seed);
  for (let i = -2; i <= 2; i++) {
    const h = 52 + r() * 30 - Math.abs(i) * 7;
    const sway = (r() - 0.5) * 22;
    ctx.fillStyle = grad(ctx, 0, 0, 0, -h, shade(e.color, 0.7), shade(e.color, 1.3));
    ctx.beginPath();
    ctx.moveTo(i * 7 - 4, 4);
    ctx.bezierCurveTo(i * 7 - 6, -h * 0.4, i * 7 + sway - 4, -h * 0.7, i * 7 + sway, -h);
    ctx.bezierCurveTo(i * 7 + sway + 5, -h * 0.7, i * 7 + 6, -h * 0.4, i * 7 + 4, 4);
    ctx.bezierCurveTo(i * 7, 7, i * 7 - 3, 7, i * 7 - 4, 4);
    ctx.fill();
  }
  ctx.restore();
}

function urchin(ctx, e) {
  const s = e.s;
  shadow(ctx, e.x, e.y + 14 * s, 22 * s, 6 * s);
  ctx.save(); ctx.translate(e.x, e.y); ctx.scale(s, s);
  const r = seeded(e.seed);
  ctx.strokeStyle = shade(e.color, 0.85); ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + r() * 0.15;
    const len = 24 + r() * 9;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 9);
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len * 0.92);
    ctx.stroke();
  }
  ctx.fillStyle = grad(ctx, 0, -16, 0, 16, shade(e.color, 1.5), shade(e.color, 0.8));
  ctx.beginPath(); ctx.ellipse(0, 0, 17, 15, 0, 0, Math.PI * 2); ctx.fill();
  eye(ctx, -5.5, -2, 3.8); eye(ctx, 5.5, -2, 3.8); smile(ctx, 0, 3, 4.5);
  ctx.restore();
}

function hermit(ctx, e) {
  const s = e.s;
  shadow(ctx, e.x, e.y + 14 * s, 26 * s, 6.5 * s);
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot * 0.3); ctx.scale(e.flip * s, s);
  ctx.strokeStyle = '#c96f4a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(6 + i * 5, 10);
    ctx.quadraticCurveTo(14 + i * 6, 14, 18 + i * 6, 18); ctx.stroke();
  }
  ctx.fillStyle = grad(ctx, -24, -26, 6, 14, shade(e.color, 1.2), shade(e.color, 0.7));
  ctx.beginPath();
  ctx.moveTo(8, 12);
  ctx.bezierCurveTo(-16, 16, -30, 2, -27, -12);
  ctx.bezierCurveTo(-24, -27, -6, -32, 3, -24);
  ctx.bezierCurveTo(12, -16, 14, 4, 8, 12);
  ctx.fill();
  ctx.strokeStyle = shade(e.color, 0.62); ctx.lineWidth = 2.6;
  for (const rr of [19, 13, 7.5]) {
    ctx.beginPath(); ctx.arc(-9, -8, rr, 0.4, Math.PI * 1.75); ctx.stroke();
  }
  ctx.fillStyle = '#e8845c';
  ctx.beginPath(); ctx.ellipse(15, 2, 11, 9, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(22, 8);
  ctx.bezierCurveTo(32, -2, 40, 2, 36, 10);
  ctx.bezierCurveTo(33, 16, 24, 15, 22, 8);
  ctx.fill();
  ctx.strokeStyle = '#c96f4a'; ctx.lineWidth = 2.6;
  for (const dx of [11, 18]) {
    ctx.beginPath(); ctx.moveTo(dx, -5);
    ctx.quadraticCurveTo(dx + 1, -13, dx + 3, -16); ctx.stroke();
    eye(ctx, dx + 3.5, -18, 4);
  }
  smile(ctx, 16, 4, 4.5);
  ctx.restore();
}

function seahorse(ctx, e) {
  const s = e.s;
  ctx.save(); ctx.translate(e.x, e.y); ctx.scale(e.flip * s, s);
  ctx.fillStyle = shade(e.color, 0.82);
  ctx.beginPath();
  ctx.moveTo(-8, -6);
  ctx.bezierCurveTo(-24, -16, -28, -4, -18, 4);
  ctx.bezierCurveTo(-12, 8, -6, 4, -8, -6);
  ctx.fill();
  ctx.fillStyle = grad(ctx, -6, -34, 12, 34, shade(e.color, 1.28), shade(e.color, 0.75));
  ctx.beginPath();
  ctx.moveTo(2, -34);
  ctx.bezierCurveTo(12, -32, 14, -24, 10, -18);
  ctx.bezierCurveTo(20, -16, 24, -12, 22, -9);
  ctx.bezierCurveTo(18, -6, 12, -8, 9, -6);
  ctx.bezierCurveTo(16, 2, 16, 14, 8, 22);
  ctx.bezierCurveTo(0, 30, -12, 30, -14, 22);
  ctx.bezierCurveTo(-15, 15, -6, 13, -3, 18);
  ctx.bezierCurveTo(0, 22, 5, 20, 5, 14);
  ctx.bezierCurveTo(4, 4, -6, -2, -6, -14);
  ctx.bezierCurveTo(-6, -26, -4, -33, 2, -34);
  ctx.fill();
  ctx.strokeStyle = shade(e.color, 0.68); ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-4, -8 + i * 8);
    ctx.quadraticCurveTo(6, -5 + i * 8, 12, -8 + i * 8);
    ctx.stroke();
  }
  ctx.fillStyle = shade(e.color, 1.1);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(-2 + i * 5, -36 - (i === 1 ? 4 : 0), 3.4, 0, Math.PI * 2); ctx.fill();
  }
  eye(ctx, 7, -22, 4.2);
  ctx.restore();
}

function coral(ctx, e) {
  const s = e.s;
  shadow(ctx, e.x, e.y + 12 * s, 24 * s, 6 * s, 0.14);
  ctx.save(); ctx.translate(e.x, e.y); ctx.scale(s, s);
  ctx.lineCap = 'round';
  const branch = (x, y, a, len, w, depth) => {
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    ctx.strokeStyle = shade(e.color, 0.82 + depth * 0.1); ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.5 + 3, y + Math.sin(a) * len * 0.5, x2, y2);
    ctx.stroke();
    ctx.fillStyle = shade(e.color, 1.3);
    ctx.beginPath(); ctx.arc(x2, y2, w * 0.62, 0, Math.PI * 2); ctx.fill();
    if (depth < 2) {
      branch(x2, y2, a - 0.55, len * 0.68, w * 0.72, depth + 1);
      branch(x2, y2, a + 0.5, len * 0.62, w * 0.68, depth + 1);
    }
  };
  branch(-8, 12, -Math.PI / 2 - 0.35, 30, 9, 0);
  branch(6, 12, -Math.PI / 2 + 0.3, 36, 10, 0);
  branch(0, 12, -Math.PI / 2, 24, 8, 0);
  ctx.restore();
}

function jelly(ctx, e) {
  const s = e.s;
  ctx.save(); ctx.translate(e.x, e.y); ctx.scale(s, s);
  ctx.globalAlpha = 0.92;
  ctx.strokeStyle = shade(e.color, 0.95); ctx.lineWidth = 3.6; ctx.lineCap = 'round';
  const r = seeded(e.seed);
  for (let i = -2; i <= 2; i++) {
    const wob = (r() - 0.5) * 10;
    ctx.beginPath(); ctx.moveTo(i * 8, 8);
    ctx.bezierCurveTo(i * 8 + wob, 20, i * 8 - wob, 30, i * 8 + wob * 0.6, 42 + r() * 8);
    ctx.stroke();
  }
  const g = ctx.createRadialGradient(-8, -16, 4, 0, -4, 34);
  g.addColorStop(0, shade(e.color, 1.45)); g.addColorStop(1, shade(e.color, 0.85));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-26, 10);
  ctx.bezierCurveTo(-28, -14, -14, -28, 0, -28);
  ctx.bezierCurveTo(14, -28, 28, -14, 26, 10);
  ctx.bezierCurveTo(18, 4, 12, 12, 6, 7);
  ctx.bezierCurveTo(0, 2, -6, 12, -12, 7);
  ctx.bezierCurveTo(-18, 3, -22, 13, -26, 10);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  for (const [x, y, rr] of [[-12, -16, 4], [8, -20, 3], [14, -8, 2.6]]) {
    ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill();
  }
  eye(ctx, -6, -6, 3.8); eye(ctx, 6, -6, 3.8); smile(ctx, 0, -1, 4.5);
  ctx.restore();
}

function boat(ctx, e) {
  const s = e.s;
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot * 0.4); ctx.scale(e.flip * s, s);
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  ctx.beginPath(); ctx.ellipse(0, 20, 40, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = grad(ctx, 0, -44, 0, 4, shade(e.color, 1.15), shade(e.color, 0.8));
  ctx.beginPath();
  ctx.moveTo(0, -46); ctx.lineTo(26, 2); ctx.lineTo(0, 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade(e.color, 0.72);
  ctx.beginPath();
  ctx.moveTo(0, -46); ctx.lineTo(-22, 2); ctx.lineTo(0, 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fdf6e3';
  ctx.beginPath();
  ctx.moveTo(-40, 4); ctx.lineTo(40, 4); ctx.lineTo(24, 20); ctx.lineTo(-24, 20);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(-40, 4); ctx.lineTo(0, 4); ctx.lineTo(-8, 20); ctx.lineTo(-24, 20);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b8a67e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-40, 4); ctx.lineTo(40, 4); ctx.stroke();
  ctx.restore();
}

function lighthouse(ctx, e) {
  const s = e.s;
  ctx.save(); ctx.translate(e.x, e.y); ctx.scale(s, s);
  // rock it stands on
  ctx.fillStyle = grad(ctx, 0, 30, 0, 86, '#7d7468', '#4e463e');
  ctx.beginPath();
  ctx.moveTo(-52, 86);
  ctx.bezierCurveTo(-48, 48, -26, 34, 0, 36);
  ctx.bezierCurveTo(28, 34, 50, 52, 54, 86);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.16)';
  ctx.beginPath(); ctx.ellipse(-18, 52, 20, 9, -0.5, 0, Math.PI * 2); ctx.fill();
  // tower with stripes (clip to tapered silhouette)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-17, 40); ctx.lineTo(-12, -52); ctx.lineTo(12, -52); ctx.lineTo(17, 40);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = '#f7f2e4'; ctx.fillRect(-20, -54, 40, 96);
  ctx.fillStyle = e.stripes;
  for (const y of [-44, -16, 12]) ctx.fillRect(-20, y, 40, 15);
  ctx.fillStyle = 'rgba(0,0,0,.13)'; ctx.fillRect(4, -54, 16, 96);
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-14, -54, 7, 96);
  ctx.restore();
  ctx.strokeStyle = 'rgba(40,40,50,.35)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-17, 40); ctx.lineTo(-12, -52); ctx.lineTo(12, -52); ctx.lineTo(17, 40);
  ctx.stroke();
  // door + window
  ctx.fillStyle = '#4a3b30';
  ctx.beginPath();
  ctx.moveTo(-6, 40); ctx.lineTo(-6, 24);
  ctx.quadraticCurveTo(0, 17, 6, 24); ctx.lineTo(6, 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd93d';
  ctx.beginPath(); ctx.arc(0, -24, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a3b30'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, -24, 5, 0, Math.PI * 2); ctx.stroke();
  // gallery + lamp + roof
  ctx.fillStyle = '#3c4654'; ctx.fillRect(-17, -60, 34, 8);
  const lg = ctx.createRadialGradient(0, -70, 2, 0, -70, 20);
  lg.addColorStop(0, '#fffbe8'); lg.addColorStop(0.5, '#ffd93d'); lg.addColorStop(1, 'rgba(255,217,61,.15)');
  ctx.fillStyle = lg;
  ctx.beginPath(); ctx.arc(0, -70, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3b0'; ctx.fillRect(-8, -80, 16, 20);
  ctx.strokeStyle = '#3c4654'; ctx.lineWidth = 2.4; ctx.strokeRect(-8, -80, 16, 20);
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(-14, -80); ctx.quadraticCurveTo(0, -100, 14, -80); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -94, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function bird(ctx, e) {
  const s = e.s;
  ctx.save(); ctx.translate(e.x, e.y); ctx.scale(e.flip * s, s);
  ctx.strokeStyle = e.color; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, 2);
  ctx.quadraticCurveTo(-11, -9, 0, 0);
  ctx.quadraticCurveTo(11, -9, 22, 2);
  ctx.stroke();
  ctx.fillStyle = '#f7f2e4';
  ctx.beginPath(); ctx.ellipse(2, 3, 9, 5, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb703';
  ctx.beginPath();
  ctx.moveTo(10, 1); ctx.lineTo(17, 3.4); ctx.lineTo(10, 5.4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#22303c';
  ctx.beginPath(); ctx.arc(7, 0.6, 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function cloud(ctx, e) {
  const s = e.s;
  ctx.save(); ctx.translate(e.x, e.y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(90,120,150,.16)';
  ctx.beginPath(); ctx.ellipse(3, 12, 42, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = grad(ctx, 0, -24, 0, 14, '#ffffff', '#dcecf5');
  ctx.beginPath();
  ctx.moveTo(-40, 10);
  ctx.bezierCurveTo(-46, -4, -32, -12, -22, -8);
  ctx.bezierCurveTo(-18, -24, 2, -28, 10, -16);
  ctx.bezierCurveTo(24, -20, 38, -10, 36, 2);
  ctx.bezierCurveTo(44, 6, 40, 14, 28, 14);
  ctx.lineTo(-28, 14);
  ctx.bezierCurveTo(-38, 14, -39, 12, -40, 10);
  ctx.fill();
  ctx.restore();
}

const PAINTERS = {
  crab, star, anemone, shell, fish, weed, urchin, hermit,
  seahorse, coral, jelly, boat, lighthouse, bird, cloud,
};
const LAYER = {
  cloud: 1, bird: 2, lighthouse: 3, jelly: 4, boat: 5, weed: 6, coral: 7,
  anemone: 8, fish: 9, seahorse: 10, urchin: 11, star: 12, shell: 13,
  hermit: 14, crab: 15,
};

// ---------------------------------------------------------------- background
function rockShape(ctx, cx, cy, rx, ry, c0, c1, seed) {
  const r = seeded(seed);
  ctx.fillStyle = grad(ctx, cx, cy - ry, cx, cy + ry, c0, c1);
  ctx.beginPath();
  const pts = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const d = 0.78 + r() * 0.3;
    pts.push([cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d]);
  }
  ctx.moveTo((pts[0][0] + pts[8][0]) / 2, (pts[0][1] + pts[8][1]) / 2);
  for (let i = 0; i < 9; i++) {
    const p = pts[i], q = pts[(i + 1) % 9];
    ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.14)';
  ctx.beginPath(); ctx.ellipse(cx - rx * 0.3, cy - ry * 0.42, rx * 0.42, ry * 0.3, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.12)';
  ctx.beginPath(); ctx.ellipse(cx + rx * 0.34, cy + ry * 0.4, rx * 0.4, ry * 0.3, -0.3, 0, Math.PI * 2); ctx.fill();
}

export function drawPanel(ctx, built, entities, opts = {}) {
  const sc = built.scene;
  const W = 600, H = 540;
  const tide = opts.tide || 0;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();

  // full-panel base so no frame colour can ever show through a gap
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, sc.sky[1], shade(sc.sand, 0.92));
  ctx.fillRect(0, 0, W, H);
  // sky
  ctx.fillStyle = grad(ctx, 0, 0, 0, 250, sc.sky[0], sc.sky[1]);
  ctx.fillRect(0, 0, W, 260);
  if (sc.mood === 'stars') {
    const r = seeded(sc.seed + 5);
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    for (let i = 0; i < 70; i++) {
      const x = r() * W, y = r() * 210, rad = 0.8 + r() * 1.7;
      ctx.globalAlpha = 0.35 + r() * 0.65;
      ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // sun / moon with halo
  const [sx, sy, sr, scol] = sc.sun;
  const halo = ctx.createRadialGradient(sx, sy, sr * 0.4, sx, sy, sr * 3.1);
  halo.addColorStop(0, scol + 'aa'); halo.addColorStop(1, scol + '00');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(sx, sy, sr * 3.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = grad(ctx, sx, sy - sr, sx, sy + sr, shade(scol, 1.15), shade(scol, 0.88));
  ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  if (sc.mood === 'stars') { // crescent shadow + craters
    ctx.fillStyle = sc.sky[0];
    ctx.beginPath(); ctx.arc(sx + sr * 0.45, sy - sr * 0.25, sr * 0.82, 0, Math.PI * 2); ctx.fill();
  }
  if (sc.mood === 'rays') {
    ctx.fillStyle = 'rgba(255,240,190,.16)';
    for (let i = 0; i < 5; i++) {
      const a = 0.5 + i * 0.42;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(a) * 620, sy + Math.sin(a) * 620);
      ctx.lineTo(sx + Math.cos(a + 0.16) * 620, sy + Math.sin(a + 0.16) * 620);
      ctx.closePath(); ctx.fill();
    }
  }

  // distant island silhouettes on the horizon
  ctx.fillStyle = shade(sc.sea, 0.62);
  ctx.beginPath();
  ctx.moveTo(-10, 218);
  ctx.bezierCurveTo(40, 178, 96, 172, 140, 196);
  ctx.bezierCurveTo(168, 210, 196, 214, 230, 218);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade(sc.sea, 0.72);
  ctx.beginPath();
  ctx.moveTo(330, 218);
  ctx.bezierCurveTo(366, 192, 414, 190, 448, 206);
  ctx.bezierCurveTo(470, 214, 492, 216, 520, 218);
  ctx.closePath(); ctx.fill();
  // far-off gulls
  ctx.strokeStyle = 'rgba(40,60,80,.55)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  for (const [gx2, gy2, gw] of [[252, 128, 15], [306, 108, 11], [470, 138, 13], [70, 150, 10]]) {
    ctx.beginPath();
    ctx.moveTo(gx2 - gw, gy2);
    ctx.quadraticCurveTo(gx2 - gw / 2, gy2 - gw * 0.55, gx2, gy2);
    ctx.quadraticCurveTo(gx2 + gw / 2, gy2 - gw * 0.55, gx2 + gw, gy2);
    ctx.stroke();
  }

  // sea band with wave scallops
  ctx.fillStyle = grad(ctx, 0, 196, 0, 300, shade(sc.sea, 1.12), shade(sc.sea, 0.8));
  ctx.beginPath();
  ctx.moveTo(0, 214);
  for (let x = 0; x <= W; x += 50) ctx.quadraticCurveTo(x + 25, 202, x + 50, 214);
  ctx.lineTo(W, 306); ctx.lineTo(0, 306); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  const wr = seeded(sc.seed + 9);
  for (let i = 0; i < 16; i++) {
    const x = 20 + wr() * 560, y = 228 + wr() * 58, w = 16 + wr() * 26;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 6, x + w, y); ctx.stroke();
  }
  if (sc.mood === 'lamp') { // lighthouse beam
    const beam = ctx.createLinearGradient(502, 98, 60, 210);
    beam.addColorStop(0, 'rgba(255,230,140,.5)'); beam.addColorStop(1, 'rgba(255,230,140,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(502, 98); ctx.lineTo(40, 168); ctx.lineTo(70, 246); ctx.closePath(); ctx.fill();
  }

  // distant headland + mid rocks the crabs sit on
  rockShape(ctx, 66, 300, 130, 52, shade(sc.rock, 1.05), shade(sc.rockDark, 1), sc.seed + 21);
  rockShape(ctx, 540, 296, 120, 50, shade(sc.rock, 1.05), shade(sc.rockDark, 1), sc.seed + 22);
  rockShape(ctx, 112, 356, 104, 56, sc.rock, sc.rockDark, sc.seed + 23);
  rockShape(ctx, 486, 350, 100, 54, sc.rock, sc.rockDark, sc.seed + 24);

  // sandy shore the pool sits in
  ctx.fillStyle = grad(ctx, 0, 300, 0, 540, shade(sc.sand, 1.02), shade(sc.sand, 0.84));
  ctx.beginPath(); ctx.ellipse(300, 442, 306, 124, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(0, 470, W, 70);

  // the pool itself
  const poolG = ctx.createRadialGradient(300, 400, 60, 300, 436, 320);
  poolG.addColorStop(0, shade(sc.pool, 1.18));
  poolG.addColorStop(0.7, sc.pool);
  poolG.addColorStop(1, sc.deep);
  ctx.fillStyle = poolG;
  ctx.beginPath(); ctx.ellipse(300, 436, 292, 112, 0, 0, Math.PI * 2); ctx.fill();
  // caustic light arcs
  ctx.strokeStyle = 'rgba(255,255,255,.34)'; ctx.lineWidth = 3;
  const cr = seeded(sc.seed + 31);
  for (let i = 0; i < 22; i++) {
    const x = 60 + cr() * 480, y = 366 + cr() * 140, w = 22 + cr() * 44;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 7, x + w, y); ctx.stroke();
  }
  // sandy shallows at the bottom
  ctx.fillStyle = grad(ctx, 0, 472, 0, H, shade(sc.sand, 1.05), shade(sc.sand, 0.86));
  ctx.beginPath();
  ctx.moveTo(0, 506);
  ctx.bezierCurveTo(140, 478, 260, 496, 380, 488);
  ctx.bezierCurveTo(480, 482, 550, 494, W, 502);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  const pr = seeded(sc.seed + 41);
  ctx.fillStyle = 'rgba(150,120,80,.35)';
  for (let i = 0; i < 46; i++) {
    ctx.beginPath();
    ctx.ellipse(pr() * W, 498 + pr() * 38, 2.4 + pr() * 3.4, 1.6 + pr() * 2, pr(), 0, Math.PI * 2);
    ctx.fill();
  }
  // foreground corner rocks frame the pool
  rockShape(ctx, -16, 528, 96, 52, shade(sc.rock, 0.92), sc.rockDark, sc.seed + 51);
  rockShape(ctx, 616, 524, 100, 56, shade(sc.rock, 0.92), sc.rockDark, sc.seed + 52);

  // creatures, back to front
  const sorted = [...entities].sort((a, b) => LAYER[a.type] - LAYER[b.type]);
  for (const e of sorted) PAINTERS[e.type](ctx, e);

  if (sc.mood === 'rain') {
    ctx.strokeStyle = 'rgba(220,235,250,.55)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    const rr = seeded(sc.seed + 61);
    for (let i = 0; i < 90; i++) {
      const x = rr() * (W + 60) - 30, y = rr() * H;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 17); ctx.stroke();
    }
  }
  if (sc.mood === 'bubbles') {
    const br = seeded(sc.seed + 71);
    for (let i = 0; i < 34; i++) {
      const x = 50 + br() * 500, y = 356 + br() * 160, rad = 2 + br() * 5;
      ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.beginPath(); ctx.arc(x - rad * 0.35, y - rad * 0.35, rad * 0.28, 0, Math.PI * 2); ctx.fill();
    }
  }

  // the rising tide: identical on both panels, climbs as you find diffs
  if (tide > 0.01) {
    const ty = H - 16 - tide * 62;
    const tg = ctx.createLinearGradient(0, ty, 0, H);
    tg.addColorStop(0, 'rgba(90,200,230,.34)');
    tg.addColorStop(1, 'rgba(30,120,180,.5)');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(0, ty + 6);
    for (let x = 0; x <= W; x += 60) ctx.quadraticCurveTo(x + 30, ty - 7, x + 60, ty + 6);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(0, ty + 6);
    for (let x = 0; x <= W; x += 60) ctx.quadraticCurveTo(x + 30, ty - 7, x + 60, ty + 6);
    ctx.stroke();
  }
  ctx.restore();
}
