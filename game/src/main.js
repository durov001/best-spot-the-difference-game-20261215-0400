// TWINHARBOUR — two toy towns, built to be the same. In the twin,
// 16 to 33 things are not. Click what differs, in either picture.
// A wrong click costs 5 s. Hints narrow, never point.

import { SETS, TOWNS, KINDS, TOTAL_DIFFS, TOTAL_STARS, buildTown, twinObject, rng } from './data.js';
import { drawObject, RADIUS, HEIGHT } from './art.js';

const W = 1280, H = 800;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.scale(2, 2);

const INK = '#4a3421', RED = '#d84a35', TEAL = '#1f8a9e', GOLD = '#c98f2e';
const CREAM = '#fff8ea', TAN = '#f3dfba', BROWN = '#a06a34', OUT = '#7a5636';
// Champion type system: Fredoka for display + hero numbers,
// Nunito ExtraBold for labels and body. Both ship locally in
// game/assets/fonts/ and load via @font-face in index.html.
const f = (w, s) => `${w} ${s}px Nunito,"Arial Rounded MT Bold",system-ui,sans-serif`;
const fd = (w, s) => `${w} ${s}px Fredoka,Nunito,system-ui,sans-serif`;

// v3 layout: the header breathes (panels start 14 px lower, the
// top bar sits lower with clear air above it) and every column
// below shifts down with it, so the frame ends tight against
// the bottom edge (~788 of 800) instead of leaving a cream band.
// v8 (syahrul: "kolom panel bawah beserta isinya diturunkan
// dikit, sekalian papan MASTER/TWIN juga turun dikit"): both
// boards drop 8 px (74 -> 82) so the MASTER/TWIN tabs clear the
// header with real air, and the bottom panel drops the same
// 8 px with all its columns; the footer stays at 786, so the
// bottom edge remains tight and nothing is cut.
const PANEL = { y: 82, w: 612, h: 492, lx: 14, rx: 654 };
// Board projection inside a panel: u runs down-right, v down-left.
// Sized so the diorama fills the frame edge to edge like the
// reference — side corners crop at the frame, the front corner
// lands near the bottom edge, graph paper survives only as small
// corner triangles dressed with paint pots and pencils.
// v5 (syahrul: "display papannya terlalu rame, posisi papannya
// bawahan dikit"): the board sits lower and larger in the panel —
// top corner at y=92 with graph paper breathing above the roofs
// (v4 cropped the house roofs at the frame), side corners inset
// 16 px, front corner at y=464 with a paper margin below. The
// wider vertical spread is what lets the quay empty out.
const proj = (u, v) => [306 + (u - v) * 29, 92 + (u + v) * 18.6];

let mode = 'play';           // play | campaign | payoff
let built = null;            // buildTown result
let found = new Set();
let points = 0, streak = 0, bestStreak = 0, misses = 0, hintsLeft = 3;
let timeLeft = 300, paused = false, frozen = false;
let lastFind = null, lastPoints = 0, hintAt = null, flash = null;
let stars = JSON.parse(localStorage.getItem('twinharbour-stars') || '{}');

function startTown(idx, preset = {}) {
  built = buildTown(TOWNS[idx]);
  found = new Set(preset.found || []);
  points = preset.points || 0;
  streak = preset.streak || 0; bestStreak = streak;
  misses = preset.misses || 0; hintsLeft = preset.hints ?? 3;
  timeLeft = preset.time ?? (170 + built.town.diffs * 6);
  lastFind = preset.lastFind || null;
  lastPoints = preset.lastPoints || 0;
  hintAt = preset.hintAt || null;
  paused = false; frozen = !!preset.frozen;
  mode = preset.mode || 'play';
}

const clock = s => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
const fmt = n => n.toLocaleString('en-US');

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function text(c, s, x, y, font, color, align = 'left') {
  c.font = font; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'alphabetic';
  c.fillText(s, x, y);
}
function wrap(c, s, x, y, maxW, lh, font, color) {
  c.font = font; c.fillStyle = color; c.textAlign = 'left';
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (c.measureText(line + w).width > maxW && line) { c.fillText(line, x, yy); yy += lh; line = ''; }
    line += w + ' ';
  }
  c.fillText(line.trim(), x, yy);
  return yy;
}
function star(c, x, y, r, fill) {
  c.save(); c.translate(x, y); c.fillStyle = fill; c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.46 : r;
    const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fill();
  c.strokeStyle = OUT; c.lineWidth = Math.max(2, r * 0.09); c.lineJoin = 'round'; c.stroke();
  c.restore();
}

