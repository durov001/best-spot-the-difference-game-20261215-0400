// SECOND CANVAS — painting renderer.
//
// Every canvas is drawn live: layered gradient skies/walls, bezier
// silhouettes, soft shadows, brush-stroke texture and a vignette.
// The forgery is the identical element list with registered tells
// applied (see data.js), so the pair always matches except where the
// forger slipped. No image assets.

import { PALETTES, rng } from './data.js';

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}
function blob(ctx, pts) {
  ctx.beginPath();
  const n = pts.length;
  let mx = (pts[0][0] + pts[n - 1][0]) / 2, my = (pts[0][1] + pts[n - 1][1]) / 2;
  ctx.moveTo(mx, my);
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  }
  ctx.closePath();
}
function ell(ctx, x, y, rx, ry, rot) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
}
function poly(ctx, pts) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}

// ---- backgrounds -------------------------------------------------------
const INTERIOR = new Set(['portrait', 'stilllife']);
const SEA = new Set(['harbor', 'lighthouse', 'galleon', 'bridge', 'pier', 'balloon']);

export function paintBackground(ctx, p, x, y, w, h) {
  const pal = PALETTES[p.pal];
  const r = rng(p.seed * 7 + 13);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  if (INTERIOR.has(p.genre)) {
    ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, shade(pal.mid, 1.5)], [0.72, shade(pal.mid, 1.12)], [1, shade(pal.ground, 0.85)]]);
    ctx.fillRect(x, y, w, h);
    // wall panels
    ctx.strokeStyle = 'rgba(255,240,200,0.16)'; ctx.lineWidth = Math.max(1, w * 0.004);
    for (let i = 0; i < 4; i++) {
      const px = x + w * (0.06 + i * 0.24);
      ctx.strokeRect(px, y + h * 0.07, w * 0.19, h * 0.55);
      ctx.strokeRect(px + w * 0.015, y + h * 0.10, w * 0.16, h * 0.49);
    }
    // floor + rug
    ctx.fillStyle = grad(ctx, x, y + h * 0.72, x, y + h, [[0, shade(pal.ground, 1.5)], [1, shade(pal.ground, 0.7)]]);
    ctx.fillRect(x, y + h * 0.72, w, h * 0.28);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    for (let i = 0; i < 9; i++) {
      ctx.beginPath(); ctx.moveTo(x + w * i / 8, y + h); ctx.lineTo(x + w * (0.5 + (i / 8 - 0.5) * 0.55), y + h * 0.72); ctx.stroke();
    }
    const rugAcc = pal.acc[Math.floor(r() * pal.acc.length)];
    ell(ctx, x + w * 0.5, y + h * 0.9, w * 0.34, h * 0.075);
    ctx.fillStyle = shade(rugAcc, 0.72); ctx.fill();
    ell(ctx, x + w * 0.5, y + h * 0.9, w * 0.27, h * 0.052);
    ctx.strokeStyle = pal.acc[1]; ctx.lineWidth = w * 0.006; ctx.stroke();
    ell(ctx, x + w * 0.5, y + h * 0.9, w * 0.16, h * 0.03);
    ctx.strokeStyle = 'rgba(255,240,200,0.5)'; ctx.lineWidth = w * 0.0035; ctx.stroke();
    // window light shaft, side seeded per painting
    const flipLight = r() > 0.5, lx = flipLight ? 0.28 : 0.72;
    const lg = grad(ctx, x + w * lx, y, x + w * (1 - lx), y + h, [[0, 'rgba(255,236,180,0.22)'], [1, 'rgba(255,236,180,0)']]);
    ctx.fillStyle = lg;
    if (flipLight) poly(ctx, [[x + w * 0.05, y], [x + w * 0.32, y], [x + w * 0.78, y + h], [x + w * 0.38, y + h]]);
    else poly(ctx, [[x + w * 0.68, y], [x + w * 0.95, y], [x + w * 0.62, y + h], [x + w * 0.22, y + h]]);
    ctx.fill();
  } else {
    ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, shade(pal.sky[1], 1.02)], [0.42, pal.sky[0]], [0.74, pal.sky[1]], [1, shade(pal.sky[1], 0.8)]]);
    ctx.fillRect(x, y, w, h);
    // layered cloud banks: three depths of gradient puffs so no sky
    // is ever a flat empty wash (identical on both canvases — the
    // background is never a tell, only the elements are)
    for (let layer = 0; layer < 3; layer++) {
      const ly = y + h * (0.05 + layer * 0.13), alpha = 0.09 + layer * 0.08;
      for (let i = 0; i < 7; i++) {
        const cxp = x + w * (r() * 1.1 - 0.05), cyp = ly + (r() - 0.5) * h * 0.07;
        const rx = w * (0.10 + r() * 0.15), ry = rx * (0.30 + r() * 0.14);
        const cg = ctx.createRadialGradient(cxp, cyp - ry * 0.5, rx * 0.1, cxp, cyp, rx);
        cg.addColorStop(0, `rgba(255,248,232,${alpha + 0.09})`);
        cg.addColorStop(0.65, `rgba(255,226,196,${alpha})`);
        cg.addColorStop(1, 'rgba(255,214,190,0)');
        ctx.fillStyle = cg;
        ell(ctx, cxp, cyp, rx, ry); ctx.fill();
        ell(ctx, cxp - rx * 0.45, cyp + ry * 0.35, rx * 0.55, ry * 0.7); ctx.fill();
        ell(ctx, cxp + rx * 0.5, cyp + ry * 0.3, rx * 0.6, ry * 0.75); ctx.fill();
      }
    }
    // distant birds, tiny and far (texture, not elements)
    ctx.strokeStyle = 'rgba(43,29,46,0.45)'; ctx.lineWidth = Math.max(1, w * 0.0022); ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const bx = x + w * (0.06 + r() * 0.88), by = y + h * (0.06 + r() * 0.3), bs = w * (0.008 + r() * 0.01);
      ctx.beginPath();
      ctx.moveTo(bx - bs, by); ctx.quadraticCurveTo(bx - bs * 0.4, by - bs * 0.8, bx, by);
      ctx.quadraticCurveTo(bx + bs * 0.4, by - bs * 0.8, bx + bs, by); ctx.stroke();
    }
    // far ridge / skyline silhouette
    ctx.fillStyle = pal.far; ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.moveTo(x, y + h * 0.62);
    let fx = 0;
    while (fx < 1) {
      const step = 0.13 + r() * 0.12;
      ctx.quadraticCurveTo(x + w * (fx + step / 2), y + h * (0.40 + r() * 0.13), x + w * Math.min(1, fx + step), y + h * (0.52 + r() * 0.09));
      fx += step;
    }
    ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    // ridge shading strokes so the far layer has grain, not flat fill
    ctx.strokeStyle = 'rgba(255,238,210,0.20)'; ctx.lineWidth = Math.max(1, w * 0.003);
    for (let i = 0; i < 22; i++) {
      const sx = x + r() * w, sy = y + h * (0.46 + r() * 0.2), sl = w * (0.03 + r() * 0.07);
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + sl * 0.5, sy - h * 0.018, sx + sl, sy + h * 0.01); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(20,12,24,0.18)';
    for (let i = 0; i < 16; i++) {
      const sx = x + r() * w, sy = y + h * (0.52 + r() * 0.2), sl = w * (0.025 + r() * 0.06);
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + sl, sy + h * 0.02); ctx.stroke();
    }
    // mid hills
    ctx.fillStyle = pal.mid;
    ctx.beginPath(); ctx.moveTo(x, y + h * 0.78);
    ctx.bezierCurveTo(x + w * 0.25, y + h * 0.58, x + w * 0.4, y + h * 0.8, x + w * 0.62, y + h * 0.7);
    ctx.bezierCurveTo(x + w * 0.8, y + h * 0.62, x + w * 0.92, y + h * 0.74, x + w, y + h * 0.72);
    ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
    // ground or water
    if (SEA.has(p.genre)) {
      ctx.fillStyle = grad(ctx, x, y + h * 0.74, x, y + h, [[0, shade(pal.mid, 1.35)], [1, shade(pal.ground, 0.75)]]);
      ctx.fillRect(x, y + h * 0.74, w, h * 0.26);
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(1, w * 0.003);
      for (let i = 0; i < 44; i++) {
        const sx = x + r() * w, sy = y + h * (0.77 + r() * 0.2), len = w * (0.02 + r() * 0.05);
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + len / 2, sy - h * 0.006, sx + len, sy); ctx.stroke();
      }
      // foam arcs in rows + a light path on the water
      ctx.strokeStyle = 'rgba(255,246,224,0.5)'; ctx.lineWidth = Math.max(1.2, w * 0.004);
      for (let row = 0; row < 4; row++) {
        for (let i = 0; i < 7; i++) {
          const sx = x + w * (r() * 0.94), sy = y + h * (0.79 + row * 0.055 + r() * 0.02), len = w * (0.045 + r() * 0.05);
          ctx.beginPath(); ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(sx + len * 0.3, sy - h * 0.014, sx + len * 0.55, sy);
          ctx.quadraticCurveTo(sx + len * 0.8, sy - h * 0.014, sx + len, sy); ctx.stroke();
        }
      }
      const pathX = x + w * (0.24 + r() * 0.4);
      const pg = grad(ctx, pathX, y + h * 0.74, pathX, y + h, [[0, 'rgba(255,214,140,0.34)'], [1, 'rgba(255,214,140,0)']]);
      ctx.fillStyle = pg;
      poly(ctx, [[pathX - w * 0.035, y + h * 0.74], [pathX + w * 0.035, y + h * 0.74], [pathX + w * 0.11, y + h], [pathX - w * 0.11, y + h]]); ctx.fill();
    } else {
      ctx.fillStyle = grad(ctx, x, y + h * 0.76, x, y + h, [[0, shade(pal.ground, 1.45)], [1, pal.ground]]);
      ctx.fillRect(x, y + h * 0.76, w, h * 0.24);
      if (p.genre === 'winter') {
        ctx.fillStyle = 'rgba(240,246,252,0.9)'; ctx.fillRect(x, y + h * 0.76, w, h * 0.24);
        ctx.fillStyle = 'rgba(180,205,230,0.5)';
        for (let i = 0; i < 14; i++) { ell(ctx, x + r() * w, y + h * (0.8 + r() * 0.17), w * 0.05, h * 0.012); ctx.fill(); }
      }
    }
  }
  // brush-stroke texture: layered dabs, heavier in the sky bands
  ctx.globalAlpha = 0.05;
  for (let i = 0; i < 170; i++) {
    ctx.strokeStyle = r() > 0.5 ? '#ffffff' : '#000000';
    ctx.lineWidth = 1 + r() * w * 0.006;
    const bx = x + r() * w, by = y + r() * h, bl = w * (0.02 + r() * 0.06), ba = (r() - 0.5) * 0.7;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(ba) * bl, by + Math.sin(ba) * bl); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