// ---------- scene ----------
function drawBoard(c, theme, townSeed) {
  const top = proj(0, 0), right = proj(10, 0), bottom = proj(10, 10), left = proj(0, 10);
  // board thickness — chunky toy base with a brown outline
  const sideFace = (a, b, col) => {
    c.beginPath();
    c.moveTo(...a); c.lineTo(...b); c.lineTo(b[0], b[1] + 20);
    c.lineTo(a[0], a[1] + 20); c.closePath();
    const g = c.createLinearGradient(0, a[1], 0, a[1] + 44);
    g.addColorStop(0, shade(col, 1.14)); g.addColorStop(1, shade(col, 0.74));
    c.fillStyle = g; c.fill();
    c.strokeStyle = OUT; c.lineWidth = 2.4; c.lineJoin = 'round'; c.stroke();
    // one soft seam down the thin toy base
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(a[0], a[1] + 10); c.lineTo(b[0], b[1] + 10);
    c.stroke();
  };
  sideFace(left, bottom, theme.side);
  sideFace(bottom, right, shade(theme.side, 0.85));
  // top face with a soft vertical gradient
  c.beginPath();
  c.moveTo(...top); c.lineTo(...right); c.lineTo(...bottom); c.lineTo(...left);
  c.closePath();
  const gg = c.createLinearGradient(0, top[1], 0, bottom[1]);
  gg.addColorStop(0, shade(theme.ground, 1.06)); gg.addColorStop(1, theme.ground2);
  c.fillStyle = gg; c.fill();
  c.save(); c.clip();
  // checker paving, alternating soft diamonds
  for (let u = 0; u < 10; u++) for (let v = 0; v < 10; v++) {
    if ((u + v) % 2) continue;
    const pts = [proj(u, v), proj(u + 1, v), proj(u + 1, v + 1), proj(u, v + 1)];
    c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.closePath(); c.fillStyle = 'rgba(255,255,255,0.10)'; c.fill();
  }
  // v5: no plaza medallion, no radiating paths — the quay surface
  // stays quiet so the few subjects on it read clearly.
  // iso grid
  c.strokeStyle = 'rgba(160,120,70,0.10)'; c.lineWidth = 1.2;
  for (let i = 1; i < 10; i++) {
    let a = proj(i, 0), b = proj(i, 10);
    c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke();
    a = proj(0, i); b = proj(10, i);
    c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke();
  }
  // Winter: one big empty ice pond in the middle of the board,
  // skaters around its rim, nobody in the centre — the reference
  // hint shot's whole composition.
  if (theme.pond) {
    const [cx, cy] = [306, 315];
    c.beginPath(); c.ellipse(cx, cy + 5, 172, 66, 0, 0, Math.PI * 2);
    c.fillStyle = 'rgba(140,180,205,0.35)'; c.fill();
    c.beginPath(); c.ellipse(cx, cy, 168, 63, 0, 0, Math.PI * 2);
    const ig = c.createRadialGradient(cx - 50, cy - 24, 30, cx, cy, 190);
    ig.addColorStop(0, '#eaf7fd'); ig.addColorStop(0.6, '#c4e9f7'); ig.addColorStop(1, '#9fd4ec');
    c.fillStyle = ig; c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 4; c.stroke();
    c.strokeStyle = 'rgba(120,175,205,0.5)'; c.lineWidth = 2.4;
    c.beginPath(); c.ellipse(cx, cy, 176, 68, 0, 0, Math.PI * 2); c.stroke();
    // a few skate arcs, kept to the rim so the centre stays empty
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2.6; c.lineCap = 'round';
    [[-118, -18, 34], [96, -30, 40], [-70, 34, 44], [70, 30, 36], [0, -46, 52]].forEach(([dx, dy, w]) => {
      c.beginPath(); c.moveTo(cx + dx - w / 2, cy + dy);
      c.quadraticCurveTo(cx + dx, cy + dy - 8, cx + dx + w / 2, cy + dy); c.stroke();
    });
    // snow drifts in the board's quiet corners
    c.fillStyle = 'rgba(255,255,255,0.85)';
    [[120, 262, 44, 13], [492, 262, 40, 12], [196, 428, 52, 14], [420, 424, 48, 13]].forEach(([x, y, rx, ry]) => {
      c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
    });
  }
  // water across the front, gradient + foam shore + waves
  if (theme.water && !theme.pond) {
    const shore = 13.0;
    const p1 = proj(shore - 10, 10), p2 = proj(10, shore - 10);
    c.beginPath();
    c.moveTo(...p1); c.lineTo(...bottom); c.lineTo(...p2); c.closePath();
    const wg = c.createLinearGradient(0, p1[1], 0, bottom[1]);
    wg.addColorStop(0, shade(theme.water, 1.18)); wg.addColorStop(1, shade(theme.water, 0.82));
    c.fillStyle = wg; c.fill();
    // quay planks along the shore
    c.strokeStyle = 'rgba(122,82,44,0.55)'; c.lineWidth = 7;
    c.beginPath(); c.moveTo(...p1); c.lineTo(...p2); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 3.2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(p1[0], p1[1] + 7); c.lineTo(p2[0], p2[1] + 7); c.stroke();
    // scalloped foam lapping the quay
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2.6;
    for (let t = 0.06; t < 1; t += 0.09) {
      const fx = p1[0] + (p2[0] - p1[0]) * t, fy = p1[1] + (p2[1] - p1[1]) * t + 15;
      c.beginPath(); c.arc(fx, fy, 9, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    }
    const r = rng(townSeed);
    c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 2.8;
    for (let i = 0; i < 18; i++) {
      const u = 3 + r() * 6.6, v = Math.max(3, shore - u + 0.55 + r() * 2.6);
      if (v > 9.7) continue;
      const [x, y] = proj(u, v);
      c.beginPath(); c.moveTo(x - 11, y); c.quadraticCurveTo(x, y - 5, x + 11, y); c.stroke();
    }
  }
  // ground speckles + flower dots
  const r2 = rng(townSeed + 7);
  for (let i = 0; i < 24; i++) {
    const [x, y] = proj(r2() * 9.6 + 0.2, r2() * 9.6 + 0.2);
    c.beginPath(); c.arc(x, y, 2.4, 0, Math.PI * 2);
    c.fillStyle = i % 5 ? 'rgba(170,130,80,0.22)' : 'rgba(232,122,176,0.5)'; c.fill();
  }
  c.restore();
  c.beginPath();
  c.moveTo(...top); c.lineTo(...right); c.lineTo(...bottom); c.lineTo(...left);
  c.closePath(); c.strokeStyle = OUT; c.lineWidth = 2.4; c.lineJoin = 'round'; c.stroke();
}
function shade(hex, f) {
  let r, g, b;
  if (hex[0] === '#') {
    const n = parseInt(hex.slice(1), 16);
    r = (n >> 16) & 255; g = (n >> 8) & 255; b = n & 255;
  } else {
    [r, g, b] = hex.match(/\d+/g).map(Number);
  }
  const cl = v => Math.min(255, Math.round(v * f));
  return `rgb(${cl(r)},${cl(g)},${cl(b)})`;
}

function diffFor(oi) { return built.diffs.find(d => d.obj === oi); }

// Per-type render scale: houses and landmarks stay grand without
// cropping, people and props grow so tells read at thumbnail size.
const TYPE_SCALE = {
  house: 1.18, lighthouse: 1.04, pine: 1.05, carousel: 1.08,
  windmill: 1.02, greenhouse: 1.08, stall: 1.1, sign: 1.06,
  person: 0.94, boat: 1.02, seal: 0.9, crab: 0.92, tree: 0.98, pineSmall: 1.0, appleTree: 0.98,
};
// v5: a whisper of depth — front subjects a touch larger than back
// ones, so the quay reads as a place, not a sticker sheet.
const objScale = o => o.s * (TYPE_SCALE[o.type] || 1.02) * (0.94 + (o.u + o.v) * 0.008);

// Draw one town picture in panel-local coordinates (612×496).
function drawScene(c, side, opts = {}) {
  const { objects, diffs, theme, town } = built;
  // graph-paper table — faint, minimised: the board owns the frame
  const sg = c.createLinearGradient(0, 0, 0, PANEL.h);
  sg.addColorStop(0, shade(theme.sky, 1.04)); sg.addColorStop(1, shade(theme.sky, 0.94));
  c.fillStyle = sg; c.fillRect(0, 0, PANEL.w, PANEL.h);
  c.strokeStyle = 'rgba(110,160,190,0.17)'; c.lineWidth = 1.1;
  for (let x = 0; x <= PANEL.w; x += 30) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, PANEL.h); c.stroke(); }
  for (let y = 0; y <= PANEL.h; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(PANEL.w, y); c.stroke(); }

  drawBoard(c, theme, town.seed);

  // bunting string toward the landmark
  const b = objects.find(o => o.type === 'bunting');
  if (b) {
    const [x1, y1] = proj(4.6, 2.2), [x2, y2] = proj(7.1, 0.9);
    c.strokeStyle = OUT; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(x1, y1 - 92);
    c.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 - 62, x2, y2 - 112); c.stroke();
    const cols = ['#e2483d', '#f2b01e', '#35a05a', '#2f7fc4', '#e87ab0'];
    for (let i = 0; i < 5; i++) {
      const t = (i + 0.5) / 5;
      const x = x1 + (x2 - x1) * t, y = (y1 - 92) + ((y2 - 112) - (y1 - 92)) * t + Math.sin(t * Math.PI) * 19;
      c.beginPath(); c.moveTo(x - 10, y); c.lineTo(x + 10, y); c.lineTo(x, y + 19); c.closePath();
      c.fillStyle = cols[i % 5]; c.fill();
      c.strokeStyle = OUT; c.lineWidth = 2.2; c.lineJoin = 'round'; c.stroke();
    }
  }

  const order = objects.map((o, i) => i)
    .sort((a, b2) => (objects[a].u + objects[a].v) - (objects[b2].u + objects[b2].v));
  for (const oi of order) {
    let o = objects[oi];
    if (side === 'twin') o = twinObject(o, diffFor(oi));
    const [x, y] = proj(o.u, o.v);
    drawObject(c, { ...o, s: objScale(o) }, x, y);
  }

  // Table dressing in the surviving corner triangles — paint pots,
  // a brush and a pencil, big and outlined like the reference.
  const paintPot = (x, y, col) => {
    c.beginPath(); c.ellipse(x, y + 16, 21, 6, 0, 0, Math.PI * 2);
    c.fillStyle = 'rgba(90,55,25,0.2)'; c.fill();
    rr(c, x - 19, y - 14, 38, 30, 7);
    const g = c.createLinearGradient(x - 19, 0, x + 19, 0);
    g.addColorStop(0, shade(col, 0.8)); g.addColorStop(0.4, shade(col, 1.15)); g.addColorStop(1, shade(col, 0.75));
    c.fillStyle = g; c.fill(); c.strokeStyle = OUT; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.ellipse(x, y - 14, 19, 6.5, 0, 0, Math.PI * 2);
    c.fillStyle = '#ffffff'; c.fill(); c.stroke();
    c.beginPath(); c.ellipse(x, y - 14, 13.5, 4.2, 0, 0, Math.PI * 2);
    c.fillStyle = col; c.fill();
  };
  paintPot(40, 442, '#e2483d');
  paintPot(574, 442, '#2f7fc4');
  // brush resting bottom-left
  c.save(); c.translate(118, 464); c.rotate(-0.16);
  rr(c, -52, -4.5, 78, 9, 4.5); c.fillStyle = '#2bb3a3'; c.fill();
  c.strokeStyle = OUT; c.lineWidth = 2.6; c.stroke();
  rr(c, 24, -5.5, 14, 11, 2); c.fillStyle = '#c9d4dc'; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(38, -5); c.quadraticCurveTo(56, 0, 38, 5); c.closePath();
  c.fillStyle = '#e2483d'; c.fill(); c.stroke(); c.restore();
  // pencil bottom-right
  c.save(); c.translate(540, 462); c.rotate(-0.72); c.scale(0.9, 0.9);
  rr(c, -5.5, -66, 11, 66, 3); c.fillStyle = '#f2b01e'; c.fill();
  c.strokeStyle = OUT; c.lineWidth = 2.6; c.stroke();
  rr(c, -5.5, -76, 11, 11, 3); c.fillStyle = '#e87ab0'; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-5.5, 0); c.lineTo(5.5, 0); c.lineTo(0, 15); c.closePath();
  c.fillStyle = '#f6c79b'; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-2.2, 9.5); c.lineTo(2.2, 9.5); c.lineTo(0, 15); c.closePath();
  c.fillStyle = '#3a2a1c'; c.fill(); c.restore();

  if (opts.rings) {
    for (const di of found) {
      const d = diffs[di]; if (!d) continue;
      const o = objects[d.obj];
      const [x, y] = proj(o.u, o.v);
      const s = objScale(o);
      ring(c, x, y - HEIGHT[o.type] * s * 0.42, Math.min(43, RADIUS[o.type] * s * 0.68 + 4));
    }
  }
  if (opts.hint && hintAt) {
    const [hx, hy] = hintAt;
    c.save();
    // faint radar rings, then the big dashed blue circle that
    // narrows the search to the pond — never a point, never an arrow
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 3;
    c.beginPath(); c.arc(hx, hy, 182, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(hx, hy, 112, 0, Math.PI * 2); c.stroke();
    c.setLineDash([30, 17]); c.lineCap = 'round';
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 10;
    c.beginPath(); c.arc(hx, hy, 152, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#2f6fb2'; c.lineWidth = 6.5;
    c.beginPath(); c.arc(hx, hy, 152, 0, Math.PI * 2); c.stroke();
    c.setLineDash([]);
    c.restore();
  }
  if (opts.tag && lastFind != null && side === 'twin') {
    const d = diffs[lastFind], o = objects[d.obj];
    const [x, y] = proj(o.u, o.v);
    // tag sits clear below the sign disc, never over the icon
    const ty = y - HEIGHT[o.type] * objScale(o) * 0.4;
    rr(c, x - 20, ty, 76, 33, 9);
    const g = c.createLinearGradient(0, ty, 0, ty + 33);
    g.addColorStop(0, '#ffd34d'); g.addColorStop(1, '#f2a81e');
    c.fillStyle = g; c.fill();
    c.strokeStyle = OUT; c.lineWidth = 3; c.stroke();
    text(c, '+' + lastPoints, x + 18, ty + 24.5, fd(600, 22), INK, 'center');
  }
}
function ring(c, x, y, r) {
  // v4: a thin elegant gold ring with a small red pin, like the
  // reference — not a thick halo swallowing the tell.
  c.save();
  c.lineWidth = 3.8; c.strokeStyle = 'rgba(255,255,255,0.85)';
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 2.3; c.strokeStyle = GOLD;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 1.1; c.strokeStyle = 'rgba(122,86,54,0.5)';
  c.beginPath(); c.arc(x, y, r + 2.6, 0, Math.PI * 2); c.stroke();
  const a = -0.7;
  c.beginPath(); c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 4.4, 0, Math.PI * 2);
  c.fillStyle = RED; c.fill(); c.lineWidth = 1.8; c.strokeStyle = '#fff'; c.stroke();
  c.restore();
}

function drawPanel(c, x, label, side, opts) {
  // chunky terracotta frame, proportional to the board inside
  rr(c, x, PANEL.y, PANEL.w, PANEL.h, 20);
  const fg = c.createLinearGradient(0, PANEL.y, 0, PANEL.y + PANEL.h);
  fg.addColorStop(0, '#f0b183'); fg.addColorStop(1, '#dd9260');
  c.fillStyle = fg; c.fill();
  c.strokeStyle = OUT; c.lineWidth = 2.6; c.stroke();
  c.save();
  rr(c, x + 8, PANEL.y + 8, PANEL.w - 16, PANEL.h - 16, 14); c.clip();
  c.translate(x + 8, PANEL.y + 8);
  c.scale((PANEL.w - 16) / PANEL.w, (PANEL.h - 16) / PANEL.h);
  drawScene(c, side, opts);
  c.restore();
  rr(c, x + 8, PANEL.y + 8, PANEL.w - 16, PANEL.h - 16, 14);
  c.strokeStyle = 'rgba(90,58,34,0.65)'; c.lineWidth = 2.4; c.stroke();
  // tab straddling the frame, clear of the top bar
  const tw = 124;
  rr(c, x + PANEL.w / 2 - tw / 2, PANEL.y - 14, tw, 31, 10);
  c.fillStyle = side === 'master' ? '#ffffff' : '#f7dc8a'; c.fill();
  c.strokeStyle = OUT; c.lineWidth = 3; c.stroke();
  text(c, label, x + PANEL.w / 2, PANEL.y + 8, fd(600, 19), INK, 'center');
}