// ---- element painters --------------------------------------------------
// Local space: element centred at 0,0; nominal width ~7 units, the
// caller scales by e.s and painting-unit size. A = accent colour,
// B = second accent, ink = palette ink.
const P = {
  sun(c, A, B, ink, e) {
    const g = c.createRadialGradient(0, 0, 0.4, 0, 0, 4.6);
    g.addColorStop(0, 'rgba(255,240,190,0.95)'); g.addColorStop(0.45, 'rgba(255,205,90,0.55)'); g.addColorStop(1, 'rgba(255,180,60,0)');
    c.fillStyle = g; ell(c, 0, 0, 4.6, 4.6); c.fill();
    c.strokeStyle = '#e8a83c'; c.lineWidth = 0.55; c.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + 0.4;
      c.beginPath(); c.moveTo(Math.cos(a) * 2.7, Math.sin(a) * 2.7); c.lineTo(Math.cos(a) * 3.9, Math.sin(a) * 3.9); c.stroke();
    }
    c.fillStyle = grad(c, -2, -2, 2, 2, [[0, '#ffe9a8'], [1, '#f0a832']]);
    ell(c, 0, 0, 2.35, 2.35); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.55)'; ell(c, -0.8, -0.9, 0.75, 0.5, -0.6); c.fill();
  },
  moon(c, A, B, ink, e) {
    const g = c.createRadialGradient(0, 0, 0.4, 0, 0, 4.4);
    g.addColorStop(0, 'rgba(240,244,255,0.8)'); g.addColorStop(1, 'rgba(200,215,255,0)');
    c.fillStyle = g; ell(c, 0, 0, 4.4, 4.4); c.fill();
    c.fillStyle = grad(c, -2, -2, 2, 2, [[0, '#fdf6dd'], [1, '#d9c48f']]);
    c.beginPath(); c.arc(0, 0, 2.3, Math.PI * 0.32, Math.PI * 1.68);
    c.quadraticCurveTo(1.15, 0, Math.cos(Math.PI * 0.32) * 2.3, Math.sin(Math.PI * 0.32) * 2.3);
    c.closePath(); c.fill();
    c.fillStyle = B; ell(c, 2.5, -2.2, 0.32, 0.32); c.fill();
  },
  cloud(c, A, B, ink, e) {
    c.fillStyle = 'rgba(90,100,130,0.25)';
    blob(c, [[-3.4, 1.3], [-2.6, 0.2], [-1, -0.6], [0.6, -0.9], [2.4, -0.4], [3.5, 0.6], [2.8, 1.5], [0, 1.8], [-2.6, 1.7]]); c.fill();
    c.fillStyle = grad(c, 0, -2.2, 0, 1.6, [[0, '#ffffff'], [0.55, '#f6e3d3'], [1, '#d9a08e']]);
    blob(c, [[-3.4, 0.9], [-2.7, -0.3], [-1.2, -1.5], [0.4, -2.1], [2.2, -1.3], [3.5, 0.1], [2.7, 1.1], [0, 1.4], [-2.7, 1.3]]); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.85)'; ell(c, -1.1, -1.25, 1.25, 0.6, -0.25); c.fill();
    ell(c, 1.15, -1.05, 0.95, 0.5, -0.15); c.fill();
    c.fillStyle = 'rgba(190,110,95,0.35)'; ell(c, 0.2, 0.95, 2.2, 0.42); c.fill();
  },
  bird(c, A, B, ink, e) {
    c.strokeStyle = ink; c.lineWidth = 0.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-2.6, 0.4); c.quadraticCurveTo(-1.3, -1.5, 0, -0.2);
    c.quadraticCurveTo(1.3, -1.5, 2.6, 0.4); c.stroke();
    c.fillStyle = A; ell(c, 0, 0.25, 0.85, 0.55, 0.15); c.fill();
    c.fillStyle = B; ell(c, 0.95, -0.15, 0.42, 0.4); c.fill();
    c.fillStyle = '#e8a83c'; poly(c, [[1.3, -0.25], [2.05, 0.02], [1.28, 0.18]]); c.fill();
    c.fillStyle = ink; ell(c, 1.02, -0.25, 0.11, 0.11); c.fill();
  },
  star(c, A, B, ink, e) {
    c.fillStyle = '#f6d97b';
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? 0.75 : 1.7;
      const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.85)'; ell(c, -0.35, -0.5, 0.32, 0.32); c.fill();
  },
  planet(c, A, B, ink, e) {
    c.fillStyle = grad(c, -1.6, -1.6, 1.8, 1.8, [[0, shade(A, 1.35)], [1, shade(A, 0.6)]]);
    ell(c, 0, 0, 1.85, 1.85); c.fill();
    c.strokeStyle = B; c.lineWidth = 0.5;
    c.beginPath(); c.ellipse(0, 0.25, 3.4, 0.95, -0.32, 0, Math.PI * 2); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; ell(c, -0.7, -0.8, 0.6, 0.4, -0.6); c.fill();
  },
  mountain(c, A, B, ink, e) {
    c.fillStyle = grad(c, 0, -5, 0, 5, [[0, shade(A, 1.15)], [1, shade(A, 0.55)]]);
    poly(c, [[-5.5, 5], [-1.6, -4.6], [0.4, -2.2], [2.2, -3.4], [5.5, 5]]); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.22)';
    poly(c, [[-1.6, -4.6], [0.4, -2.2], [1.4, 5], [-0.6, 5]]); c.fill();
    c.fillStyle = '#f4f8fc';
    poly(c, [[-2.5, -2.9], [-1.6, -4.6], [-0.7, -2.95], [-1.25, -2.4], [-1.7, -3.0], [-2.05, -2.45]]); c.fill();
    poly(c, [[1.55, -2.35], [2.2, -3.4], [2.85, -2.4], [2.35, -2.0], [2.0, -2.45]]); c.fill();
  },
  mesa(c, A, B, ink, e) {
    c.fillStyle = grad(c, 0, -3.4, 0, 4.6, [[0, shade(A, 1.2)], [0.5, A], [1, shade(A, 0.6)]]);
    poly(c, [[-5.2, 4.6], [-3.9, -3.2], [3.9, -3.2], [5.2, 4.6]]); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 0.4;
    for (const yy of [-1.6, 0.2, 2.0]) { c.beginPath(); c.moveTo(-4.4, yy); c.quadraticCurveTo(0, yy + 0.5, 4.4, yy); c.stroke(); }
    c.fillStyle = 'rgba(255,230,190,0.5)'; c.fillRect(-3.9, -3.2, 7.8, 0.55);
  },
  pine(c, A, B, ink, e) {
    c.fillStyle = '#5a4030'; c.fillRect(-0.32, 2.6, 0.64, 2.2);
    for (let i = 0; i < 3; i++) {
      const wdt = 3.1 - i * 0.75, top = -4.6 + i * 2.15, bot = top + 3.4;
      c.fillStyle = grad(c, -wdt, top, wdt, bot, [[0, shade(A, 1.3)], [1, shade(A, 0.55)]]);
      blob(c, [[0, top], [wdt * 0.55, bot - 1.1], [wdt, bot], [wdt * 0.4, bot - 0.55], [0, bot - 0.2], [-wdt * 0.45, bot - 0.6], [-wdt, bot], [-wdt * 0.55, bot - 1.2]]); c.fill();
    }
    c.fillStyle = B; ell(c, 1.15, 1.2, 0.3, 0.3); c.fill(); ell(c, -1.3, 2.4, 0.26, 0.26); c.fill();
  },
  roundTree(c, A, B, ink, e) {
    c.strokeStyle = '#5a4030'; c.lineWidth = 0.85; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 4.6); c.quadraticCurveTo(0.3, 1.6, -0.2, -0.4); c.stroke();
    c.lineWidth = 0.5;
    c.beginPath(); c.moveTo(0, 1.4); c.quadraticCurveTo(-1.6, 0.4, -2.4, -0.9); c.stroke();
    c.beginPath(); c.moveTo(0.1, 1.0); c.quadraticCurveTo(1.7, 0.2, 2.5, -1.2); c.stroke();
    c.fillStyle = grad(c, -3, -4.6, 3, 0.6, [[0, shade(A, 1.35)], [1, shade(A, 0.6)]]);
    blob(c, [[-3.2, -1.2], [-2.4, -3.4], [-0.6, -4.7], [1.4, -4.4], [3.1, -2.9], [3.3, -0.8], [1.7, 0.5], [-0.6, 0.7], [-2.6, 0.2]]); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.22)'; ell(c, -1.3, -3.3, 1.3, 0.8, -0.4); c.fill();
    c.fillStyle = B;
    for (const [fx, fy] of [[-1.8, -1.6], [0.9, -2.6], [2.1, -1.1], [-0.4, -0.7]]) { ell(c, fx, fy, 0.34, 0.34); c.fill(); }
  },
  blossomTree(c, A, B, ink, e) {
    P.roundTree(c, '#7a9e57', B, ink, e);
    c.fillStyle = grad(c, -3, -4.8, 3, 0.4, [[0, shade(A, 1.3)], [1, shade(A, 0.75)]]);
    blob(c, [[-3.3, -1.5], [-2.5, -3.7], [-0.5, -5.0], [1.5, -4.7], [3.2, -3.1], [3.4, -1.0], [1.8, 0.3], [-0.7, 0.5], [-2.7, -0.1]]); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.75)';
    for (const [fx, fy] of [[-1.9, -2.4], [0.2, -3.8], [1.9, -2.2], [-0.7, -1.2], [2.5, -3.6]]) { ell(c, fx, fy, 0.42, 0.3, 0.4); c.fill(); }
  },
  palm(c, A, B, ink, e) {
    c.strokeStyle = '#7a5a38'; c.lineWidth = 0.8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-0.8, 4.6); c.quadraticCurveTo(0.2, 0.5, 1.1, -2.4); c.stroke();
    c.strokeStyle = shade(A, 1.05); c.lineWidth = 0.62;
    for (const a of [-2.9, -2.2, -1.4, -0.6, 0.15]) {
      c.beginPath(); c.moveTo(1.1, -2.4);
      c.quadraticCurveTo(1.1 + Math.cos(a) * 2.4, -2.4 + Math.sin(a) * 2.0 - 0.9, 1.1 + Math.cos(a) * 3.9, -2.4 + Math.sin(a) * 2.6 + 0.7);
      c.stroke();
    }
    c.fillStyle = '#8a6a3a'; ell(c, 0.75, -2.0, 0.42, 0.42); c.fill(); ell(c, 1.5, -1.95, 0.38, 0.38); c.fill();
  },
  cactus(c, A, B, ink, e) {
    c.fillStyle = grad(c, -1.4, 0, 1.4, 0, [[0, shade(A, 1.3)], [1, shade(A, 0.6)]]);
    blob(c, [[-1.05, 4.2], [-1.15, -2.6], [-0.5, -3.9], [0.55, -3.9], [1.15, -2.6], [1.05, 4.2]]); c.fill();
    blob(c, [[1.0, 0.6], [2.5, 0.5], [2.6, -1.9], [1.75, -2.5], [1.55, -0.7], [1.0, -0.6]]); c.fill();
    blob(c, [[-1.0, 1.6], [-2.4, 1.5], [-2.5, -0.7], [-1.7, -1.3], [-1.5, 0.4], [-1.0, 0.5]]); c.fill();
    c.fillStyle = B; ell(c, 0, -4.15, 0.5, 0.42); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 0.28;
    c.beginPath(); c.moveTo(-0.45, -3.2); c.lineTo(-0.45, 3.8); c.stroke();
  },
  house(c, A, B, ink, e) {
    c.fillStyle = grad(c, -3.2, -0.6, 3.2, 4.4, [[0, shade(B, 1.12)], [1, shade(B, 0.78)]]);
    c.fillRect(-3.1, -0.4, 6.2, 4.8);
    c.fillStyle = grad(c, 0, -4.4, 0, -0.2, [[0, shade(A, 1.25)], [1, shade(A, 0.65)]]);
    poly(c, [[-3.9, -0.2], [0, -4.3], [3.9, -0.2], [2.9, -0.2], [0, -3.2], [-2.9, -0.2]]); c.fill();
    c.fillStyle = shade(A, 0.8); c.fillRect(1.7, -3.9, 0.95, 1.9);
    c.fillStyle = 'rgba(240,240,245,0.75)';
    ell(c, 2.35, -4.5, 0.55, 0.42); c.fill(); ell(c, 2.95, -5.15, 0.72, 0.5); c.fill();
    // door (opens) + windows (glow when lit)
    c.fillStyle = e.open ? '#2b1c12' : shade(A, 0.7);
    blob(c, [[-0.85, 4.4], [-0.85, 1.2], [0, 0.55], [0.85, 1.2], [0.85, 4.4]]); c.fill();
    if (e.open) { c.fillStyle = '#ffd97a'; ell(c, 0, 2.6, 0.5, 1.25); c.fill(); }
    c.fillStyle = '#f6c453'; ell(c, 0.55, 2.7, 0.14, 0.14); c.fill();
    for (const wx of [-2.15, 2.15]) {
      c.fillStyle = e.glow ? '#ffd97a' : '#39536b';
      c.fillRect(wx - 0.62, 0.9, 1.24, 1.5);
      c.strokeStyle = shade(B, 0.6); c.lineWidth = 0.22; c.strokeRect(wx - 0.62, 0.9, 1.24, 1.5);
      c.beginPath(); c.moveTo(wx, 0.9); c.lineTo(wx, 2.4); c.moveTo(wx - 0.62, 1.65); c.lineTo(wx + 0.62, 1.65); c.stroke();
    }
  },
  tower(c, A, B, ink, e) {
    c.fillStyle = grad(c, -1.9, 0, 1.9, 0, [[0, shade(A, 1.2)], [1, shade(A, 0.62)]]);
    poly(c, [[-1.85, 5.2], [-1.45, -2.6], [1.45, -2.6], [1.85, 5.2]]); c.fill();
    c.fillStyle = shade(A, 0.75);
    for (let i = -1; i <= 1; i++) c.fillRect(i * 1.25 - 0.42, -3.7, 0.84, 1.15);
    c.fillStyle = B; poly(c, [[0, -5.6], [0, -3.7], [2.1, -4.85]]); c.fill();
    c.strokeStyle = ink; c.lineWidth = 0.3; c.beginPath(); c.moveTo(0, -5.7); c.lineTo(0, -3.6); c.stroke();
    c.fillStyle = e.glow ? '#ffd97a' : '#2e4256';
    blob(c, [[-0.55, 0.6], [-0.55, -1.2], [0, -1.8], [0.55, -1.2], [0.55, 0.6]]); c.fill();
    blob(c, [[-0.7, 5.2], [-0.7, 3.1], [0, 2.4], [0.7, 3.1], [0.7, 5.2]]); c.fillStyle = e.open ? '#ffd97a' : '#33241a'; c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.22)'; c.lineWidth = 0.3;
    for (const yy of [1.4, 2.6, 3.8]) { c.beginPath(); c.moveTo(-1.7, yy); c.lineTo(1.7, yy); c.stroke(); }
  },
  spire(c, A, B, ink, e) {
    c.fillStyle = grad(c, -2.2, 0, 2.2, 0, [[0, shade(B, 1.15)], [1, shade(B, 0.7)]]);
    c.fillRect(-2.15, 0.4, 4.3, 4.9);
    c.fillStyle = grad(c, -1.6, -5.6, 1.6, 0.6, [[0, shade(A, 1.3)], [1, shade(A, 0.6)]]);
    poly(c, [[-1.75, 0.6], [0, -5.7], [1.75, 0.6]]); c.fill();
    c.fillStyle = '#f6c453'; ell(c, 0, -6.0, 0.34, 0.34); c.fill();
    c.strokeStyle = '#f6c453'; c.lineWidth = 0.3;
    c.beginPath(); c.moveTo(0, -6.9); c.lineTo(0, -6.3); c.moveTo(-0.42, -6.62); c.lineTo(0.42, -6.62); c.stroke();
    c.fillStyle = e.glow ? '#ffd97a' : '#33475e';
    blob(c, [[-0.6, 3.4], [-0.6, 1.4], [0, 0.8], [0.6, 1.4], [0.6, 3.4]]); c.fill();
    c.fillStyle = '#f2ead8'; ell(c, 0, 4.45, 0.72, 0.72); c.fill();
    c.strokeStyle = ink; c.lineWidth = 0.24;
    c.beginPath(); c.moveTo(0, 4.45); c.lineTo(0, 3.95); c.moveTo(0, 4.45); c.lineTo(0.42, 4.6); c.stroke();
  },
  lighthouse(c, A, B, ink, e) {
    if (e.glow) {
      const g = c.createRadialGradient(0, -4.6, 0.3, 0, -4.6, 7.5);
      g.addColorStop(0, 'rgba(255,236,160,0.75)'); g.addColorStop(1, 'rgba(255,236,160,0)');
      c.fillStyle = g; poly(c, [[0, -4.6], [8.5, -6.4], [8.5, -2.6]]); c.fill();
      poly(c, [[0, -4.6], [-8.5, -6.4], [-8.5, -2.6]]); c.fill();
    }
    c.fillStyle = grad(c, -1.7, 0, 1.7, 0, [[0, '#f7f1e0'], [1, '#c9b896']]);
    poly(c, [[-1.75, 5.4], [-1.25, -3.4], [1.25, -3.4], [1.75, 5.4]]); c.fill();
    c.save(); poly(c, [[-1.75, 5.4], [-1.25, -3.4], [1.25, -3.4], [1.75, 5.4]]); c.clip();
    c.fillStyle = A;
    for (const [yy, hh] of [[-2.5, 1.7], [0.5, 1.8], [3.5, 1.9]]) c.fillRect(-2, yy, 4, hh);
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0.55, -3.4, 1.3, 8.8);
    c.restore();
    c.fillStyle = ink; c.fillRect(-1.5, -4.05, 3.0, 0.65);
    c.fillStyle = e.glow ? '#ffe9a8' : '#5a6b7d'; c.fillRect(-0.95, -5.15, 1.9, 1.15);
    c.fillStyle = shade(A, 0.8); poly(c, [[-1.35, -5.15], [0, -6.5], [1.35, -5.15]]); c.fill();
    c.fillStyle = '#33241a'; blob(c, [[-0.55, 5.4], [-0.55, 3.6], [0, 3.05], [0.55, 3.6], [0.55, 5.4]]); c.fill();
  },
  ship(c, A, B, ink, e) { P._boat(c, A, B, ink, e, 2); },
  galleon(c, A, B, ink, e) { P._boat(c, A, B, ink, e, 3); },
  sailboat(c, A, B, ink, e) { P._boat(c, A, B, ink, e, 1); },
  _boat(c, A, B, ink, e, masts) {
    const W = 3.4 + masts * 0.55;
    c.strokeStyle = '#4a3421'; c.lineWidth = 0.42; c.lineCap = 'round';
    const mastX = masts === 1 ? [0] : masts === 2 ? [-1.7, 1.5] : [-2.5, 0, 2.5];
    for (const mx of mastX) { c.beginPath(); c.moveTo(mx, 1.6); c.lineTo(mx, -5.2); c.stroke(); }
    // rigging from mastheads to bow and stern
    c.strokeStyle = 'rgba(58,38,22,0.65)'; c.lineWidth = 0.16;
    for (const mx of mastX) {
      c.beginPath(); c.moveTo(mx, -5.1); c.lineTo(W + 0.7, 1.35); c.stroke();
      c.beginPath(); c.moveTo(mx, -5.1); c.lineTo(-W - 0.7, 1.35); c.stroke();
    }
    c.strokeStyle = '#4a3421'; c.lineWidth = 0.42;
    for (const mx of mastX) {
      const top = masts === 1 ? -4.9 : -5.0;
      c.fillStyle = grad(c, mx, top, mx + 3.2, 1.2, [[0, '#fdf6e3'], [1, '#e0c896']]);
      c.beginPath(); c.moveTo(mx + 0.16, top);
      c.bezierCurveTo(mx + 2.5, top + 0.7, mx + 3.35, top + 3.1, mx + 0.16, 1.25);
      c.bezierCurveTo(mx + 1.5, top + 3.4, mx + 0.7, top + 1.6, mx + 0.16, top); c.fill();
      c.fillStyle = shade(A, 1.05);
      c.beginPath(); c.moveTo(mx - 0.16, top + 0.8);
      c.bezierCurveTo(mx - 2.1, top + 1.6, mx - 2.7, top + 3.6, mx - 0.16, 1.25);
      c.bezierCurveTo(mx - 1.25, top + 3.5, mx - 0.6, top + 2.0, mx - 0.16, top + 0.8); c.fill();
      c.strokeStyle = 'rgba(120,90,50,0.45)'; c.lineWidth = 0.2;
      c.beginPath(); c.moveTo(mx + 0.2, top + 2.1); c.quadraticCurveTo(mx + 1.9, top + 2.75, mx + 2.55, top + 3.6); c.stroke();
      // big pennant flags — when the forger flips the ship, every
      // flag visibly flies the wrong way
      c.fillStyle = B;
      c.beginPath(); c.moveTo(mx, top - 0.85);
      c.quadraticCurveTo(mx + 1.35, top - 1.05, mx + 2.45, top - 0.42);
      c.quadraticCurveTo(mx + 1.3, top - 0.18, mx, top + 0.32);
      c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.35)';
      c.beginPath(); c.moveTo(mx, top - 0.85);
      c.quadraticCurveTo(mx + 1.2, top - 1.0, mx + 2.2, top - 0.5);
      c.quadraticCurveTo(mx + 1.1, top - 0.55, mx, top - 0.3);
      c.closePath(); c.fill();
    }
    c.fillStyle = grad(c, 0, 1.4, 0, 4.3, [[0, shade(A, 0.95)], [1, shade(A, 0.5)]]);
    c.beginPath(); c.moveTo(-W, 1.5); c.lineTo(W, 1.5);
    c.quadraticCurveTo(W - 0.7, 3.9, W * 0.45, 4.35);
    c.lineTo(-W * 0.5, 4.35); c.quadraticCurveTo(-W + 0.4, 3.7, -W, 1.5); c.fill();
    // sail seams and shading folds
    c.strokeStyle = 'rgba(150,110,60,0.22)'; c.lineWidth = 0.16;
    for (const mx of mastX) {
      for (const fy of [-3.4, -1.9, -0.4]) {
        c.beginPath(); c.moveTo(mx + 0.25, fy);
        c.quadraticCurveTo(mx + 1.8, fy + 0.55, mx + 2.9, fy + 1.15); c.stroke();
      }
    }
    c.fillStyle = 'rgba(190,140,80,0.20)';
    for (const mx of mastX) { ell(c, mx + 2.35, -1.2, 0.75, 2.5, 0.25); c.fill(); }
    c.fillStyle = '#f6c453'; c.fillRect(-W, 1.5, W * 2, 0.42);
    // hull planks + waterline foam
    c.strokeStyle = 'rgba(30,16,10,0.35)'; c.lineWidth = 0.22;
    for (const py of [2.45, 3.25, 3.95]) {
      c.beginPath(); c.moveTo(-W + 0.35, py); c.quadraticCurveTo(0, py + 0.35, W - 0.35, py); c.stroke();
    }
    c.strokeStyle = 'rgba(255,248,230,0.45)'; c.lineWidth = 0.26; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-W - 0.5, 4.55); c.quadraticCurveTo(-W * 0.4, 4.05, 0, 4.55);
    c.quadraticCurveTo(W * 0.5, 5.0, W + 0.7, 4.4); c.stroke();
    c.fillStyle = '#ffe9a8';
    for (let i = 0; i < masts + 2; i++) { ell(c, -W + 1.1 + i * (W * 2 - 2.2) / (masts + 1), 2.85, 0.3, 0.3); c.fill(); }
  },
  wave(c, A, B, ink, e) {
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 0.55; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-3.2, 0.7);
    c.quadraticCurveTo(-1.6, -1.15, 0, 0.55);
    c.quadraticCurveTo(1.6, -1.15, 3.2, 0.7); c.stroke();
    c.strokeStyle = shade(A, 1.25); c.lineWidth = 0.42;
    c.beginPath(); c.moveTo(-2.4, 1.75); c.quadraticCurveTo(-0.8, 0.55, 0.9, 1.7);
    c.quadraticCurveTo(1.9, 0.85, 2.7, 1.7); c.stroke();
    c.fillStyle = '#ffffff'; ell(c, 0.05, -0.55, 0.42, 0.3); c.fill();
  },
  island(c, A, B, ink, e) {
    c.fillStyle = grad(c, 0, -0.6, 0, 2.6, [[0, '#ecd9a8'], [1, '#c8a868']]);
    blob(c, [[-4.4, 1.9], [-2.6, -0.2], [0.4, -0.75], [3.0, -0.1], [4.4, 1.9], [2.2, 2.6], [-2.2, 2.6]]); c.fill();
    c.fillStyle = shade(A, 0.95);
    blob(c, [[-2.2, 0.7], [-0.9, -0.55], [1.2, -0.5], [2.3, 0.8], [0.6, 1.35], [-1.4, 1.3]]); c.fill();
  },
  river(c, A, B, ink, e) {
    c.fillStyle = grad(c, 0, -2.6, 0, 3.4, [[0, shade(A, 1.3)], [1, shade(A, 0.7)]]);
    c.beginPath(); c.moveTo(-1.1, -3.2);
    c.bezierCurveTo(1.6, -1.2, -2.6, 0.6, -0.7, 3.6);
    c.lineTo(2.6, 3.6); c.bezierCurveTo(0.6, 0.8, 3.4, -1.0, 1.5, -3.2); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 0.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0.5, -2.2); c.quadraticCurveTo(1.2, -0.4, 0.2, 1.4); c.stroke();
    c.beginPath(); c.moveTo(1.1, 0.6); c.quadraticCurveTo(1.7, 2.0, 1.2, 3.1); c.stroke();
  },
  waterfall(c, A, B, ink, e) {
    c.fillStyle = grad(c, -1.6, 0, 1.6, 0, [[0, '#eaf6ff'], [0.5, shade(A, 1.3)], [1, '#cfe9f7']]);
    c.beginPath(); c.moveTo(-1.5, -4.2); c.quadraticCurveTo(-1.1, 0, -1.9, 3.6);
    c.lineTo(1.9, 3.6); c.quadraticCurveTo(1.1, 0, 1.5, -4.2); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 0.38;
    for (const xx of [-0.8, 0, 0.8]) { c.beginPath(); c.moveTo(xx, -3.9); c.quadraticCurveTo(xx * 1.2, 0, xx * 1.5, 3.3); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,0.8)';
    ell(c, -1.3, 3.9, 1.15, 0.5); c.fill(); ell(c, 1.25, 3.95, 1.05, 0.46); c.fill(); ell(c, 0, 4.25, 1.5, 0.5); c.fill();
  },
  bridge(c, A, B, ink, e) {
    c.strokeStyle = shade(A, 0.95); c.lineWidth = 1.05; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-6.4, 2.6); c.quadraticCurveTo(0, -2.2, 6.4, 2.6); c.stroke();
    c.lineWidth = 0.5;
    c.beginPath(); c.moveTo(-6.4, 1.7); c.quadraticCurveTo(0, -3.0, 6.4, 1.7); c.stroke();
    for (let i = -3; i <= 3; i++) {
      const bx = i * 1.75, by = 2.6 - (1 - (bx / 6.4) ** 2) * 2.4;
      c.beginPath(); c.moveTo(bx, by - 0.85); c.lineTo(bx, by + 0.35); c.stroke();
    }
    c.fillStyle = shade(A, 0.7);
    c.fillRect(-5.6, 2.2, 1.5, 3.1); c.fillRect(4.1, 2.2, 1.5, 3.1);
    c.fillStyle = B; ell(c, 0, -2.35, 0.42, 0.42); c.fill();
  },
  windmill(c, A, B, ink, e) {
    c.fillStyle = grad(c, -2.2, 0, 2.2, 0, [[0, shade(A, 1.15)], [1, shade(A, 0.7)]]);
    poly(c, [[-2.3, 5.4], [-1.35, -1.8], [1.35, -1.8], [2.3, 5.4]]); c.fill();
    c.fillStyle = shade(B, 0.85); poly(c, [[-1.7, -1.7], [0, -3.3], [1.7, -1.7]]); c.fill();
    c.save(); c.translate(0, -2.55); c.rotate(0.5);
    for (let i = 0; i < 4; i++) {
      c.save(); c.rotate(i * Math.PI / 2);
      c.fillStyle = grad(c, 0, -4.6, 1.2, 0, [[0, '#fdf6e3'], [1, '#dcc9a0']]);
      poly(c, [[0.12, -0.2], [1.25, -4.5], [0.15, -4.65]]); c.fill();
      c.strokeStyle = '#6b4a2a'; c.lineWidth = 0.3;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0.2, -4.7); c.stroke();
      c.restore();
    }
    c.restore();
    c.fillStyle = '#f6c453'; ell(c, 0, -2.55, 0.45, 0.45); c.fill();
    c.fillStyle = e.open ? '#ffd97a' : '#33241a';
    blob(c, [[-0.65, 5.4], [-0.65, 3.4], [0, 2.8], [0.65, 3.4], [0.65, 5.4]]); c.fill();
    c.fillStyle = e.glow ? '#ffd97a' : '#39536b'; c.fillRect(-0.55, 0.6, 1.1, 1.25);
  },
  figure(c, A, B, ink, e) {
    c.fillStyle = grad(c, 0, -0.6, 0, 4.6, [[0, shade(A, 1.2)], [1, shade(A, 0.6)]]);
    blob(c, [[-1.15, 4.5], [-0.95, 0.4], [-0.45, -0.9], [0.5, -0.9], [1.0, 0.5], [1.25, 4.5], [0.35, 4.15], [-0.4, 4.2]]); c.fill();
    c.fillStyle = '#eec39a'; ell(c, 0.05, -1.85, 0.82, 0.95); c.fill();
    c.fillStyle = shade(B, 0.9);
    blob(c, [[-0.9, -2.35], [-0.55, -3.25], [0.6, -3.3], [0.95, -2.3], [0.3, -2.62], [-0.4, -2.6]]); c.fill();
    c.fillRect(-1.25, -2.5, 2.55, 0.34);
    c.strokeStyle = shade(A, 0.75); c.lineWidth = 0.52; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0.75, 0.1); c.quadraticCurveTo(1.85, 0.9, 2.05, 2.1); c.stroke();
    c.beginPath(); c.moveTo(-0.75, 0.1); c.quadraticCurveTo(-1.55, 1.1, -1.35, 2.4); c.stroke();
    c.fillStyle = '#f6c453'; ell(c, 2.08, 2.3, 0.3, 0.3); c.fill();
    c.fillStyle = B; poly(c, [[-0.45, -0.95], [0.5, -0.95], [0.05, 0.35]]); c.fill();
  },
  sitter(c, A, B, ink, e) {
    // chair back
    c.fillStyle = grad(c, -3.4, -3.6, 3.4, 4.6, [[0, shade(B, 0.95)], [1, shade(B, 0.55)]]);
    blob(c, [[-3.3, 4.8], [-3.45, -2.2], [-2.2, -3.9], [0, -4.4], [2.3, -3.85], [3.45, -2.1], [3.3, 4.8], [1.8, 4.2], [-1.8, 4.25]]); c.fill();
    c.strokeStyle = '#d9a441'; c.lineWidth = 0.32;
    blob(c, [[-2.85, 4.3], [-2.95, -1.9], [-1.9, -3.3], [0, -3.75], [2.0, -3.25], [2.95, -1.8], [2.85, 4.3]]); c.stroke();
    // gown
    c.fillStyle = grad(c, 0, -1.2, 0, 5.0, [[0, shade(A, 1.3)], [1, shade(A, 0.55)]]);
    blob(c, [[-2.9, 5.0], [-1.7, 0.6], [-0.85, -1.35], [0.9, -1.35], [1.75, 0.7], [2.95, 5.0], [1.2, 4.5], [-1.25, 4.55]]); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.20)';
    blob(c, [[-0.75, 4.6], [-0.55, 0.2], [-0.15, -1.1], [0.35, 0.4], [0.15, 4.6]]); c.fill();
    // arms + fan
    c.strokeStyle = '#eec39a'; c.lineWidth = 0.62; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0.95, -0.7); c.quadraticCurveTo(2.15, 0.5, 2.35, 1.9); c.stroke();
    c.beginPath(); c.moveTo(-0.95, -0.7); c.quadraticCurveTo(-1.9, 0.7, -1.55, 2.15); c.stroke();
    c.fillStyle = '#f2d492';
    c.beginPath(); c.moveTo(2.35, 1.95); c.arc(2.35, 1.95, 1.55, Math.PI * 1.05, Math.PI * 1.85); c.closePath(); c.fill();
    c.strokeStyle = shade(A, 0.8); c.lineWidth = 0.2;
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (1.08 + i * 0.18);
      c.beginPath(); c.moveTo(2.35, 1.95); c.lineTo(2.35 + Math.cos(a) * 1.5, 1.95 + Math.sin(a) * 1.5); c.stroke();
    }
    // head + hair
    c.fillStyle = '#f0c9a0'; ell(c, 0, -2.55, 1.02, 1.18); c.fill();
    c.fillStyle = '#4a2e1c';
    blob(c, [[-1.12, -2.5], [-1.05, -3.8], [-0.2, -4.35], [0.85, -4.1], [1.15, -3.0], [1.0, -1.95], [0.62, -2.9], [0.1, -3.35], [-0.55, -3.25], [-0.88, -2.55]]); c.fill();
    ell(c, 0.95, -4.15, 0.52, 0.52); c.fill();
    c.fillStyle = '#d64570'; ell(c, 0.95, -4.5, 0.3, 0.3); c.fill();
    c.fillStyle = '#2b1c12'; ell(c, -0.36, -2.62, 0.11, 0.14); c.fill(); ell(c, 0.38, -2.62, 0.11, 0.14); c.fill();
    c.strokeStyle = '#a63d4a'; c.lineWidth = 0.22;
    c.beginPath(); c.arc(0.02, -2.05, 0.34, 0.25, Math.PI - 0.25); c.stroke();
    c.fillStyle = '#f6c453'; ell(c, 0, -1.28, 0.3, 0.36); c.fill();
  },
  hat(c, A, B, ink, e) {
    c.fillStyle = grad(c, 0, -2.2, 0, 0.6, [[0, shade(A, 1.3)], [1, shade(A, 0.65)]]);
    blob(c, [[-1.55, 0.35], [-1.35, -1.7], [-0.4, -2.35], [0.85, -2.1], [1.5, -0.9], [1.6, 0.35], [0.4, 0.05], [-0.7, 0.08]]); c.fill();
    c.fillStyle = shade(A, 0.8); ell(c, 0, 0.42, 2.85, 0.62); c.fill();
    c.fillStyle = B; c.fillRect(-1.52, -0.28, 3.1, 0.55);
    c.strokeStyle = B; c.lineWidth = 0.42; c.lineCap = 'round';
    c.beginPath(); c.moveTo(1.35, -1.5); c.quadraticCurveTo(2.9, -3.1, 3.6, -2.2); c.stroke();
    c.fillStyle = '#f2d492'; ell(c, 3.62, -2.15, 0.34, 0.34); c.fill();
  },
  horse(c, A, B, ink, e) {
    c.fillStyle = grad(c, 0, -2.6, 0, 2.4, [[0, shade(A, 1.25)], [1, shade(A, 0.6)]]);
    blob(c, [[-3.1, 0.4], [-2.5, -1.5], [0.6, -1.9], [2.2, -1.2], [2.5, 0.7], [1.2, 1.55], [-1.6, 1.6], [-2.9, 1.15]]); c.fill();
    blob(c, [[1.7, -1.1], [2.9, -3.1], [3.9, -3.5], [4.35, -2.5], [3.5, -1.7], [2.6, 0.2]]); c.fill();
    c.fillStyle = shade(A, 0.55);
    blob(c, [[1.95, -1.35], [2.95, -3.35], [3.35, -3.15], [2.55, -0.9]]); c.fill();
    poly(c, [[3.15, -3.45], [3.5, -4.35], [3.85, -3.4]]); c.fill();
    c.strokeStyle = shade(A, 0.7); c.lineWidth = 0.62; c.lineCap = 'round';
    for (const [lx, bend] of [[-2.35, -0.3], [-1.55, 0.35], [1.55, 0.3], [2.25, -0.35]]) {
      c.beginPath(); c.moveTo(lx, 1.2); c.quadraticCurveTo(lx + bend, 2.7, lx + bend * 0.4, 4.35); c.stroke();
    }
    c.strokeStyle = shade(A, 0.5); c.lineWidth = 0.55;
    c.beginPath(); c.moveTo(-3.0, -0.9); c.quadraticCurveTo(-4.15, 0.7, -3.7, 2.9); c.stroke();
    c.fillStyle = B; c.fillRect(-0.95, -2.05, 2.1, 1.35);
    c.fillStyle = ink; ell(c, 3.62, -2.85, 0.14, 0.14); c.fill();
  },
  goat(c, A, B, ink, e) {
    c.fillStyle = grad(c, 0, -1.8, 0, 1.8, [[0, shade(A, 1.15)], [1, shade(A, 0.75)]]);
    blob(c, [[-2.2, 0.3], [-1.7, -1.25], [0.9, -1.45], [1.9, -0.7], [1.8, 0.8], [0.4, 1.35], [-1.5, 1.25]]); c.fill();
    blob(c, [[1.45, -0.9], [2.5, -2.5], [3.35, -2.45], [3.15, -1.35], [2.2, 0.1]]); c.fill();
    c.strokeStyle = '#8a7a5f'; c.lineWidth = 0.34; c.lineCap = 'round';
    c.beginPath(); c.moveTo(2.55, -2.5); c.quadraticCurveTo(2.1, -3.6, 1.35, -3.55); c.stroke();
    c.beginPath(); c.moveTo(2.95, -2.45); c.quadraticCurveTo(2.75, -3.5, 2.05, -3.7); c.stroke();
    c.strokeStyle = shade(A, 0.7); c.lineWidth = 0.46;
    for (const lx of [-1.6, -0.9, 1.0, 1.6]) { c.beginPath(); c.moveTo(lx, 1.0); c.lineTo(lx + 0.12, 3.3); c.stroke(); }
    c.fillStyle = shade(A, 0.65); poly(c, [[2.95, -1.25], [3.3, -0.35], [2.7, -0.5]]); c.fill();
    c.fillStyle = B; ell(c, -0.3, -0.25, 0.55, 0.42, 0.4); c.fill();
    c.fillStyle = ink; ell(c, 2.92, -2.05, 0.12, 0.12); c.fill();
  },
  cat(c, A, B, ink, e) {
    c.fillStyle = grad(c, 0, -1.6, 0, 2.6, [[0, shade(A, 1.2)], [1, shade(A, 0.65)]]);
    blob(c, [[-1.9, 2.35], [-1.75, 0.2], [-0.7, -0.9], [0.85, -0.85], [1.75, 0.35], [1.95, 2.35], [0.6, 2.05], [-0.8, 2.1]]); c.fill();
    ell(c, 0.1, -1.75, 1.08, 0.95); c.fill();
    poly(c, [[-0.85, -2.35], [-0.72, -3.45], [-0.05, -2.6]]); c.fill();
    poly(c, [[0.45, -2.62], [1.0, -3.45], [1.08, -2.3]]); c.fill();
    c.strokeStyle = shade(A, 0.8); c.lineWidth = 0.55; c.lineCap = 'round';
    c.beginPath(); c.moveTo(1.8, 2.0); c.quadraticCurveTo(3.3, 1.7, 3.15, -0.1); c.stroke();
    c.fillStyle = B; ell(c, 0.1, 0.85, 0.62, 0.85); c.fill();
    c.fillStyle = '#7fb069'; ell(c, -0.32, -1.85, 0.17, 0.22); c.fill(); ell(c, 0.55, -1.85, 0.17, 0.22); c.fill();
    c.fillStyle = ink; ell(c, -0.32, -1.85, 0.07, 0.16); c.fill(); ell(c, 0.55, -1.85, 0.07, 0.16); c.fill();
    c.fillStyle = '#d64570'; poly(c, [[-0.02, -1.42], [0.26, -1.42], [0.12, -1.2]]); c.fill();
  },
  dog(c, A, B, ink, e) {
    c.fillStyle = grad(c, 0, -1.6, 0, 2.2, [[0, shade(A, 1.2)], [1, shade(A, 0.65)]]);
    blob(c, [[-2.3, 0.5], [-1.9, -1.15], [0.9, -1.35], [2.0, -0.6], [1.9, 0.9], [0.3, 1.45], [-1.7, 1.35]]); c.fill();
    ell(c, 2.45, -1.35, 0.95, 0.85); c.fill();
    blob(c, [[2.95, -1.1], [3.85, -0.85], [3.8, -0.25], [2.95, -0.3]]); c.fill();
    c.fillStyle = shade(A, 0.6);
    blob(c, [[1.85, -2.0], [2.5, -2.15], [2.45, -0.7], [1.85, -0.85]]); c.fill();
    c.strokeStyle = shade(A, 0.75); c.lineWidth = 0.5; c.lineCap = 'round';
    for (const lx of [-1.7, -0.95, 1.15, 1.75]) { c.beginPath(); c.moveTo(lx, 1.1); c.lineTo(lx, 3.15); c.stroke(); }
    c.strokeStyle = shade(A, 0.8); c.lineWidth = 0.48;
    c.beginPath(); c.moveTo(-2.25, -0.6); c.quadraticCurveTo(-3.4, -1.5, -3.15, -2.6); c.stroke();
    c.fillStyle = B; ell(c, -0.5, -0.2, 0.7, 0.55, 0.3); c.fill();
    c.fillStyle = ink; ell(c, 2.62, -1.55, 0.13, 0.13); c.fill(); ell(c, 3.78, -0.62, 0.17, 0.15); c.fill();
    c.fillStyle = '#c0392b'; c.fillRect(1.72, -0.95, 0.5, 1.15);
  },
  vase(c, A, B, ink, e) {
    c.fillStyle = grad(c, -1.7, 0, 1.7, 0, [[0, shade(A, 1.35)], [0.55, A], [1, shade(A, 0.55)]]);
    c.beginPath(); c.moveTo(-0.72, -3.3);
    c.bezierCurveTo(-0.6, -1.9, -1.85, -0.9, -1.7, 1.1);
    c.bezierCurveTo(-1.55, 2.9, -0.8, 3.7, 0, 3.7);
    c.bezierCurveTo(0.8, 3.7, 1.55, 2.9, 1.7, 1.1);
    c.bezierCurveTo(1.85, -0.9, 0.6, -1.9, 0.72, -3.3);
    c.quadraticCurveTo(0, -2.95, -0.72, -3.3); c.fill();
    c.fillStyle = shade(A, 0.75); ell(c, 0, -3.32, 0.95, 0.3); c.fill();
    c.strokeStyle = B; c.lineWidth = 0.34;
    c.beginPath(); c.moveTo(-1.55, 0.7); c.quadraticCurveTo(0, 1.35, 1.55, 0.7); c.stroke();
    c.beginPath(); c.moveTo(-1.35, 2.15); c.quadraticCurveTo(0, 2.75, 1.35, 2.15); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.45)'; ell(c, -0.85, -0.4, 0.34, 1.15, 0.25); c.fill();
  },
  flower(c, A, B, ink, e) {
    c.strokeStyle = '#4a7a43'; c.lineWidth = 0.34; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 2.6); c.quadraticCurveTo(0.35, 0.8, 0, -0.7); c.stroke();
    c.fillStyle = '#5d9455';
    blob(c, [[0.1, 1.5], [1.5, 0.95], [1.75, 1.75], [0.5, 2.15]]); c.fill();
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      c.fillStyle = grad(c, 0, -1.6, Math.cos(a) * 1.5, -1.6 + Math.sin(a) * 1.5, [[0, shade(A, 1.35)], [1, shade(A, 0.8)]]);
      ell(c, Math.cos(a) * 0.95, -1.6 + Math.sin(a) * 0.95, 0.78, 0.52, a); c.fill();
    }
    c.fillStyle = '#f6c453'; ell(c, 0, -1.6, 0.58, 0.58); c.fill();
    c.fillStyle = '#d98e2b'; ell(c, -0.15, -1.75, 0.2, 0.2); c.fill();
  },
  fruit(c, A, B, ink, e) {
    c.fillStyle = grad(c, -1.1, -1.2, 1.2, 1.4, [[0, shade(A, 1.4)], [1, shade(A, 0.6)]]);
    blob(c, [[-1.25, 0.15], [-0.95, -1.15], [0, -0.82], [0.95, -1.15], [1.25, 0.2], [0.75, 1.35], [-0.75, 1.35]]); c.fill();
    c.strokeStyle = '#5a4030'; c.lineWidth = 0.3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -0.85); c.quadraticCurveTo(0.3, -1.7, 0.85, -1.95); c.stroke();
    c.fillStyle = '#5d9455'; blob(c, [[0.25, -1.55], [1.55, -1.95], [1.7, -1.1], [0.6, -0.95]]); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.5)'; ell(c, -0.5, -0.35, 0.34, 0.55, 0.35); c.fill();
  },
  fruitBowl(c, A, B, ink, e) {
    for (const [fx, fy, fc] of [[-1.7, -1.15, A], [-0.55, -1.75, B], [0.65, -1.7, '#e4572e'], [1.75, -1.1, '#7fb069'], [0.05, -1.05, '#f2c14e']]) {
      c.fillStyle = grad(c, fx - 0.8, fy - 0.8, fx + 0.9, fy + 0.9, [[0, shade(fc, 1.35)], [1, shade(fc, 0.62)]]);
      ell(c, fx, fy, 0.92, 0.88); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.45)'; ell(c, fx - 0.32, fy - 0.36, 0.26, 0.36, 0.4); c.fill();
    }
    c.fillStyle = grad(c, -3, -0.4, 3, 2.6, [[0, shade(B, 1.25)], [1, shade(B, 0.55)]]);
    c.beginPath(); c.moveTo(-3.15, -0.35);
    c.quadraticCurveTo(-2.7, 1.9, -0.9, 2.35); c.lineTo(0.9, 2.35);
    c.quadraticCurveTo(2.7, 1.9, 3.15, -0.35);
    c.quadraticCurveTo(0, 0.45, -3.15, -0.35); c.fill();
    c.fillStyle = shade(B, 0.7); c.fillRect(-1.05, 2.35, 2.1, 0.5);
    c.strokeStyle = '#f6c453'; c.lineWidth = 0.3;
    c.beginPath(); c.moveTo(-2.9, 0.55); c.quadraticCurveTo(0, 1.3, 2.9, 0.55); c.stroke();
  },
  bottle(c, A, B, ink, e) {
    c.fillStyle = grad(c, -1.15, 0, 1.15, 0, [[0, shade(A, 1.4)], [0.5, A], [1, shade(A, 0.5)]]);
    c.beginPath(); c.moveTo(-0.42, -3.6); c.lineTo(0.42, -3.6); c.lineTo(0.42, -1.7);
    c.bezierCurveTo(1.25, -0.9, 1.2, 0.4, 1.2, 3.4); c.lineTo(-1.2, 3.4);
    c.bezierCurveTo(-1.2, 0.4, -1.25, -0.9, -0.42, -1.7); c.closePath(); c.fill();
    c.fillStyle = e.open ? '#c8a868' : shade(A, 0.7);
    if (e.open) { c.save(); c.translate(1.15, -3.9); c.rotate(0.7); c.fillRect(-0.34, -0.75, 0.68, 1.0); c.restore(); }
    else c.fillRect(-0.46, -4.15, 0.92, 0.62);
    c.fillStyle = '#f2ead8'; c.fillRect(-0.85, 0.55, 1.7, 1.9);
    c.strokeStyle = B; c.lineWidth = 0.24; c.strokeRect(-0.85, 0.55, 1.7, 1.9);
    c.fillStyle = B; ell(c, 0, 1.35, 0.42, 0.42); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.5)'; ell(c, -0.72, 0.2, 0.24, 1.6, 0.12); c.fill();
  },
  book(c, A, B, ink, e) {
    if (e.open) {
      c.fillStyle = '#f7efdb';
      c.beginPath(); c.moveTo(0, -1.9); c.quadraticCurveTo(-1.9, -2.6, -3.1, -2.1); c.lineTo(-3.1, 1.9);
      c.quadraticCurveTo(-1.7, 1.35, 0, 1.95); c.quadraticCurveTo(1.7, 1.35, 3.1, 1.9);
      c.lineTo(3.1, -2.1); c.quadraticCurveTo(1.9, -2.6, 0, -1.9); c.fill();
      c.strokeStyle = shade(A, 0.8); c.lineWidth = 0.3; c.stroke();
      c.strokeStyle = 'rgba(90,70,50,0.65)'; c.lineWidth = 0.22;
      for (let i = 0; i < 4; i++) {
        c.beginPath(); c.moveTo(-2.65, -1.25 + i * 0.78); c.quadraticCurveTo(-1.4, -1.6 + i * 0.78, -0.35, -1.15 + i * 0.78); c.stroke();
        c.beginPath(); c.moveTo(0.35, -1.15 + i * 0.78); c.quadraticCurveTo(1.4, -1.6 + i * 0.78, 2.65, -1.25 + i * 0.78); c.stroke();
      }
      c.fillStyle = A; ell(c, 0, 0.1, 0.34, 0.5); c.fill();
    } else {
      c.fillStyle = grad(c, -2.2, -2.4, 2.2, 2.4, [[0, shade(A, 1.25)], [1, shade(A, 0.6)]]);
      blob(c, [[-2.15, -2.5], [1.85, -2.5], [2.25, -2.05], [2.25, 2.5], [-2.15, 2.5]]); c.fill();
      c.fillStyle = '#f7efdb'; c.fillRect(1.8, -2.25, 0.42, 4.5);
      c.strokeStyle = '#f6c453'; c.lineWidth = 0.3; c.strokeRect(-1.75, -2.05, 3.3, 4.1);
      c.fillStyle = '#f6c453'; ell(c, -0.1, -0.2, 0.62, 0.62); c.fill();
      c.fillStyle = B; c.fillRect(-2.15, -2.5, 0.55, 5.0);
    }
  },
  candle(c, A, B, ink, e) {
    if (e.glow) {
      const g = c.createRadialGradient(0, -2.5, 0.2, 0, -2.5, 4.2);
      g.addColorStop(0, 'rgba(255,220,140,0.85)'); g.addColorStop(1, 'rgba(255,190,80,0)');
      c.fillStyle = g; ell(c, 0, -2.5, 4.2, 4.2); c.fill();
    }
    c.fillStyle = grad(c, -0.75, 0, 0.75, 0, [[0, '#fdf6e3'], [1, '#d9c49a']]);
    c.fillRect(-0.72, -1.5, 1.44, 4.3);
    c.fillStyle = '#efe0bc';
    blob(c, [[-0.72, -1.5], [-0.3, -0.55], [0.15, -1.25], [0.5, -0.4], [0.72, -1.5]]); c.fill();
    if (e.glow) {
      c.fillStyle = grad(c, 0, -3.9, 0, -1.6, [[0, '#fff3c4'], [0.55, '#ffb340'], [1, '#e4572e']]);
      blob(c, [[0, -3.95], [0.52, -2.7], [0.34, -1.75], [-0.34, -1.75], [-0.52, -2.7]]); c.fill();
      c.fillStyle = '#fff8dd'; ell(c, 0, -2.35, 0.2, 0.42); c.fill();
    } else {
      c.strokeStyle = 'rgba(120,120,135,0.8)'; c.lineWidth = 0.3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, -1.7); c.quadraticCurveTo(0.65, -2.6, 0.1, -3.6); c.stroke();
    }
    c.fillStyle = shade(B, 0.9); ell(c, 0, 2.95, 1.55, 0.42); c.fill();
    c.fillRect(-0.28, 2.75, 0.56, 0.5);
  },
  lamp(c, A, B, ink, e) {
    c.strokeStyle = ink; c.lineWidth = 0.52; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 4.6); c.lineTo(0, -1.7); c.stroke();
    c.beginPath(); c.moveTo(0, -1.7); c.quadraticCurveTo(0.1, -2.6, 1.15, -2.75); c.stroke();
    if (e.glow) {
      const g = c.createRadialGradient(1.25, -1.7, 0.2, 1.25, -1.7, 4.4);
      g.addColorStop(0, 'rgba(255,224,150,0.9)'); g.addColorStop(1, 'rgba(255,200,90,0)');
      c.fillStyle = g; ell(c, 1.25, -1.7, 4.4, 4.4); c.fill();
    }
    c.fillStyle = e.glow ? '#ffe9a8' : '#8fa3b5';
    blob(c, [[0.45, -2.65], [2.05, -2.65], [1.8, -0.75], [0.7, -0.75]]); c.fill();
    c.fillStyle = ink; poly(c, [[0.3, -2.65], [1.25, -3.6], [2.2, -2.65]]); c.fill();
    c.fillRect(-0.75, 4.35, 1.5, 0.5);
    c.fillStyle = B; ell(c, 0, 0.9, 0.34, 0.34); c.fill();
  },
  balloon(c, A, B, ink, e) {
    for (let i = -2; i <= 2; i++) {
      c.fillStyle = i % 2 ? shade(B, 1.05) : shade(A, 1.05);
      c.beginPath();
      c.moveTo(0, -4.9);
      c.bezierCurveTo(i * 1.75 - 0.9, -4.2, i * 1.55 - 0.75, -0.4, i * 0.52, 1.55);
      c.lineTo((i + 1) * 0.52, 1.55);
      c.bezierCurveTo((i + 1) * 1.55 - 0.75, -0.4, (i + 1) * 1.75 - 0.9, -4.2, 0, -4.9);
      c.fill();
    }
    c.fillStyle = 'rgba(255,255,255,0.35)'; ell(c, -1.7, -3.1, 0.85, 1.5, 0.35); c.fill();
    c.strokeStyle = '#5a4030'; c.lineWidth = 0.3;
    c.beginPath(); c.moveTo(-1.05, 1.55); c.lineTo(-0.85, 3.1); c.moveTo(1.05, 1.55); c.lineTo(0.85, 3.1); c.stroke();
    c.fillStyle = grad(c, -1.1, 3.0, 1.1, 4.5, [[0, '#a9713f'], [1, '#6e4525']]);
    poly(c, [[-1.15, 3.05], [1.15, 3.05], [0.9, 4.5], [-0.9, 4.5]]); c.fill();
    c.fillStyle = '#eec39a'; ell(c, 0.15, 2.72, 0.42, 0.46); c.fill();
    c.fillStyle = B; ell(c, 0.15, 2.38, 0.52, 0.26); c.fill();
  },
  kite(c, A, B, ink, e) {
    c.fillStyle = grad(c, -2, -2.6, 2, 2.6, [[0, shade(A, 1.3)], [1, shade(A, 0.7)]]);
    poly(c, [[0, -2.9], [2.15, -0.3], [0, 2.9], [-2.15, -0.3]]); c.fill();
    c.fillStyle = shade(B, 1.05);
    poly(c, [[0, -2.9], [2.15, -0.3], [0, -0.3]]); c.fill();
    poly(c, [[0, 2.9], [-2.15, -0.3], [0, -0.3]]); c.fill();
    c.strokeStyle = 'rgba(60,40,25,0.75)'; c.lineWidth = 0.26;
    c.beginPath(); c.moveTo(0, 2.9); c.quadraticCurveTo(1.15, 4.3, 0.35, 5.6); c.stroke();
    for (const [tx, ty, tc] of [[0.75, 3.9, A], [0.85, 4.75, B], [0.4, 5.45, A]]) {
      c.fillStyle = tc; poly(c, [[tx - 0.55, ty - 0.3], [tx + 0.55, ty - 0.3], [tx, ty + 0.35]]); c.fill();
    }
  },
  umbrella(c, A, B, ink, e) {
    if (e.open) {
      c.fillStyle = grad(c, -3.4, -2.4, 3.4, 0.4, [[0, shade(A, 1.3)], [1, shade(A, 0.65)]]);
      c.beginPath(); c.moveTo(-3.5, 0.1);
      c.quadraticCurveTo(-2.6, -2.7, 0, -2.85);
      c.quadraticCurveTo(2.6, -2.7, 3.5, 0.1);
      c.quadraticCurveTo(2.35, -0.75, 1.18, 0.1);
      c.quadraticCurveTo(0, -0.75, -1.18, 0.1);
      c.quadraticCurveTo(-2.35, -0.75, -3.5, 0.1); c.fill();
      c.fillStyle = shade(B, 1.05);
      c.beginPath(); c.moveTo(0, -2.85); c.quadraticCurveTo(1.5, -2.5, 2.35, -0.55);
      c.quadraticCurveTo(1.18, -0.75, 0, 0.1); c.quadraticCurveTo(-0.35, -1.4, 0, -2.85); c.fill();
    } else {
      c.fillStyle = grad(c, -0.9, -3.2, 0.9, 1.4, [[0, shade(A, 1.25)], [1, shade(A, 0.65)]]);
      blob(c, [[0, -3.4], [0.95, -0.6], [0.6, 1.5], [-0.6, 1.5], [-0.95, -0.6]]); c.fill();
      c.fillStyle = B; c.fillRect(-0.72, 0.55, 1.44, 0.5);
    }
    c.strokeStyle = '#5a4030'; c.lineWidth = 0.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, e.open ? -2.8 : -3.3); c.lineTo(0, 3.3);
    c.quadraticCurveTo(0, 4.15, 0.95, 3.95); c.stroke();
    c.fillStyle = '#f6c453'; ell(c, 0, e.open ? -3.05 : -3.55, 0.3, 0.3); c.fill();
  },
  fountain(c, A, B, ink, e) {
    c.strokeStyle = 'rgba(190,228,250,0.9)'; c.lineWidth = 0.42; c.lineCap = 'round';
    for (const sgn of [-1, 1]) {
      c.beginPath(); c.moveTo(0, -3.3);
      c.quadraticCurveTo(sgn * 2.5, -2.9, sgn * 3.3, 0.6); c.stroke();
      c.beginPath(); c.moveTo(0, -1.7);
      c.quadraticCurveTo(sgn * 1.7, -1.4, sgn * 2.3, 1.5); c.stroke();
    }
    c.fillStyle = grad(c, -1.1, -3.6, 1.1, 2.6, [[0, shade(B, 1.25)], [1, shade(B, 0.65)]]);
    poly(c, [[-0.55, 2.4], [-0.32, -1.6], [0.32, -1.6], [0.55, 2.4]]); c.fill();
    ell(c, 0, -1.75, 1.65, 0.5); c.fill();
    ell(c, 0, -3.45, 0.95, 0.36); c.fill();
    c.fillStyle = shade(A, 1.1); ell(c, 0, -3.62, 0.4, 0.34); c.fill();
    c.fillStyle = grad(c, -4.2, 1.8, 4.2, 4.3, [[0, shade(B, 1.15)], [1, shade(B, 0.6)]]);
    c.beginPath(); c.moveTo(-4.3, 2.15); c.quadraticCurveTo(-3.9, 4.1, -1.6, 4.35);
    c.lineTo(1.6, 4.35); c.quadraticCurveTo(3.9, 4.1, 4.3, 2.15);
    c.quadraticCurveTo(0, 3.05, -4.3, 2.15); c.fill();
    c.fillStyle = 'rgba(170,220,248,0.85)'; ell(c, 0, 2.42, 3.9, 0.55); c.fill();
    c.fillStyle = '#ffffff';
    for (const [dx, dy] of [[-3.1, 0.9], [3.2, 0.85], [-2.2, 1.8], [2.3, 1.75]]) { ell(c, dx, dy, 0.3, 0.42); c.fill(); }
  },
  statue(c, A, B, ink, e) {
    c.fillStyle = grad(c, -1.5, -3.4, 1.7, 3.4, [[0, shade(A, 1.3)], [1, shade(A, 0.68)]]);
    blob(c, [[-1.25, 3.3], [-0.95, -0.4], [-0.55, -1.7], [0.6, -1.7], [1.05, -0.2], [1.35, 3.3], [0.3, 2.9], [-0.55, 3.0]]); c.fill();
    ell(c, 0.05, -2.65, 0.78, 0.9); c.fill();
    blob(c, [[-0.8, -2.9], [-0.5, -3.85], [0.65, -3.8], [0.85, -2.75], [0.25, -3.25], [-0.45, -3.2]]); c.fill();
    c.strokeStyle = shade(A, 0.92); c.lineWidth = 0.58; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0.75, -1.25); c.quadraticCurveTo(2.2, -2.1, 2.75, -3.3); c.stroke();
    c.beginPath(); c.moveTo(-0.8, -1.2); c.quadraticCurveTo(-1.95, -0.2, -1.8, 1.2); c.stroke();
    c.fillStyle = B; ell(c, 2.82, -3.55, 0.42, 0.42); c.fill();
    c.fillStyle = shade(A, 0.6); c.fillRect(-1.7, 3.3, 3.4, 0.75);
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 0.3;
    c.beginPath(); c.moveTo(-0.55, -0.9); c.quadraticCurveTo(-0.2, 1.2, -0.5, 2.9); c.stroke();
  },
  column(c, A, B, ink, e) {
    c.fillStyle = grad(c, -1.35, 0, 1.35, 0, [[0, shade(A, 1.28)], [0.55, A], [1, shade(A, 0.62)]]);
    c.fillRect(-1.12, -3.9, 2.24, 8.2);
    c.fillRect(-1.65, -4.75, 3.3, 0.9); c.fillRect(-1.65, 4.3, 3.3, 0.9);
    c.strokeStyle = 'rgba(0,0,0,0.2)'; c.lineWidth = 0.3;
    for (const xx of [-0.62, 0, 0.62]) { c.beginPath(); c.moveTo(xx, -3.85); c.lineTo(xx, 4.25); c.stroke(); }
    c.fillStyle = B; ell(c, -1.35, -4.3, 0.42, 0.42); c.fill(); ell(c, 1.35, -4.3, 0.42, 0.42); c.fill();
  },
  curtain(c, A, B, ink, e) {
    c.fillStyle = grad(c, -2.6, 0, 2.6, 0, [[0, shade(A, 0.62)], [0.45, shade(A, 1.22)], [1, shade(A, 0.55)]]);
    c.beginPath(); c.moveTo(-2.5, -5.6); c.lineTo(2.5, -5.6);
    if (e.open) {
      c.bezierCurveTo(1.9, -2.2, 2.35, 0.6, 1.15, 2.6);
      c.bezierCurveTo(2.2, 4.2, 2.45, 5.4, 2.1, 6.4);
      c.lineTo(-0.7, 6.4);
      c.bezierCurveTo(-0.1, 3.6, -0.55, 1.4, -1.35, -0.6);
      c.bezierCurveTo(-2.0, -2.6, -2.35, -4.2, -2.5, -5.6);
    } else {
      c.bezierCurveTo(2.2, -1.5, 2.6, 2.5, 2.25, 6.4);
      c.quadraticCurveTo(0, 5.75, -2.25, 6.4);
      c.bezierCurveTo(-2.6, 2.5, -2.2, -1.5, -2.5, -5.6);
    }
    c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.28)'; c.lineWidth = 0.4;
    for (const xx of [-1.5, -0.45, 0.65, 1.6]) {
      c.beginPath(); c.moveTo(xx, -5.4); c.quadraticCurveTo(xx + 0.35, 0.5, xx + (e.open ? 0.9 : 0.15), 6.1); c.stroke();
    }
    c.fillStyle = '#d9a441'; c.fillRect(-2.7, -6.05, 5.4, 0.55);
    if (e.open) { c.strokeStyle = '#d9a441'; c.lineWidth = 0.42; c.beginPath(); c.moveTo(-1.2, 2.4); c.quadraticCurveTo(0.4, 3.1, 1.5, 2.45); c.stroke(); }
  },
  chandelier(c, A, B, ink, e) {
    c.strokeStyle = '#8a6a2a'; c.lineWidth = 0.34;
    c.beginPath(); c.moveTo(0, -4.6); c.lineTo(0, -1.6); c.stroke();
    c.lineWidth = 0.42; c.lineCap = 'round';
    for (const sgn of [-1, 1]) {
      c.beginPath(); c.moveTo(0, -0.7); c.quadraticCurveTo(sgn * 2.3, -0.5, sgn * 2.75, -1.85); c.stroke();
      c.beginPath(); c.moveTo(0, 0.15); c.quadraticCurveTo(sgn * 1.55, 0.35, sgn * 1.85, -0.85); c.stroke();
    }
    c.fillStyle = '#d9a441'; ell(c, 0, -0.35, 0.62, 0.95); c.fill();
    for (const [cx, cy] of [[-2.75, -2.5], [2.75, -2.5], [-1.85, -1.5], [1.85, -1.5], [0, -2.25]]) {
      c.fillStyle = '#fdf6e3'; c.fillRect(cx - 0.21, cy, 0.42, 0.95);
      if (e.glow) {
        c.fillStyle = '#ffb340'; blob(c, [[cx, cy - 0.95], [cx + 0.3, cy - 0.35], [cx - 0.3, cy - 0.35]]); c.fill();
        c.fillStyle = 'rgba(255,205,110,0.35)'; ell(c, cx, cy - 0.5, 0.85, 0.85); c.fill();
      }
    }
    c.fillStyle = 'rgba(220,238,255,0.9)';
    for (const [cx, cy] of [[-1.9, 0.75], [-0.95, 1.05], [0, 1.2], [0.95, 1.05], [1.9, 0.75]]) {
      poly(c, [[cx, cy - 0.42], [cx + 0.3, cy + 0.25], [cx, cy + 0.62], [cx - 0.3, cy + 0.25]]); c.fill();
    }
  },
  table(c, A, B, ink, e) {
    c.fillStyle = grad(c, -3.6, -1.1, 3.6, 0.3, [[0, shade(A, 1.28)], [1, shade(A, 0.68)]]);
    blob(c, [[-3.7, -0.55], [-3.3, -1.25], [3.3, -1.25], [3.7, -0.55], [2.9, 0.05], [-2.9, 0.05]]); c.fill();
    c.fillStyle = shade(B, 0.92); c.fillRect(-3.15, 0.02, 6.3, 1.15);
    if (e.open) { c.fillStyle = '#f2ead8'; c.fillRect(-1.15, 0.28, 2.3, 0.72); }
    c.fillStyle = '#f6c453'; ell(c, 0, 0.6, 0.3, 0.3); c.fill();
    c.fillStyle = shade(A, 0.62);
    for (const lx of [-2.95, 2.55]) {
      poly(c, [[lx, 1.15], [lx + 0.55, 1.15], [lx + 0.38, 4.3], [lx + 0.12, 4.3]]); c.fill();
    }
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 0.3;
    c.beginPath(); c.moveTo(-3.2, -0.95); c.lineTo(3.2, -0.95); c.stroke();
  },
  window(c, A, B, ink, e) {
    c.fillStyle = shade(B, 0.85); c.fillRect(-2.15, -3.9, 4.3, 7.5);
    c.fillStyle = e.open ? grad(c, 0, -3.6, 0, 3.3, [[0, '#cfe9f7'], [1, '#7fb3d5']]) : '#33475e';
    c.fillRect(-1.78, -3.55, 3.56, 6.85);
    if (e.open) {
      c.fillStyle = '#f6d97b'; ell(c, 0.95, -2.35, 0.62, 0.62); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.9)';
      blob(c, [[-1.55, -1.1], [-0.8, -1.85], [0.15, -1.55], [0.35, -0.85], [-0.7, -0.6], [-1.45, -0.7]]); c.fill();
      c.fillStyle = shade(A, 1.05);
      poly(c, [[-1.78, 3.3], [-1.78, 1.15], [-0.4, 2.15], [0.75, 1.35], [1.78, 2.3], [1.78, 3.3]]); c.fill();
      c.fillStyle = shade(A, 0.8);
      poly(c, [[-2.15, -3.9], [-3.35, -3.35], [-3.35, 3.0], [-2.15, 3.6]]); c.fill();
      poly(c, [[2.15, -3.9], [3.35, -3.35], [3.35, 3.0], [2.15, 3.6]]); c.fill();
    } else {
      c.fillStyle = shade(A, 0.85);
      c.fillRect(-1.78, -3.55, 1.62, 6.85); c.fillRect(0.16, -3.55, 1.62, 6.85);
      c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 0.28;
      for (const xx of [-1.25, -0.7, 0.7, 1.25]) { c.beginPath(); c.moveTo(xx, -3.5); c.lineTo(xx, 3.25); c.stroke(); }
    }
    c.strokeStyle = shade(B, 0.6); c.lineWidth = 0.34;
    c.beginPath(); c.moveTo(0, -3.55); c.lineTo(0, 3.3); c.moveTo(-1.78, -0.15); c.lineTo(1.78, -0.15); c.stroke();
    c.fillStyle = shade(B, 0.75); c.fillRect(-2.45, 3.6, 4.9, 0.55);
  },
  stall(c, A, B, ink, e) {
    c.fillStyle = shade(B, 0.8); c.fillRect(-2.9, 0.6, 5.8, 3.7);
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i % 2 ? '#f7efdb' : shade(A, 1.05);
      poly(c, [[-3.55 + i * 1.18, -0.55], [-2.95 + i * 1.18, -3.15], [-1.8 + i * 1.18, -3.15], [-2.37 + i * 1.18, -0.55]]); c.fill();
    }
    c.fillStyle = shade(A, 0.75);
    for (const sx of [-3.3, 3.05]) c.fillRect(sx, -0.6, 0.42, 4.9);
    for (const [fx, fy, fc] of [[-2.0, 0.15, '#e4572e'], [-0.9, -0.05, '#f2c14e'], [0.25, 0.1, '#7fb069'], [1.4, -0.05, A], [2.35, 0.15, '#9b5de5']]) {
      c.fillStyle = shade(fc, 1.1); ell(c, fx, fy, 0.52, 0.48); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.45)'; ell(c, fx - 0.17, fy - 0.18, 0.16, 0.2); c.fill();
    }
    if (e.open) { c.fillStyle = '#f2ead8'; c.fillRect(-1.3, 1.7, 2.6, 1.5); c.fillStyle = A; ell(c, 0, 2.45, 0.5, 0.5); c.fill(); }
  },
  cart(c, A, B, ink, e) {
    c.fillStyle = grad(c, -2.9, -1.3, 2.9, 1.2, [[0, shade(A, 1.2)], [1, shade(A, 0.65)]]);
    poly(c, [[-3.0, -1.25], [3.0, -1.25], [2.45, 1.05], [-2.45, 1.05]]); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.28)'; c.lineWidth = 0.3;
    for (const xx of [-1.8, -0.6, 0.6, 1.8]) { c.beginPath(); c.moveTo(xx, -1.2); c.lineTo(xx * 0.85, 1.0); c.stroke(); }
    for (const [fx, fy, fc] of [[-1.9, -1.75, '#e4572e'], [-0.65, -2.05, '#f2c14e'], [0.65, -2.0, B], [1.85, -1.7, '#7fb069']]) {
      c.fillStyle = shade(fc, 1.12); ell(c, fx, fy, 0.68, 0.62); c.fill();
    }
    for (const wx of [-1.85, 1.85]) {
      c.strokeStyle = '#5a4030'; c.lineWidth = 0.42;
      ell(c, wx, 2.15, 1.05, 1.05); c.stroke();
      c.lineWidth = 0.3;
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 4;
        c.beginPath(); c.moveTo(wx - Math.cos(a), 2.15 - Math.sin(a)); c.lineTo(wx + Math.cos(a), 2.15 + Math.sin(a)); c.stroke();
      }
      c.fillStyle = '#f6c453'; ell(c, wx, 2.15, 0.3, 0.3); c.fill();
    }
    c.strokeStyle = '#5a4030'; c.lineWidth = 0.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(2.9, -0.7); c.lineTo(4.35, -1.75); c.stroke();
  },
  barrel(c, A, B, ink, e) {
    c.fillStyle = grad(c, -1.7, 0, 1.7, 0, [[0, shade(A, 1.28)], [0.5, A], [1, shade(A, 0.58)]]);
    c.beginPath(); c.moveTo(-1.35, -2.5);
    c.bezierCurveTo(-1.95, -0.8, -1.95, 1.2, -1.35, 2.9);
    c.lineTo(1.35, 2.9); c.bezierCurveTo(1.95, 1.2, 1.95, -0.8, 1.35, -2.5);
    c.quadraticCurveTo(0, -2.05, -1.35, -2.5); c.fill();
    c.strokeStyle = shade(B, 0.75); c.lineWidth = 0.42;
    for (const yy of [-1.55, 0.25, 2.0]) {
      c.beginPath(); c.moveTo(-1.78, yy); c.quadraticCurveTo(0, yy + 0.42, 1.78, yy); c.stroke();
    }
    c.fillStyle = shade(A, 1.18); ell(c, 0, -2.5, 1.35, 0.42); c.fill();
    if (e.open) { c.fillStyle = '#3a2617'; ell(c, 0, -2.52, 1.05, 0.32); c.fill(); }
  },
  haystack(c, A, B, ink, e) {
    c.fillStyle = grad(c, 0, -3.4, 0, 3.2, [[0, shade(A, 1.3)], [1, shade(A, 0.62)]]);
    blob(c, [[-3.3, 3.1], [-2.7, -0.6], [-1.1, -3.0], [0.7, -3.45], [2.5, -1.6], [3.3, 3.1], [1.2, 2.6], [-1.4, 2.7]]); c.fill();
    c.strokeStyle = 'rgba(120,85,25,0.55)'; c.lineWidth = 0.3; c.lineCap = 'round';
    for (const [sx, sy, ex, ey] of [[-2.2, 2.4, -1.2, -1.6], [-0.7, 2.6, -0.1, -2.5], [0.9, 2.6, 1.3, -1.9], [2.2, 2.4, 2.0, -0.4]]) {
      c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo((sx + ex) / 2 + 0.4, (sy + ey) / 2, ex, ey); c.stroke();
    }
    c.strokeStyle = '#6b4a2a'; c.lineWidth = 0.42;
    c.beginPath(); c.moveTo(0.55, -3.3); c.lineTo(0.55, -4.7); c.stroke();
    c.fillStyle = B; poly(c, [[0.55, -4.7], [0.55, -3.85], [2.0, -4.3]]); c.fill();
  },
  chimney(c, A, B, ink, e) {
    c.fillStyle = grad(c, -1.1, 0, 1.1, 0, [[0, shade(A, 1.22)], [1, shade(A, 0.62)]]);
    c.fillRect(-1.05, -2.6, 2.1, 5.6);
    c.fillStyle = shade(A, 0.75); c.fillRect(-1.35, -3.25, 2.7, 0.72);
    c.fillStyle = '#2b1c12'; ell(c, 0, -3.28, 0.78, 0.3); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 0.26;
    for (const yy of [-1.4, -0.1, 1.2, 2.4]) { c.beginPath(); c.moveTo(-1.05, yy); c.lineTo(1.05, yy); c.stroke(); }
    c.fillStyle = 'rgba(238,242,248,0.85)';
    ell(c, 0.35, -4.15, 0.72, 0.55); c.fill(); ell(c, 1.15, -5.0, 0.95, 0.68); c.fill(); ell(c, 2.15, -5.75, 1.15, 0.78); c.fill();
    c.fillStyle = B; ell(c, 0, 0.55, 0.4, 0.4); c.fill();
  },
  dome(c, A, B, ink, e) {
    c.fillStyle = grad(c, -3.4, 0.8, 3.4, 4.6, [[0, shade(B, 1.12)], [1, shade(B, 0.7)]]);
    c.fillRect(-3.35, 0.9, 6.7, 3.9);
    c.fillStyle = grad(c, -3.5, -3.6, 3.5, 1.0, [[0, shade(A, 1.3)], [1, shade(A, 0.62)]]);
    c.beginPath(); c.moveTo(-3.55, 0.95);
    c.bezierCurveTo(-3.4, -2.5, -1.7, -4.1, 0, -4.15);
    c.bezierCurveTo(1.7, -4.1, 3.4, -2.5, 3.55, 0.95);
    c.quadraticCurveTo(0, 1.55, -3.55, 0.95); c.fill();
    if (e.open) {
      c.fillStyle = '#10182e';
      poly(c, [[0.55, -4.05], [1.55, -3.7], [2.5, 0.9], [1.35, 1.05]]); c.fill();
      c.strokeStyle = '#d9a441'; c.lineWidth = 0.55; c.lineCap = 'round';
      c.beginPath(); c.moveTo(1.15, 0.6); c.lineTo(2.6, -3.3); c.stroke();
      c.fillStyle = '#f6d97b'; ell(c, 2.72, -3.5, 0.34, 0.34); c.fill();
    }
    c.strokeStyle = 'rgba(0,0,0,0.22)'; c.lineWidth = 0.3;
    for (const xx of [-2.2, -1.1, 1.1, 2.2]) {
      c.beginPath(); c.moveTo(xx, 0.95); c.quadraticCurveTo(xx * 0.82, -2.2, xx * 0.4, -3.8); c.stroke();
    }
    c.fillStyle = e.glow ? '#ffd97a' : '#2e4256';
    blob(c, [[-0.62, 4.8], [-0.62, 2.7], [0, 2.05], [0.62, 2.7], [0.62, 4.8]]); c.fill();
    c.fillRect(-2.65, 2.3, 1.05, 1.3); c.fillRect(1.6, 2.3, 1.05, 1.3);
  },
  telescope(c, A, B, ink, e) {
    c.save(); c.rotate(-0.62);
    c.fillStyle = grad(c, -3.4, -0.8, 3.6, 0.8, [[0, shade(A, 1.3)], [1, shade(A, 0.6)]]);
    poly(c, [[-3.5, -0.55], [3.3, -0.95], [3.3, 0.95], [-3.5, 0.55]]); c.fill();
    c.fillStyle = '#d9a441'; c.fillRect(2.55, -1.02, 0.62, 2.04); c.fillRect(-3.62, -0.68, 0.5, 1.36);
    c.fillStyle = '#bfe3ee'; ell(c, 3.32, 0, 0.3, 0.82); c.fill();
    c.restore();
    c.strokeStyle = '#5a4030'; c.lineWidth = 0.48; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0.6); c.lineTo(-1.85, 4.3); c.stroke();
    c.beginPath(); c.moveTo(0, 0.6); c.lineTo(0.25, 4.35); c.stroke();
    c.beginPath(); c.moveTo(0, 0.6); c.lineTo(2.05, 4.3); c.stroke();
    c.fillStyle = B; ell(c, 0, 0.55, 0.48, 0.48); c.fill();
    c.fillStyle = '#f6d97b'; ell(c, 3.15, -2.5, 0.36, 0.36); c.fill();
  },
  snowman(c, A, B, ink, e) {
    c.fillStyle = grad(c, -2.2, -0.5, 2.3, 3.6, [[0, '#ffffff'], [1, '#c3d5e8']]);
    ell(c, 0, 2.15, 2.15, 1.85); c.fill();
    ell(c, 0, -0.55, 1.5, 1.4); c.fill();
    ell(c, 0, -2.65, 1.08, 1.02); c.fill();
    c.fillStyle = ink; c.fillRect(-1.15, -3.85, 2.3, 0.42); c.fillRect(-0.78, -5.15, 1.56, 1.35);
    c.fillStyle = A; c.fillRect(-0.78, -4.12, 1.56, 0.42);
    c.fillStyle = '#e4572e'; poly(c, [[0.05, -2.72], [1.75, -2.5], [0.05, -2.32]]); c.fill();
    c.fillStyle = ink; ell(c, -0.38, -2.95, 0.13, 0.13); c.fill(); ell(c, 0.42, -2.95, 0.13, 0.13); c.fill();
    ell(c, 0, -0.95, 0.17, 0.17); c.fill(); ell(c, 0, -0.25, 0.17, 0.17); c.fill(); ell(c, 0, 0.5, 0.17, 0.17); c.fill();
    c.strokeStyle = '#6b4a2a'; c.lineWidth = 0.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-1.35, -0.9); c.quadraticCurveTo(-2.9, -1.7, -3.35, -3.0); c.stroke();
    c.beginPath(); c.moveTo(1.35, -0.9); c.quadraticCurveTo(2.8, -0.5, 3.5, -1.5); c.stroke();
    c.fillStyle = B; c.fillRect(-0.95, -1.95, 1.9, 0.55);
    poly(c, [[0.45, -1.45], [1.25, -1.45], [1.05, 0.35], [0.35, 0.2]]); c.fill();
  },
  pier(c, A, B, ink, e) {
    c.fillStyle = grad(c, 0, -1.2, 0, 1.2, [[0, shade(A, 1.25)], [1, shade(A, 0.62)]]);
    poly(c, [[-6.6, -0.7], [6.6, -0.7], [5.9, 0.75], [-5.9, 0.75]]); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 0.3;
    for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 1.45, -0.68); c.lineTo(i * 1.32, 0.72); c.stroke(); }
    c.fillStyle = shade(A, 0.55);
    for (const px of [-5.2, -2.6, 0, 2.6, 5.2]) c.fillRect(px - 0.34, 0.7, 0.68, 3.3);
    c.strokeStyle = shade(B, 0.95); c.lineWidth = 0.36; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-6.6, -2.15); c.lineTo(6.6, -2.15); c.stroke();
    for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 1.6, -2.15); c.lineTo(i * 1.6, -0.7); c.stroke(); }
  },
  ladder(c, A, B, ink, e) {
    c.strokeStyle = shade(A, 0.95); c.lineWidth = 0.52; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-1.05, 4.5); c.lineTo(-0.55, -4.5); c.stroke();
    c.beginPath(); c.moveTo(1.25, 4.5); c.lineTo(0.75, -4.5); c.stroke();
    c.lineWidth = 0.42;
    for (let i = 0; i < 6; i++) {
      const yy = -3.6 + i * 1.45, inset = (yy + 4.5) / 9 * 0.5;
      c.beginPath(); c.moveTo(-1.05 + inset, yy); c.lineTo(1.25 - inset, yy); c.stroke();
    }
    c.fillStyle = B; ell(c, 0.1, -4.85, 0.55, 0.45); c.fill();
  },
  globe(c, A, B, ink, e) {
    c.fillStyle = grad(c, -1.9, -3.4, 2.0, 0.6, [[0, shade(A, 1.35)], [1, shade(A, 0.6)]]);
    ell(c, 0, -1.35, 2.05, 2.05); c.fill();
    c.fillStyle = shade(B, 1.05);
    blob(c, [[-1.5, -2.2], [-0.55, -2.95], [0.35, -2.35], [-0.15, -1.5], [-1.15, -1.35]]); c.fill();
    blob(c, [[0.55, -1.15], [1.55, -1.5], [1.7, -0.35], [0.85, 0.05], [0.4, -0.55]]); c.fill();
    blob(c, [[-0.95, -0.35], [-0.15, -0.6], [0.05, 0.45], [-0.75, 0.55]]); c.fill();
    c.strokeStyle = '#d9a441'; c.lineWidth = 0.34;
    c.beginPath(); c.ellipse(0, -1.35, 2.3, 2.3, 0.42, Math.PI * 0.95, Math.PI * 1.95); c.stroke();
    c.strokeStyle = '#6b4a2a'; c.lineWidth = 0.46; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0.75); c.lineTo(0, 2.5); c.stroke();
    c.fillStyle = '#6b4a2a'; ell(c, 0, 2.85, 1.6, 0.42); c.fill();
  },
  paintingMini(c, A, B, ink, e) {
    c.fillStyle = '#b8862e'; c.fillRect(-2.75, -2.15, 5.5, 4.3);
    c.fillStyle = '#8a6420'; c.fillRect(-2.45, -1.85, 4.9, 3.7);
    c.fillStyle = grad(c, 0, -1.7, 0, 1.7, [[0, '#bfe3ee'], [1, '#e8b13c']]);
    c.fillRect(-2.25, -1.65, 4.5, 3.3);
    c.fillStyle = shade(A, 1.0);
    poly(c, [[-2.25, 1.65], [-0.9, -0.5], [0.35, 0.75], [1.25, -0.85], [2.25, 1.65]]); c.fill();
    c.fillStyle = '#f6d97b'; ell(c, 1.45, -1.05, 0.45, 0.45); c.fill();
    c.fillStyle = B; ell(c, -1.45, -1.05, 0.34, 0.34); c.fill();
  },
  violin(c, A, B, ink, e) {
    c.save(); c.rotate(0.5);
    c.fillStyle = grad(c, -1.8, -1.5, 1.9, 2.6, [[0, shade(A, 1.35)], [1, shade(A, 0.58)]]);
    c.beginPath();
    c.moveTo(0, -1.7);
    c.bezierCurveTo(1.55, -1.9, 1.75, -0.55, 1.05, 0.15);
    c.bezierCurveTo(1.95, 0.85, 1.8, 2.55, 0, 2.75);
    c.bezierCurveTo(-1.8, 2.55, -1.95, 0.85, -1.05, 0.15);
    c.bezierCurveTo(-1.75, -0.55, -1.55, -1.9, 0, -1.7);
    c.fill();
    c.fillStyle = '#4a2a16'; c.fillRect(-0.3, -4.3, 0.6, 2.9);
    ell(c, 0, -4.55, 0.52, 0.62); c.fill();
    c.strokeStyle = 'rgba(40,20,10,0.8)'; c.lineWidth = 0.24;
    c.beginPath(); c.moveTo(-0.85, 0.1); c.quadraticCurveTo(-1.1, 0.75, -0.8, 1.35); c.stroke();
    c.beginPath(); c.moveTo(0.85, 0.1); c.quadraticCurveTo(1.1, 0.75, 0.8, 1.35); c.stroke();
    c.strokeStyle = 'rgba(255,240,210,0.85)'; c.lineWidth = 0.16;
    for (const xx of [-0.22, 0, 0.22]) { c.beginPath(); c.moveTo(xx, -4.2); c.lineTo(xx * 1.6, 2.2); c.stroke(); }
    c.restore();
    c.strokeStyle = '#6b4a2a'; c.lineWidth = 0.3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-2.9, 2.9); c.lineTo(2.6, -2.2); c.stroke();
    c.fillStyle = B; ell(c, 2.72, -2.32, 0.32, 0.32); c.fill();
  },
  tent(c, A, B, ink, e) {
    c.fillStyle = grad(c, -3.2, -2.6, 3.2, 3.0, [[0, shade(A, 1.25)], [1, shade(A, 0.65)]]);
    poly(c, [[-3.4, 3.0], [0, -3.1], [3.4, 3.0]]); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.2)';
    poly(c, [[0, -3.1], [3.4, 3.0], [0.9, 3.0]]); c.fill();
    c.fillStyle = e.open ? '#ffd97a' : '#33241a';
    poly(c, [[-0.95, 3.0], [0, -0.9], [0.95, 3.0]]); c.fill();
    if (e.open) { c.fillStyle = shade(B, 1.05); poly(c, [[0, -0.9], [0.95, 3.0], [1.75, 3.0]]); c.fill(); }
    c.strokeStyle = '#5a4030'; c.lineWidth = 0.36; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -3.1); c.lineTo(0, -4.25); c.stroke();
    c.fillStyle = B; poly(c, [[0, -4.25], [0, -3.45], [1.6, -3.85]]); c.fill();
  },
  signature(c, A, B, ink, e) {
    c.strokeStyle = e.stripe ? '#8e2f38' : 'rgba(43,29,46,0.88)';
    c.lineWidth = 0.34; c.lineCap = 'round';
    c.beginPath();
    if (e.stripe) {
      // the forger's hand: bigger, loopier, wrong flourish
      c.moveTo(-3.1, 0.9);
      c.bezierCurveTo(-2.2, -2.3, -0.9, 1.6, -0.2, -0.9);
      c.bezierCurveTo(0.5, -3.0, 1.5, 1.3, 2.2, -0.5);
      c.bezierCurveTo(2.7, -1.9, 3.5, 0.6, 4.3, -0.9);
      c.stroke();
      c.beginPath(); c.moveTo(-3.3, 1.7); c.quadraticCurveTo(0.4, 0.7, 4.5, 1.55); c.stroke();
    } else {
      c.moveTo(-3.0, 0.7);
      c.bezierCurveTo(-2.3, -1.7, -1.3, 1.15, -0.6, -0.55);
      c.bezierCurveTo(0.05, -2.05, 0.85, 0.95, 1.45, -0.35);
      c.bezierCurveTo(1.95, -1.45, 2.7, 0.35, 3.4, -0.55);
      c.stroke();
      c.beginPath(); c.moveTo(-3.15, 1.45); c.quadraticCurveTo(0.2, 0.95, 3.6, 1.3); c.stroke();
    }
    c.fillStyle = e.stripe ? '#8e2f38' : 'rgba(43,29,46,0.88)';
    ell(c, 3.95, 0.95, 0.22, 0.22); c.fill();
  },
};