// ---------- chrome ----------
function drawTopBar(c, mult) {
  // v3: the whole header drops 9 px so title, FOUND/LEFT, TIME
  // and POINTS get clear air above them instead of hugging y=9.
  c.save(); c.translate(0, 9);
  const total = built.town.diffs;
  // Measured left-to-right layout: every label and hero number gets
  // its real width plus a fixed gap, so nothing can ever overlap —
  // the v1 divider-through-the-12 bug is structurally impossible.
  const measure = (s, font) => { c.font = font; return c.measureText(s).width; };
  let x = 16;
  const titleFont = fd(600, 28);
  text(c, 'TWINHARBOUR', x, 41, titleFont, RED);
  x += measure('TWINHARBOUR', titleFont) + 18;
  const labelFont = f(900, 21), heroFont = fd(600, 40);
  text(c, 'FOUND', x, 40, labelFont, INK);
  x += measure('FOUND', labelFont) + 8;
  text(c, String(found.size), x, 43, heroFont, RED);
  x += measure(String(found.size), heroFont) + 14;
  c.strokeStyle = BROWN; c.lineWidth = 2.6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, 13); c.lineTo(x, 43); c.stroke();
  x += 14;
  text(c, 'LEFT', x, 40, labelFont, INK);
  x += measure('LEFT', labelFont) + 8;
  text(c, String(total - found.size), x, 43, heroFont, TEAL);
  x += measure(String(total - found.size), heroFont) + 18;
  if (mult) {
    rr(c, x, 9, 198, 39, 11);
    const g = c.createLinearGradient(0, 9, 0, 48);
    g.addColorStop(0, '#e85a44'); g.addColorStop(1, '#c93a28');
    c.fillStyle = g; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2.6; c.stroke();
    text(c, mult[0], x + 13, 38, fd(600, 25), '#fff');
    text(c, mult[1], x + 58, 26, f(900, 12.5), '#fff');
    text(c, mult[2], x + 58, 42, f(900, 12.5), '#fff');
  } else {
    for (let i = 0; i < 8; i++) {
      c.beginPath(); c.arc(x + 7 + i * 17.5, 21, 6.4, 0, Math.PI * 2);
      c.fillStyle = i < Math.min(streak, 8) ? RED : '#e5d3ae'; c.fill();
      c.strokeStyle = 'rgba(90,58,34,0.5)'; c.lineWidth = 1.6; c.stroke();
    }
    text(c, 'THEN', x, 45, f(900, 15), INK);
    text(c, '×2', x + 50, 45, fd(600, 18), RED);
  }
  // v11 (syahrul: "WRONG CLICK -5s" kekecilan di shot 1+2): the
  // time pill compacts (724+332 -> 702+270, bar 148 -> 106) to
  // buy the wrong-click block real size — WRONG CLICK 13 -> 19 px
  // Nunito ExtraBold, −5 s 14.5 -> 25 px Fredoka red, POINTS
  // label 12 -> 15 px. Measured with the real faces: pill ends
  // 972, WRONG CLICK runs 988..1127, the points number starts
  // ~1185, right margin stays 16 — no overlaps at any preset,
  // and the payoff ×3 pill (ends 691) keeps 11 px of air.
  const tx = 702;
  rr(c, tx, 9, 270, 39, 13); c.fillStyle = '#fff'; c.fill();
  c.strokeStyle = OUT; c.lineWidth = 2.8; c.stroke();
  text(c, 'TIME', tx + 14, 36, f(900, 17), INK);
  const frac = Math.max(0, Math.min(1, timeLeft / (170 + total * 6)));
  rr(c, tx + 64, 19, 106, 19, 9.5); c.fillStyle = '#efe3c8'; c.fill();
  c.strokeStyle = 'rgba(90,58,34,0.35)'; c.lineWidth = 1.6; c.stroke();
  if (frac > 0) {
    rr(c, tx + 64, 19, Math.max(19, 106 * frac), 19, 9.5);
    c.fillStyle = timeLeft < 30 ? RED : '#35a05a'; c.fill();
  }
  c.strokeStyle = 'rgba(122,86,54,0.45)'; c.lineWidth = 1.6;
  for (let i = 1; i < 5; i++) {
    c.beginPath(); c.moveTo(tx + 64 + i * 21.2, 20); c.lineTo(tx + 64 + i * 21.2, 37); c.stroke();
  }
  text(c, clock(timeLeft), tx + 256, 39, fd(600, 29), timeLeft < 30 ? RED : '#2e8b57', 'right');
  text(c, 'WRONG CLICK', 988, 27, f(900, 19), INK);
  text(c, '−5 s', 988, 53, fd(600, 25), RED);
  text(c, fmt(points), 1264, 38, fd(600, 35), INK, 'right');
  text(c, 'POINTS', 1264, 55, f(900, 15), INK, 'right');
  c.restore();
}

function kindIcon(c, id, x, y, s = 1, col = INK, accent = RED) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round';
  if (id === 'plain') {
    c.beginPath(); c.moveTo(-11, 2); c.lineTo(0, -11); c.lineTo(11, 2); c.stroke();
    c.strokeRect(-8, 2, 16, 10);
    c.beginPath(); c.arc(0, 6, 2.6, 0, Math.PI * 2); c.fillStyle = accent; c.fill();
  } else if (id === 'many') {
    [[-8, -6], [2, -8], [9, -3], [-4, 3], [6, 6]].forEach(([px, py], i) => {
      c.beginPath(); c.arc(px, py, 4.4, 0, Math.PI * 2);
      if (i === 3) { c.fillStyle = accent; c.fill(); } else c.stroke();
    });
  } else if (id === 'pattern') {
    for (let i = 0; i < 4; i++) {
      c.fillStyle = i === 2 ? accent : col;
      c.fillRect(-11 + i * 6, -11, 3.6, 22);
    }
  } else if (id === 'pair') {
    c.beginPath(); c.moveTo(-12, 10); c.lineTo(-4, -10); c.lineTo(2, 10); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(1, 10); c.lineTo(8, -6); c.lineTo(13, 10); c.closePath();
    c.fillStyle = accent; c.fill();
  } else if (id === 'behind') {
    c.strokeRect(-12, -2, 15, 13);
    c.beginPath(); c.arc(6, -4, 8, 0, Math.PI * 2); c.fillStyle = accent; c.fill();
  } else if (id === 'shadow') {
    c.beginPath(); c.moveTo(-2, -12); c.lineTo(-2, 8); c.stroke();
    c.beginPath(); c.arc(-2, -14, 4, 0, Math.PI * 2); c.fill();
    c.fillStyle = accent; c.beginPath();
    c.ellipse(7, 9, 9, 3.4, -0.25, 0, Math.PI * 2); c.fill();
  } else if (id === 'move') {
    c.beginPath(); c.arc(-6, 0, 8, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(7, 0, 8, 0, Math.PI * 2); c.fillStyle = accent; c.fill();
    c.strokeStyle = col; c.beginPath(); c.moveTo(-6, -13); c.lineTo(7, -13); c.stroke();
  } else if (id === 'glass') {
    c.strokeRect(-11, -12, 22, 24);
    c.beginPath(); c.moveTo(0, -12); c.lineTo(0, 12); c.moveTo(-11, 0); c.lineTo(11, 0); c.stroke();
    c.beginPath(); c.arc(5.5, 6, 3, 0, Math.PI * 2); c.fillStyle = accent; c.fill();
  }
  c.restore();
}

// Split crop: master left half, twin right half.
function drawCrop(c, cx, cy, d, diff) {
  const o = built.objects[diff.obj];
  const twin = twinObject(o, diff);
  c.save();
  c.beginPath(); c.arc(cx, cy, d / 2, 0, Math.PI * 2); c.clip();
  c.fillStyle = '#fdf3da'; c.fillRect(cx - d / 2, cy - d / 2, d, d);
  c.fillStyle = '#f3e2bc'; c.fillRect(cx, cy - d / 2, d / 2, d);
  const s = Math.min((d * 0.92) / HEIGHT[o.type], (d * 0.5) / RADIUS[o.type]);
  const baseY = cy + (HEIGHT[o.type] * s) / 2;
  c.restore();
  c.save();
  c.beginPath(); c.arc(cx, cy, d / 2, 0, Math.PI * 2); c.clip();
  c.fillStyle = '#fdf3da'; c.fillRect(cx - d / 2, cy - d / 2, d / 2, d);
  c.fillStyle = '#f3e2bc'; c.fillRect(cx, cy - d / 2, d / 2, d);
  c.save(); c.beginPath(); c.rect(cx - d / 2, cy - d / 2, d / 2, d); c.clip();
  drawObject(c, { ...o, s }, cx, baseY); c.restore();
  c.save(); c.beginPath(); c.rect(cx, cy - d / 2, d / 2, d); c.clip();
  drawObject(c, { ...twin, s }, cx, baseY); c.restore();
  c.strokeStyle = 'rgba(150,100,50,0.6)'; c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(cx, cy - d / 2); c.lineTo(cx, cy + d / 2); c.stroke();
  c.restore();
  c.lineWidth = 3.4; c.strokeStyle = GOLD;
  c.beginPath(); c.arc(cx, cy, d / 2, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 1.8; c.strokeStyle = 'rgba(90,58,34,0.6)';
  c.beginPath(); c.arc(cx, cy, d / 2 + 2.6, 0, Math.PI * 2); c.stroke();
}

function drawBottomCover(c) {
  // v8: dropped 8 px with the boards (574 -> 582); every column
  // inside is y-relative, so all contents drop together. Panel
  // bottom lands at 758, footer baseline stays at 786.
  const y = 582, h = 176;
  rr(c, 14, y, 1252, h, 16);
  const bg = c.createLinearGradient(0, y, 0, y + h);
  bg.addColorStop(0, '#fffaf0'); bg.addColorStop(1, '#fdf0d8');
  c.fillStyle = bg; c.fill();
  c.strokeStyle = OUT; c.lineWidth = 3.2; c.stroke();
  const div = x => { c.strokeStyle = '#dfc08c'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(x, y + 14); c.lineTo(x, y + h - 14); c.stroke(); };

  // LAST FIND — reverted to v6 on syahrul's order (v7 4px drop cancelled).
  const lf = 0;
  text(c, 'LAST FIND', 34, y + 37 + lf, fd(600, 25), RED);
  if (lastFind != null) {
    rr(c, 170, y + 12 + lf, 74, 31, 9); c.fillStyle = INK; c.fill();
    text(c, '+' + lastPoints, 207, y + 35.5 + lf, fd(600, 21), '#fff', 'center');
    const d = built.diffs[lastFind];
    drawCrop(c, 80, y + 100 + lf, 92, d);
    text(c, 'MASTER', 80, y + 166 + lf, f(900, 15), INK, 'center');
    text(c, '≠', 140, y + 109 + lf, fd(600, 25), RED, 'center');
    // twin-only circle
    const o = built.objects[d.obj], twin = twinObject(o, d);
    c.save();
    c.beginPath(); c.arc(200, y + 100 + lf, 46, 0, Math.PI * 2); c.clip();
    c.fillStyle = '#fdf3da'; c.fillRect(154, y + 54 + lf, 92, 92);
    const ts = Math.min(86 / HEIGHT[o.type], 45 / RADIUS[o.type]);
    drawObject(c, { ...twin, s: ts }, 200, y + 100 + lf + HEIGHT[o.type] * ts / 2);
    c.restore();
    c.lineWidth = 4; c.strokeStyle = GOLD;
    c.beginPath(); c.arc(200, y + 100 + lf, 46, 0, Math.PI * 2); c.stroke();
    text(c, 'TWIN', 200, y + 166 + lf, f(900, 15), INK, 'center');
    wrap(c, d.sentence, 260, y + 76 + lf, 190, 30, f(800, 22.5), INK);
  } else {
    wrap(c, 'Click what differs. Your last find will be explained here.', 34, y + 80 + lf, 420, 30, f(800, 22.5), INK);
  }
  div(470);
  // worth — labels left, hero chips right, one shared rhythm
  text(c, 'A FIND IS WORTH', 490, y + 37, fd(600, 19.5), INK);
  text(c, 'FIRST TEN', 490, y + 76, f(900, 18.5), INK);
  rr(c, 600, y + 52, 60, 33, 8); c.fillStyle = '#f7dc8a'; c.fill();
  c.strokeStyle = OUT; c.lineWidth = 2.4; c.stroke();
  text(c, '100', 630, y + 76.5, fd(600, 22), INK, 'center');
  text(c, 'PAST TEN', 490, y + 118, f(900, 18.5), INK);
  rr(c, 600, y + 94, 60, 33, 8); c.fillStyle = RED; c.fill(); c.stroke();
  text(c, '200', 630, y + 118.5, fd(600, 22), '#fff', 'center');
  text(c, `${streak} in a row: +200 next`, 490, y + 154, f(800, 17), RED);
  div(680);
  // hidden by design
  text(c, 'HIDDEN BY DESIGN', 700, y + 37, fd(600, 19.5), INK);
  kindIcon(c, 'plain', 718, y + 80, 1.35);
  text(c, 'IN PLAIN SIGHT', 746, y + 76, fd(600, 21.5), RED);
  wrap(c, 'look at what you take for granted', 746, y + 102, 172, 22, f(700, 16), INK);
  KINDS.slice(0, SETS[built.town.set].kinds).forEach((k, i) =>
    kindIcon(c, k.id, 716 + i * 36, y + 150, 1.0));
  div(938);
  // hint / lens buttons, equal width, centred text blocks
  rr(c, 956, y + 15, 154, 68, 13); c.fillStyle = '#fff'; c.fill();
  c.strokeStyle = OUT; c.lineWidth = 2.8; c.stroke();
  text(c, 'HINT', 974, y + 49, fd(600, 24), INK);
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.arc(1048 + i * 21, y + 41, 8.5, 0, Math.PI * 2);
    c.fillStyle = i < hintsLeft ? '#f2b01e' : '#e5d3ae'; c.fill();
    c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
  }
  text(c, 'narrows, never points', 1033, y + 74, f(800, 13.5), INK, 'center');
  rr(c, 956, y + 95, 154, 64, 13); c.fillStyle = '#fff'; c.fill();
  c.strokeStyle = OUT; c.stroke();
  text(c, 'LENS', 1033, y + 126, fd(600, 24), INK, 'center');
  text(c, 'both at once', 1033, y + 149, f(800, 15), INK, 'center');
  div(1128);
  // v6 (syahrul: SET column hugged the right edge — chips ended
  // flush on the panel border): the five bottom columns rebalanced
  // (456/210/258/190/138) so SET gets 138 px and its content runs
  // 1146..1246 — a 20 px right inset, matching LAST FIND's left.
  text(c, `SET ${built.town.set + 1} OF 6`, 1146, y + 37, fd(600, 18.5), INK);
  SETS.forEach((s, i) => {
    const cx = 1146 + (i % 3) * 35, cy = y + 50 + Math.floor(i / 3) * 38;
    rr(c, cx, cy, 30, 32, 7);
    c.fillStyle = i === built.town.set ? RED : '#e8d9b8'; c.fill();
    c.strokeStyle = 'rgba(90,58,34,0.55)'; c.lineWidth = 1.8; c.stroke();
    text(c, String(16 + i * 3), cx + 15, cy + 23, fd(600, 16.5), i === built.town.set ? '#fff' : INK, 'center');
  });
  // town name on one line, shrunk to fit its column if needed
  let nameSize = 16.5;
  c.font = f(900, nameSize);
  while (c.measureText(built.town.name).width > 100 && nameSize > 11) {
    nameSize -= 0.5; c.font = f(900, nameSize);
  }
  text(c, built.town.name, 1146, y + 154, f(900, nameSize), INK);

  text(c, 'Click what differs, in either picture. A wrong click costs 5 s.', 16, 786, f(800, 17.5), INK);
  // footer counts as hero numbers, measured right-aligned segments
  const segs = [['6', ' sets   '], ['18', ' towns   '],
    [String(TOTAL_DIFFS), ' differences, all proven findable']];
  const numFont = fd(600, 23), wordFont = f(800, 17.5);
  let footW = 0;
  segs.forEach(([n, w]) => {
    c.font = numFont; footW += c.measureText(n).width;
    c.font = wordFont; footW += c.measureText(w).width;
  });
  let fx = 1264 - footW;
  segs.forEach(([n, w]) => {
    text(c, n, fx, 787, numFont, RED);
    c.font = numFont; fx += c.measureText(n).width;
    text(c, w, fx, 786, wordFont, INK);
    c.font = wordFont; fx += c.measureText(w).width;
  });
}

function drawHintBanner(c) {
  // v8: dropped 8 px with the boards (574 -> 582) for the same
  // header air as the cover; height trims 214 -> 206 so the
  // banner bottom stays tight at y=788, never cut. Both lines
  // are y-relative and drop the full 8 px with the box top.
  const y = 582, h = 206;
  rr(c, 14, y, 1252, h, 16);
  const bg = c.createLinearGradient(0, y, 0, y + h);
  bg.addColorStop(0, '#fffaf0'); bg.addColorStop(1, '#fdf0d8');
  c.fillStyle = bg; c.fill();
  c.strokeStyle = OUT; c.lineWidth = 3.2; c.stroke();
  text(c, 'HINT NARROWS, NEVER POINTS', 640, y + 108, fd(600, 64), '#2f6fb2', 'center');
  const a = 'This one hides ', b = 'IN PLAIN SIGHT', d = '. A large thing, a small change: look at what you take for granted.';
  c.font = f(700, 21.5); const w1 = c.measureText(a).width, w3 = c.measureText(d).width;
  c.font = fd(600, 21.5); const w2 = c.measureText(b).width;
  const x0 = (W - (w1 + w2 + w3)) / 2 + 24;
  kindIcon(c, 'plain', x0 - 34, y + 160, 1.25);
  text(c, a, x0, y + 170, f(700, 21.5), INK);
  text(c, b, x0 + w1, y + 170, fd(600, 21.5), RED);
  text(c, d, x0 + w1 + w2, y + 170, f(700, 21.5), INK);
}