// Draw one element into painting rect (x,y,w,h). Painting space 100x75.
export function drawElement(ctx, e, pal, x, y, w, h) {
  if (e.hidden) return;
  const u = w / 100;
  const cx = x + e.x * u, cy = y + e.y * (h / 75);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  // soft ground shadow (false-shadow tells shift it sideways);
  // sky elements cast none
  if (e.s >= 2.1 && e.y < 62) {
    // rim/back light: a warm halo seats big subjects in the scene
    const bg = ctx.createRadialGradient(cx, cy - e.s * u, u, cx, cy, 6.4 * e.s * u);
    bg.addColorStop(0, 'rgba(255,230,175,0.20)'); bg.addColorStop(1, 'rgba(255,220,160,0)');
    ctx.fillStyle = bg; ell(ctx, cx, cy, 6.4 * e.s * u, 6.4 * e.s * u); ctx.fill();
  }
  if (e.y >= 44 && !['kite', 'balloon'].includes(e.t)) {
    ctx.fillStyle = 'rgba(20,12,20,0.16)';
    ell(ctx, cx + e.shadowDx * u, cy + 4.5 * e.s * u, 3.9 * e.s * u, 0.95 * e.s * u);
    ctx.fill();
    ctx.fillStyle = 'rgba(20,12,20,0.30)';
    ell(ctx, cx + e.shadowDx * u, cy + 4.35 * e.s * u, 3.1 * e.s * u, 0.72 * e.s * u);
    ctx.fill();
  } else if (e.shadowDx) {
    ctx.fillStyle = 'rgba(20,12,20,0.30)';
    ell(ctx, cx + e.shadowDx * u, cy + 3.4 * e.s * u, 2.6 * e.s * u, 0.6 * e.s * u);
    ctx.fill();
  }
  if (e.glow && !['sun', 'moon', 'candle', 'lamp', 'lighthouse', 'chandelier'].includes(e.t)) {
    const g = ctx.createRadialGradient(cx, cy, u, cx, cy, 6.2 * e.s * u);
    g.addColorStop(0, 'rgba(255,226,150,0.55)'); g.addColorStop(1, 'rgba(255,210,110,0)');
    ctx.fillStyle = g; ell(ctx, cx, cy, 6.2 * e.s * u, 6.2 * e.s * u); ctx.fill();
  }
  ctx.translate(cx, cy);
  ctx.rotate(e.rot || 0);
  ctx.scale((e.flip ? -1 : 1) * e.s * u, e.s * u);
  const A = pal.acc[e.c % pal.acc.length];
  const B = pal.acc[(e.c + 2) % pal.acc.length];
  (P[e.t] || P.star)(ctx, A, B, pal.ink, e);
  if (e.stripe && e.t !== 'signature') {
    // restriped: bold madder-red bands the painter never used —
    // on the sun it reads as a striped sun, not pale hatching
    ctx.save();
    ell(ctx, 0, 0, 3.55, 3.55); ctx.clip();
    ctx.fillStyle = 'rgba(158,42,52,0.86)';
    for (let i = -3; i < 4; i++) {
      ctx.save(); ctx.rotate(0.6); ctx.fillRect(i * 1.7 - 0.4, -5.5, 0.8, 11); ctx.restore();
    }
    ctx.fillStyle = 'rgba(255,240,210,0.5)';
    for (let i = -3; i < 4; i++) {
      ctx.save(); ctx.rotate(0.6); ctx.fillRect(i * 1.7 + 0.42, -5.5, 0.16, 11); ctx.restore();
    }
    ctx.restore();
  }
  if (e.open && !['window', 'book', 'house', 'umbrella', 'stall', 'dome', 'curtain', 'table', 'bottle', 'barrel', 'tower', 'windmill', 'tent'].includes(e.t)) {
    // generic "opened" tell: a bright hatch swung open on the element
    ctx.fillStyle = 'rgba(255,217,122,0.92)';
    poly(ctx, [[0.3, -0.3], [2.2, -1.8], [2.5, -0.35], [0.85, 0.7]]); ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,20,0.8)'; ctx.lineWidth = 0.3; ctx.stroke();
    ctx.fillStyle = '#fff3c4'; ell(ctx, 0.55, 0.35, 0.62, 0.62); ctx.fill();
  }
  ctx.restore();
}