function drawPlay(c) {
  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#fbeed6'); bg.addColorStop(1, '#f4dcba');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  drawTopBar(c);
  const hinting = !!hintAt;
  drawPanel(c, PANEL.lx, 'MASTER', 'master', { rings: true, hint: hinting });
  drawPanel(c, PANEL.rx, 'TWIN', 'twin', { rings: true, hint: hinting, tag: true });
  if (flash) {
    c.save(); c.strokeStyle = RED; c.lineWidth = 6; c.lineCap = 'round';
    const { x, y } = flash;
    c.beginPath(); c.moveTo(x - 14, y - 14); c.lineTo(x + 14, y + 14);
    c.moveTo(x + 14, y - 14); c.lineTo(x - 14, y + 14); c.stroke(); c.restore();
  }
  if (hinting) drawHintBanner(c); else drawBottomCover(c);
  if (paused) {
    c.fillStyle = 'rgba(74,52,33,0.45)'; c.fillRect(0, 0, W, H);
    text(c, 'PAUSED — P to resume', 640, 410, fd(600, 46), '#fff', 'center');
  }
}

// ---------- campaign ----------
// v12 (syahrul: kesederhanaan referensi, shot 3 saja): one plain
// cream-and-brown palette for the whole screen — no per-set theme
// colours, washes, landmark badges or underlines. Thumbnails pull
// back so the whole toy board floats on graph paper with air
// around it; count cards are plain tan with a giant number, the
// red kind banner(s) and small unlabelled icons, then deliberate
// empty space. No blurb, no labelled chips, no card footer, and
// the stars/towns totals sit plain at top right, no pill. Shots
// 1, 2 and 4 are untouched: drawThumb's plain path is campaign-
// only, the payoff polaroids keep their exact v11 rendering.
function drawThumb(c, x, y, w, h, townIdx, side = 'master', plain = false) {
  const keep = built;
  built = buildTown(TOWNS[townIdx]);
  c.save();
  rr(c, x, y, w, h, 10); c.clip();
  if (plain) {
    // Campaign: the board floats small on graph paper, like the
    // reference — the whole diorama with margin on every side,
    // never cropped to fill the frame.
    c.fillStyle = '#fdf6e3'; c.fillRect(x, y, w, h);
    c.strokeStyle = 'rgba(110,160,190,0.20)'; c.lineWidth = 1;
    for (let gx = x + 9; gx < x + w; gx += 11) {
      c.beginPath(); c.moveTo(gx, y); c.lineTo(gx, y + h); c.stroke();
    }
    for (let gy = y + 9; gy < y + h; gy += 11) {
      c.beginPath(); c.moveTo(x, gy); c.lineTo(x + w, gy); c.stroke();
    }
    const sc = Math.min(w / PANEL.w, h / PANEL.h) * 0.96;
    c.translate(x + (w - PANEL.w * sc) / 2, y + (h - PANEL.h * sc) / 2);
    c.scale(sc, sc);
    drawScene(c, side, {});
  } else {
    c.translate(x, y);
    c.scale(w / PANEL.w, h / PANEL.h);
    drawScene(c, side, {});
  }
  c.restore();
  built = keep;
  rr(c, x, y, w, h, 10);
  c.strokeStyle = OUT;
  c.lineWidth = plain ? 2.2 : 2.8; c.stroke();
}
function starRow(c, x, y, n) {
  for (let i = 0; i < 3; i++) star(c, x + i * 22, y, 9, i < n ? '#f2b01e' : '#e0d2b2');
}

function drawCampaign(c) {
  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#fdf6e3'); bg.addColorStop(1, '#f9e8c8');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  text(c, 'TWINHARBOUR', 22, 62, fd(600, 54), RED);
  text(c, '6 SETS, EACH HIDES HARDER', 22, 114, fd(600, 43), INK);
  // Subtitle with the reference's red accents, measured segment
  // by segment so the colour change can never drift or overlap.
  const sub = (parts, y) => {
    let sx = 22;
    parts.forEach(([t, col]) => {
      text(c, t, sx, y, f(700, 17.5), col);
      c.font = f(700, 17.5); sx += c.measureText(t).width;
    });
  };
  sub([['Two toy towns, built to be the same. In the twin ', INK],
       ['16 to 33 things', RED]], 142);
  sub([['are not. Every set hides them in ', INK],
       ['one more way', RED], ['.', INK]], 166);
  const earned = Object.values(stars).reduce((a, b) => a + b, 0);
  const preset = frozen;
  // Totals plain at top right — star, dot and words on the cream,
  // no pill, clear of the Glass Gardens label below.
  star(c, 1006, 42, 19, '#f2b01e');
  text(c, `${preset ? 37 : earned} of ${TOTAL_STARS} stars`, 1036, 53, fd(600, 28), INK);
  c.beginPath(); c.arc(1006, 80, 13.5, 0, Math.PI * 2); c.fillStyle = RED; c.fill();
  c.lineWidth = 3.6; c.strokeStyle = '#f2b01e'; c.stroke();
  c.lineWidth = 1.8; c.strokeStyle = OUT; c.stroke();
  text(c, `${preset ? 15 : Object.keys(stars).length} of 18 towns`, 1036, 90, fd(600, 28), INK);

  // Shrink-to-fit helper: a name may never run under its stars.
  const fitText = (s, x, y, maxW, size, color, weight = 900) => {
    let sz = size;
    c.font = f(weight, sz);
    while (c.measureText(s).width > maxW && sz > 10) { sz -= 0.5; c.font = f(weight, sz); }
    text(c, s, x, y, f(weight, sz), color);
  };

  SETS.forEach((set, si) => {
    // Gentler staircase than v9 (11 px a step, not 15): the last
    // set still climbs highest, but its label now sits a full
    // band below the totals pill. Cards share one bottom, 762.
    const x = 27 + si * 206, w = 196, up = si * 11, up2 = si * 6;
    c.beginPath(); c.arc(x + 15, 216 - up, 15.5, 0, Math.PI * 2);
    c.fillStyle = RED; c.fill();
    c.strokeStyle = OUT; c.lineWidth = 2.4; c.stroke();
    text(c, String(si + 1), x + 15, 224.5 - up, fd(600, 19), '#fff', 'center');
    fitText(set.name, x + 39, 225 - up, w - 42, 20.5, INK);
    const t0 = si * 3;
    drawThumb(c, x, 241 - up, w, 136, t0, 'master', true);
    fitText(TOWNS[t0].name, x + 5, 401 - up, 122, 15.5, INK, 800);
    starRow(c, x + 140, 395 - up, preset ? (si < 5 ? 3 : 0) : (stars[t0] || 0));
    [1, 2].forEach(k => {
      const sx = x + (k - 1) * 100;
      drawThumb(c, sx, 411 - up2, 94, 62, t0 + k, 'master', true);
      fitText(TOWNS[t0 + k].name, sx + 3, 491 - up2, 90, 12.5, INK, 700);
      starRow(c, sx + 24, 508 - up2, preset ? (si < 4 ? 2 : si === 4 ? 1 : 0) : (stars[t0 + k] || 0));
    });
    // Count card — plain light-brown, taller each step, bottom
    // fixed at 762. Giant number, then the hiding ways the
    // reference way: set 1 stacks its three kinds as red
    // banners; later sets banner only the one new way and line
    // the earlier kinds up as small unlabelled icons beneath.
    // Below that, deliberate empty tan — nothing else.
    const cy = 528 - si * 4, ch = 234 + si * 4;
    rr(c, x, cy, w, ch, 14);
    const cg = c.createLinearGradient(0, cy, 0, cy + ch);
    cg.addColorStop(0, '#f6e0b4'); cg.addColorStop(1, '#eccf97');
    c.fillStyle = cg; c.fill();
    c.strokeStyle = OUT; c.lineWidth = 2.4; c.stroke();
    text(c, String(16 + si * 3), x + 18, cy + 80, fd(600, 76), RED);
    text(c, 'to', x + 112, cy + 48, f(900, 21), INK);
    text(c, 'find', x + 112, cy + 80, f(900, 21), INK);
    const banner = (kind, by) => {
      rr(c, x + 10, by, w - 20, 36, 9);
      const rg2 = c.createLinearGradient(0, by, 0, by + 36);
      rg2.addColorStop(0, '#e85a44'); rg2.addColorStop(1, '#c93a28');
      c.fillStyle = rg2; c.fill();
      c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
      kindIcon(c, kind.id, x + 30, by + 18, 0.92, '#fff', '#fff');
      fitText(kind.name, x + 50, by + 24.5, w - 62, 16.5, '#fff');
    };
    if (si === 0) {
      KINDS.slice(0, set.kinds).forEach((k, i) => banner(k, cy + 94 + i * 44));
    } else {
      banner(KINDS[set.kinds - 1], cy + 94);
      KINDS.slice(0, set.kinds - 1).forEach((k, i) => {
        const ix = x + 30 + (i % 4) * 45;
        const iy = cy + 158 + Math.floor(i / 4) * 42;
        kindIcon(c, k.id, ix, iy, 1.08);
      });
    }
  });
  text(c, '441 differences in all · click what differs in either picture · a wrong click costs 5 s · H hint · L lens · P pause · M towns',
    640, 788, f(800, 15.5), INK, 'center');
}

// ---------- payoff ----------
function drawPayoff(c) {
  c.fillStyle = '#f7e8d2'; c.fillRect(0, 0, W, H);
  drawTopBar(c, ['×3', 'PAST FIFTEEN:', 'FINDS COUNT TRIPLE']);
  // v3: panel drops under the roomier header and runs to y=788
  // (was 758, a 42 px empty band); every row inside shifts down.
  rr(c, 14, 76, 1252, 712, 20);
  const pg = c.createLinearGradient(0, 76, 0, 788);
  pg.addColorStop(0, '#fffaf0'); pg.addColorStop(1, '#fdf0d8');
  c.fillStyle = pg; c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 5; c.stroke();
  c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();

  // polaroid thumbs
  [[36, 'MASTER', 'master'], [1062, 'TWIN', 'twin']].forEach(([x, label, side]) => {
    rr(c, x, 96, 182, 162, 8); c.fillStyle = '#fff'; c.fill();
    c.strokeStyle = OUT; c.lineWidth = 2.4; c.stroke();
    drawThumb(c, x + 8, 104, 166, 122, built.town.id, side);
    text(c, label, x + 91, 250, fd(600, 15.5), INK, 'center');
  });

  text(c, 'TWIN MATCHES', 640, 166, fd(600, 68), RED, 'center');
  const labels = ['the twin matches', 'ten in a row', 'a minute left'];
  labels.forEach((lb, i) => {
    star(c, 440 + i * 200, 232, 41, '#f2b01e');
    text(c, lb, 440 + i * 200, 297, f(800, 19), INK, 'center');
  });

  // crop grid — every difference, proven
  const diffs = built.diffs, cols = Math.ceil(diffs.length / 2);
  const cw = Math.min(92, 1212 / cols);
  diffs.forEach((d, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const cx = 640 - (cols * cw) / 2 + cw / 2 + col * cw;
    const cy = 360 + row * 116;
    drawCrop(c, cx, cy, cw - 12, d);
    text(c, d.mut, cx, cy + cw / 2 + 9, f(900, 13.5), INK, 'center');
  });

  // how they hid — band with breathing room on every side
  const hy = 592;
  rr(c, 40, hy, 1200, 82, 14);
  const hg = c.createLinearGradient(0, hy, 0, hy + 82);
  hg.addColorStop(0, '#f9ecd0'); hg.addColorStop(1, '#f3dfba');
  c.fillStyle = hg; c.fill();
  c.strokeStyle = 'rgba(90,58,34,0.4)'; c.lineWidth = 2.2; c.stroke();
  text(c, 'HOW', 64, hy + 30, fd(600, 19), RED);
  text(c, 'THEY', 64, hy + 52, fd(600, 19), RED);
  text(c, 'HID', 64, hy + 74, fd(600, 19), RED);
  const counts = {};
  diffs.forEach(d => counts[d.kind] = (counts[d.kind] || 0) + 1);
  KINDS.forEach((k, i) => {
    const x = 196 + i * 126;
    kindIcon(c, k.id, x, hy + 38, 1.3);
    text(c, String(counts[k.id] || 0), x + 27, hy + 51, fd(600, 31), INK);
    if (k.id === 'shadow') text(c, 'fooled longest', x + 27, hy + 72, f(800, 13.5), RED);
  });

  text(c, `${fmt(points)} points`, 60, 726, fd(600, 39), INK);
  rr(c, 336, 693, 106, 35, 17.5); c.fillStyle = RED; c.fill();
  c.strokeStyle = OUT; c.lineWidth = 2.2; c.stroke();
  text(c, 'new best', 389, 717.5, f(900, 18), '#fff', 'center');
  text(c, `${clock(timeLeft)} left · ${misses} misses · ${3 - hintsLeft} hints`, 460, 724, f(800, 21), INK);
  const next = TOWNS[(built.town.id + 1) % 18];
  [[60, `Next town: ${next.name}`, '#f7dc8a', 244], [322, 'Again', '#fff', 112], [452, 'All towns', '#fff', 132]]
    .forEach(([x, lb, bg, w]) => {
      rr(c, x, 740, w, 37, 11); c.fillStyle = bg; c.fill();
      c.strokeStyle = OUT; c.lineWidth = 2.6; c.stroke();
      text(c, lb, x + w / 2, 765.5, f(900, 18), INK, 'center');
    });
  // stamp — fully inside the frame, clear of every edge
  c.save(); c.translate(1070, 722); c.rotate(-0.07);
  rr(c, -156, -44, 312, 88, 12);
  const stg = c.createLinearGradient(0, -44, 0, 44);
  stg.addColorStop(0, '#259e6b'); stg.addColorStop(1, '#177a4e');
  c.fillStyle = stg; c.fill();
  c.strokeStyle = OUT; c.lineWidth = 3; c.stroke();
  rr(c, -147, -36, 294, 72, 9);
  c.strokeStyle = '#ffffff'; c.lineWidth = 2.6; c.setLineDash([8, 6]); c.stroke(); c.setLineDash([]);
  text(c, `ALL ${diffs.length} PROVEN`, 0, -4, fd(600, 34), '#fff', 'center');
  text(c, 'FINDABLE', 0, 31, fd(600, 34), '#fff', 'center');
  c.restore();
}