// Painterly finish, identical on original and forgery (seeded from
// the painting alone, never from the element list — texture must
// never read as a difference): impasto brush dabs in palette light
// and shadow, a fine canvas weave, a warm glaze from the gallery
// spotlight, and a vignette that seats the scene in its frame.
// Dab count scales with area so campaign minis stay cheap and clean.
function painterlyFinish(ctx, p, x, y, w, h) {
  const pal = PALETTES[p.pal];
  const r = rng(p.seed * 31 + 7);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const area = w * h;
  const dabs = Math.round(Math.min(300, Math.max(14, area / 950)));
  const dabAlpha = Math.min(1, w / 430);
  const lights = ['rgba(255,244,214,', 'rgba(255,226,180,', 'rgba(255,255,255,'];
  const darks = ['rgba(74,44,34,', 'rgba(58,36,44,', 'rgba(44,40,62,'];
  ctx.lineCap = 'round';
  for (let i = 0; i < dabs; i++) {
    const bx = x + r() * w, by = y + r() * h;
    // strokes lie flatter near the horizon/sea, steeper in the sky:
    // a cheap stand-in for a hand following the forms
    const flat = by > y + h * 0.55;
    const ang = (r() - 0.5) * (flat ? 0.3 : 0.45);
    const len = w * (0.012 + r() * 0.034);
    const light = r() > 0.46;
    const base = light ? lights[Math.floor(r() * 3)] : darks[Math.floor(r() * 3)];
    ctx.strokeStyle = base + ((0.028 + r() * 0.05) * dabAlpha).toFixed(3) + ')';
    ctx.lineWidth = Math.max(1.0, w * (0.003 + r() * 0.0065));
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(
      bx + Math.cos(ang) * len * 0.5, by + Math.sin(ang) * len * 0.5 - len * 0.12,
      bx + Math.cos(ang) * len, by + Math.sin(ang) * len);
    ctx.stroke();
    // impasto ridge: a hairline of light along the dab's top edge
    if (r() > 0.55) {
      ctx.strokeStyle = 'rgba(255,250,232,' + ((0.03 + r() * 0.04) * dabAlpha).toFixed(3) + ')';
      ctx.lineWidth = Math.max(0.7, w * 0.0022);
      ctx.beginPath();
      ctx.moveTo(bx, by - ctx.lineWidth * 2.2);
      ctx.lineTo(bx + Math.cos(ang) * len * 0.82, by + Math.sin(ang) * len * 0.82 - ctx.lineWidth * 2.2);
      ctx.stroke();
    }
  }
  // canvas weave: sparse cross-hatch grain, stronger at full size
  if (w > 260) {
    ctx.fillStyle = 'rgba(255,248,230,0.032)';
    const step = Math.max(4, w / 130);
    for (let gx = x + step / 2; gx < x + w; gx += step) {
      for (let gy = y + ((gx / step) % 2) * step / 2; gy < y + h; gy += step) {
        if (r() > 0.42) ctx.fillRect(gx, gy, 1.3, 1.3);
      }
    }
    ctx.fillStyle = 'rgba(10,6,14,0.032)';
    for (let i = 0; i < 420; i++) ctx.fillRect(x + r() * w, y + r() * h, 1.4, 1.4);
  }
  // warm glaze pooled under the spotlight, cool falloff below
  const glaze = ctx.createRadialGradient(x + w * 0.5, y + h * 0.08, w * 0.08, x + w * 0.5, y + h * 0.42, w * 0.85);
  glaze.addColorStop(0, 'rgba(255,224,160,0.16)');
  glaze.addColorStop(0.55, 'rgba(255,210,150,0.05)');
  glaze.addColorStop(1, 'rgba(20,16,40,0.10)');
  ctx.fillStyle = glaze; ctx.fillRect(x, y, w, h);
  // inner frame shadow: the gilt lip throws shade onto the canvas
  const lip = Math.max(2.5, w * 0.018);
  let lg = ctx.createLinearGradient(x, y, x, y + lip * 2.4);
  lg.addColorStop(0, 'rgba(12,7,10,0.32)'); lg.addColorStop(1, 'rgba(12,7,10,0)');
  ctx.fillStyle = lg; ctx.fillRect(x, y, w, lip * 2.4);
  lg = ctx.createLinearGradient(x, y, x + lip * 2.0, y);
  lg.addColorStop(0, 'rgba(12,7,10,0.34)'); lg.addColorStop(1, 'rgba(12,7,10,0)');
  ctx.fillStyle = lg; ctx.fillRect(x, y, lip * 2.0, h);
  lg = ctx.createLinearGradient(x + w, y, x + w - lip * 2.0, y);
  lg.addColorStop(0, 'rgba(12,7,10,0.34)'); lg.addColorStop(1, 'rgba(12,7,10,0)');
  ctx.fillStyle = lg; ctx.fillRect(x + w - lip * 2.0, y, lip * 2.0, h);
  lg = ctx.createLinearGradient(x, y + h, x, y + h - lip * 1.7);
  lg.addColorStop(0, 'rgba(12,7,10,0.30)'); lg.addColorStop(1, 'rgba(12,7,10,0)');
  ctx.fillStyle = lg; ctx.fillRect(x, y + h - lip * 1.7, w, lip * 1.7);
  // vignette
  const vg = ctx.createRadialGradient(x + w / 2, y + h / 2, w * 0.30, x + w / 2, y + h / 2, w * 0.80);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(15,8,18,0.38)');
  ctx.fillStyle = vg; ctx.fillRect(x, y, w, h);
  ctx.restore();
}

// Full painting (background + elements, painter's order) into a rect.
export function drawPainting(ctx, p, elements, x, y, w, h) {
  const pal = PALETTES[p.pal];
  paintBackground(ctx, p, x, y, w, h);
  const sorted = [...elements].sort((a, b) => a.y - b.y);
  for (const e of sorted) drawElement(ctx, e, pal, x, y, w, h);
  painterlyFinish(ctx, p, x, y, w, h);
}