// ---------- interaction ----------
function panelLocal(mx, my) {
  for (const px of [PANEL.lx, PANEL.rx]) {
    if (mx >= px && mx <= px + PANEL.w && my >= PANEL.y && my <= PANEL.y + PANEL.h) {
      return [(mx - px - 8) * PANEL.w / (PANEL.w - 16),
              (my - PANEL.y - 8) * PANEL.h / (PANEL.h - 16)];
    }
  }
  return null;
}
function useHint() {
  if (hintsLeft <= 0 || mode !== 'play') return;
  const rest = built.diffs.map((d, i) => i).filter(i => !found.has(i));
  if (!rest.length) return;
  const d = built.diffs[rest[0]], o = built.objects[d.obj];
  const [x, y] = proj(o.u, o.v);
  hintAt = [306, 312];
  hintsLeft--;
}
canvas.addEventListener('pointerdown', e => {
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) / rect.width * W;
  const my = (e.clientY - rect.top) / rect.height * H;
  if (mode === 'campaign') {
    SETS.forEach((set, si) => {
      const x = 27 + si * 206, up = si * 11, up2 = si * 6;
      if (mx >= x && mx <= x + 196 && my >= 241 - up && my <= 377 - up) startTown(si * 3);
      [1, 2].forEach(k => {
        const sx = x + (k - 1) * 100;
        if (mx >= sx && mx <= sx + 94 && my >= 411 - up2 && my <= 473 - up2) startTown(si * 3 + k);
      });
    });
    return;
  }
  if (mode === 'payoff') {
    if (my >= 740 && my <= 777) {
      if (mx >= 60 && mx <= 300) startTown((built.town.id + 1) % 18);
      else if (mx >= 318 && mx <= 428) startTown(built.town.id);
      else if (mx >= 446 && mx <= 576) mode = 'campaign';
    }
    return;
  }
  if (paused) return;
  if (mx >= 956 && mx <= 1110 && my >= 597 && my <= 665) { useHint(); return; }
  const local = panelLocal(mx, my);
  if (!local) return;
  const [lx, ly] = local;
  let best = -1, bestD = 1e9;
  built.diffs.forEach((d, i) => {
    if (found.has(i)) return;
    const o = built.objects[d.obj];
    const [x, y] = proj(o.u, o.v);
    const s = objScale(o);
    const dist = Math.hypot(lx - x, ly - (y - HEIGHT[o.type] * s * 0.42));
    if (dist < RADIUS[o.type] * s + 18 && dist < bestD) { bestD = dist; best = i; }
  });
  if (best >= 0) {
    found.add(best);
    streak++; bestStreak = Math.max(bestStreak, streak);
    lastPoints = (found.size > 10 ? 200 : 100) + (streak >= 8 ? 200 : 0);
    points += lastPoints;
    lastFind = best; hintAt = null;
    if (found.size === built.town.diffs) {
      const s = 1 + (bestStreak >= 10 ? 1 : 0) + (timeLeft >= 60 ? 1 : 0);
      stars[built.town.id] = Math.max(stars[built.town.id] || 0, s);
      localStorage.setItem('twinharbour-stars', JSON.stringify(stars));
      mode = 'payoff';
    }
  } else {
    misses++; streak = 0; timeLeft = Math.max(0, timeLeft - 5);
    flash = { x: mx, y: my };
    setTimeout(() => flash = null, 450);
  }
});
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'p') paused = !paused;
  else if (k === 'm') mode = mode === 'campaign' ? 'play' : 'campaign';
  else if (k === 'r' && built) startTown(built.town.id);
  else if (k === 'l') useHint();
});

// ---------- presets for screenshots / first load ----------
// Pick found differences whose rings sit far apart, so the preset
// screens read as a calm board with a few thin rings — never a
// pile of overlapping halos (the v4 crowd syahrul flagged).
function spacedFound(b, count, mustInclude, minDist) {
  const centre = di => {
    const o = b.objects[b.diffs[di].obj];
    const [x, y] = proj(o.u, o.v);
    return [x, y - HEIGHT[o.type] * objScale(o) * 0.42];
  };
  const chosen = mustInclude != null ? [mustInclude] : [];
  const pool = b.diffs.map((_, i) => i).filter(i => i !== mustInclude);
  // dramatic tells first: big subjects before bollards
  pool.sort((a, b2) => RADIUS[b.objects[b.diffs[b2].obj].type] - RADIUS[b.objects[b.diffs[a].obj].type]);
  for (const di of pool) {
    if (chosen.length >= count) break;
    const [x, y] = centre(di);
    if (chosen.every(ci => { const [cx, cy] = centre(ci); return Math.hypot(x - cx, y - cy) >= minDist; }))
      chosen.push(di);
  }
  while (chosen.length < count) { // top up by maximin distance
    let best = -1, bestD = -1;
    for (const di of pool) {
      if (chosen.includes(di)) continue;
      const [x, y] = centre(di);
      const d = Math.min(...chosen.map(ci => {
        const [cx, cy] = centre(ci); return Math.hypot(x - cx, y - cy);
      }));
      if (d > bestD) { bestD = d; best = di; }
    }
    if (best < 0) break;
    chosen.push(best);
  }
  return chosen;
}

function preset(name) {
  if (name === 'campaign') {
    startTown(3, { frozen: true });
    mode = 'campaign';
  } else if (name === 'hint') {
    const b = buildTown(TOWNS[9]); // Skating Pond, 25 to find
    const foundIdx = spacedFound(b, 9, null, 96);
    startTown(9, { found: foundIdx, points: 1800, streak: 6, time: 203, frozen: true, hints: 2 });
    hintAt = [306, 312]; // dashed circle around the empty pond
  } else if (name === 'payoff') {
    const b = buildTown(TOWNS[12]); // Carousel Square, 28 to find
    startTown(12, {
      found: b.diffs.map((_, i) => i), points: 7310, streak: 12,
      time: 172, frozen: true, mode: 'payoff',
    });
  } else if (name === 'cover') {
    const b = buildTown(TOWNS[3]); // Harbour Quay, 19 to find
    const signDi = b.diffs.findIndex(d => d.mut === 'SWAP');
    startTown(3, {
      found: spacedFound(b, 9, signDi, 98), points: 1500, streak: 8, time: 17,
      frozen: true, lastFind: signDi, lastPoints: 275,
    });
  } else {
    startTown(3); // Harbour Quay, fresh
  }
}
preset(location.hash.replace('#', ''));

// Static screens (campaign/payoff) draw once and cache: redrawing
// 18 town thumbnails every frame is pure waste. Any input marks
// the frame dirty again.
let needsDraw = true;

// Font gate (v9, fixing the v8 thin-fallback regression): every
// glyph is canvas-drawn, so document.fonts.ready alone is a race —
// it can settle before the canvas-triggered @font-face loads even
// start, and a headless screenshot then captures the fallback sans
// with no redraw in between. Instead, explicitly load every weight
// this file actually uses (Fredoka 600; Nunito 700/800/900) and
// hold the first draw until they are in. window.__fontsReady is
// the deterministic signal screenshot tooling waits on; it only
// turns true when document.fonts.check() confirms each face.
// A 4 s ceiling keeps a genuinely broken font file from blanking
// the game forever — drawing then proceeds on fallback, but
// __fontsReady stays false so tooling fails loudly, not silently.
const FONT_SPECS = [
  '600 40px Fredoka',
  '700 40px Nunito',
  '800 40px Nunito',
  '900 40px Nunito',
];
let fontsSettled = false;
window.__fontsReady = false;
window.__fontsSettled = false;
const fontsGate = (async () => {
  if (!document.fonts || !document.fonts.load) return false;
  const loads = Promise.all(
    FONT_SPECS.map(spec => document.fonts.load(spec, 'TWINHARBOUR 0123456789'))
  );
  const ceiling = new Promise(resolve => setTimeout(() => resolve(null), 4000));
  const loaded = await Promise.race([loads, ceiling]);
  if (!loaded) return false;
  return FONT_SPECS.every(spec => document.fonts.check(spec, 'TWINHARBOUR'));
})().catch(() => false);
fontsGate.then(ok => {
  window.__fontsReady = !!ok;
  window.__fontsSettled = true;
  fontsSettled = true;
  needsDraw = true;
});
canvas.addEventListener('pointerdown', () => { needsDraw = true; });
window.addEventListener('keydown', () => { needsDraw = true; });

let last = performance.now();
function frame(now) {
  const dt = (now - last) / 1000; last = now;
  if (fontsSettled && mode === 'play' && !paused && !frozen) {
    timeLeft = Math.max(0, timeLeft - dt);
  }
  const live = mode === 'play' && !frozen && !paused;
  // No draw at all until the font gate settles: the first painted
  // frame must already carry Fredoka/Nunito, never the fallback.
  if (fontsSettled && (live || needsDraw)) {
    if (mode === 'campaign') drawCampaign(ctx);
    else if (mode === 'payoff') drawPayoff(ctx);
    else drawPlay(ctx);
    needsDraw = false;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
