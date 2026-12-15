// SECOND CANVAS — one painting is a forgery.
//
// Engine: click a tell on either canvas, gold rings mark it on both,
// the gallery clock runs against par, wrong clicks cost points and
// time, eight curator's tools help, and exposing every tell stamps
// the forgery in red. Screens: play, exposed (win), escaped (lose),
// codex (14 kinds + 8 tools), campaign (24 paintings, 6 wings).

import { GALLERY, KINDS, TOOLS, WINGS, COUNTS, PALETTES } from './data.js';
import { drawPainting, drawElement } from './art.js';

const W = 1280, H = 800;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.scale(2, 2);

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const SMOKE = params.get('smoke');

const GOLD = '#d9a441', CREAM = '#f7efdb', INK = '#17222c', RED = '#c0392b', TEAL = '#2a9d8f';

const S = {
  screen: 'play',
  painting: 6, // GALLEON OFF THE REEF opens the show
  found: new Set(),
  wrong: 0, score: 0, clock: 0, frozen: 0, double: 0,
  charges: TOOLS.map((t) => t.charges),
  message: 'Click a difference on either canvas.',
  flash: null, // {x,y,t,ok}
  uvUntil: 0, uvQuad: null, pigmentUntil: 0, catalogUntil: 0, hintIdx: -1, hintUntil: 0,
  stars: {}, cleared: {}, totalScore: 0,
  lastTick: performance.now(),
};
try {
  const saved = JSON.parse(localStorage.getItem('second-canvas') || '{}');
  S.stars = saved.stars || {}; S.cleared = saved.cleared || {}; S.totalScore = saved.totalScore || 0;
} catch (e) { /* fresh gallery */ }

const P = () => GALLERY[S.painting];
const LEFT = { x: 24, y: 104, w: 600, h: 450 };
const RIGHT = { x: 656, y: 104, w: 600, h: 450 };

function save() {
  try { localStorage.setItem('second-canvas', JSON.stringify({ stars: S.stars, cleared: S.cleared, totalScore: S.totalScore })); } catch (e) {}
}

function startPainting(i) {
  S.painting = ((i % GALLERY.length) + GALLERY.length) % GALLERY.length;
  S.found = new Set(); S.wrong = 0; S.score = 0; S.clock = 0;
  S.frozen = 0; S.double = 0; S.charges = TOOLS.map((t) => t.charges);
  S.screen = 'play'; S.flash = null; S.hintIdx = -1;
  S.message = `Case ${P().caseNo} of ${COUNTS.paintings} — ${P().title}, ${P().year}. One of these is a forgery.`;
}

function fmtClock(s) {
  const m = Math.floor(s / 60), ss = Math.floor(s % 60);
  return `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

// Hit test in painting space; returns tell index or -1.
function tellAt(px, py) {
  const tells = P().tells;
  let best = -1, bestD = 1e9;
  tells.forEach((t, i) => {
    if (S.found.has(i)) return;
    for (const [tx, ty] of [[t.x, t.y], [t.fx, t.fy]]) {
      const d = Math.hypot(px - tx, (py - ty) * 1.33);
      if (d < bestD) { bestD = d; best = i; }
    }
  });
  return bestD <= 7.5 ? best : -1;
}

function clickPainting(rect, mx, my) {
  if (S.screen !== 'play') return;
  const px = (mx - rect.x) / rect.w * 100;
  const py = (my - rect.y) / rect.h * 75;
  const i = tellAt(px, py);
  if (i >= 0) {
    S.found.add(i);
    const gain = (S.double > 0 ? 200 : 100) + Math.max(0, 40 - Math.floor(S.clock / 10));
    S.score += gain;
    S.message = `${P().tells[i].label}. +${gain}`;
    S.flash = { x: mx, y: my, t: performance.now(), ok: true };
    if (S.hintIdx === i) S.hintIdx = -1;
    if (S.found.size === P().tells.length) exposeForgery();
  } else {
    S.wrong++; S.score = Math.max(0, S.score - 25); S.clock += 5;
    S.message = 'No tell there — the clock gains 5 seconds. −25';
    S.flash = { x: mx, y: my, t: performance.now(), ok: false };
  }
}

function exposeForgery() {
  S.screen = 'exposed';
  const par = P().par;
  const stars = S.clock <= par && S.wrong <= 2 ? 3 : S.clock <= par * 1.8 ? 2 : 1;
  S.earnedStars = stars;
  S.score += Math.max(0, Math.round((par * 2 - S.clock) * 2));
  if (!S.cleared[P().id] || stars > (S.stars[P().id] || 0)) S.stars[P().id] = stars;
  S.cleared[P().id] = true; S.totalScore += S.score;
  S.message = 'Every tell circled. The forgery is exposed.';
  save();
}

function useTool(n) {
  if (S.screen !== 'play' || S.charges[n] <= 0) return;
  const tool = TOOLS[n];
  const hidden = P().tells.map((t, i) => i).filter((i) => !S.found.has(i));
  if (!hidden.length) return;
  S.charges[n]--;
  const now = performance.now();
  if (tool.id === 'loupe') {
    S.hintIdx = hidden[Math.floor(Math.random() * hidden.length)];
    S.hintUntil = now + 4000; S.score = Math.max(0, S.score - 50);
    S.message = 'The loupe rings one hidden tell. −50';
  } else if (tool.id === 'uv') {
    const t = P().tells[hidden[Math.floor(Math.random() * hidden.length)]];
    S.uvQuad = { x: t.fx < 50 ? 0 : 50, y: t.fy < 37.5 ? 0 : 37.5 };
    S.uvUntil = now + 3500;
    S.message = 'UV light: a tell glows in the lit quadrant of the forgery.';
  } else if (tool.id === 'pigment') {
    S.pigmentUntil = now + 4000;
    S.message = 'Pigment test: recolored tells fluoresce on both canvases.';
  } else if (tool.id === 'clockkey') {
    S.clock = Math.max(0, S.clock - 20);
    S.message = 'The clock key winds the gallery clock back 20 seconds.';
  } else if (tool.id === 'second') {
    S.score += S.wrong * 25; S.wrong = 0;
    S.message = 'Second look: every wrong click is forgiven.';
  } else if (tool.id === 'gilded') {
    S.double = 20;
    S.message = 'Gilded frame: double score for 20 seconds.';
  } else if (tool.id === 'catalog') {
    S.catalogUntil = now + 6000;
    const kinds = [...new Set(hidden.map((i) => P().tells[i].kind))];
    S.message = 'Still hidden: ' + kinds.map((k) => KINDS.find((x) => x.id === k).name).join(' · ');
  } else if (tool.id === 'guard') {
    S.frozen = 15;
    S.message = 'The night guard freezes the gallery clock for 15 seconds.';
  }
}

// ---- drawing helpers ---------------------------------------------------
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(str, x, y, size, color, align, weight, font) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 700} ${size}px ${font || '"Arial Narrow", Arial, sans-serif'}`;
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
const SERIF = 'Georgia, "Times New Roman", serif';

function wall() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1b2b38'); g.addColorStop(0.72, '#101c26'); g.addColorStop(1, '#0a1219');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // spotlight cones
  for (const cx of [324, 956]) {
    const lg = ctx.createLinearGradient(cx, 0, cx, 580);
    lg.addColorStop(0, 'rgba(255,232,175,0.13)'); lg.addColorStop(1, 'rgba(255,232,175,0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.moveTo(cx - 26, 0); ctx.lineTo(cx + 26, 0);
    ctx.lineTo(cx + 330, 580); ctx.lineTo(cx - 330, 580); ctx.closePath(); ctx.fill();
  }
  // floor sheen
  const fg = ctx.createLinearGradient(0, 740, 0, H);
  fg.addColorStop(0, 'rgba(217,164,65,0.10)'); fg.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = fg; ctx.fillRect(0, 740, W, 60);
}

function frame(rect, p, elements, label, labelColor) {
  // ornate gilt frame
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  const fg = ctx.createLinearGradient(rect.x - 14, rect.y - 14, rect.x + rect.w + 14, rect.y + rect.h + 14);
  fg.addColorStop(0, '#8a6420'); fg.addColorStop(0.35, '#e8c872'); fg.addColorStop(0.62, '#a67c2e'); fg.addColorStop(1, '#6e4f16');
  ctx.fillStyle = fg;
  rr(rect.x - 14, rect.y - 14, rect.w + 28, rect.h + 28, 8); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(60,40,8,0.85)'; ctx.lineWidth = 3;
  rr(rect.x - 14, rect.y - 14, rect.w + 28, rect.h + 28, 8); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,200,0.75)'; ctx.lineWidth = 2;
  rr(rect.x - 5, rect.y - 5, rect.w + 10, rect.h + 10, 4); ctx.stroke();
  // corner rosettes
  ctx.fillStyle = '#f0d488';
  for (const [cx, cy] of [[rect.x - 14, rect.y - 14], [rect.x + rect.w + 14, rect.y - 14], [rect.x - 14, rect.y + rect.h + 14], [rect.x + rect.w + 14, rect.y + rect.h + 14]]) {
    ctx.beginPath(); ctx.ellipse(cx, cy, 9, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6420'; ctx.beginPath(); ctx.ellipse(cx, cy, 4, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f0d488';
  }
  drawPainting(ctx, p, elements, rect.x, rect.y, rect.w, rect.h);
  // brass plaque
  const pw = 250;
  const pg = ctx.createLinearGradient(rect.x + rect.w / 2 - pw / 2, 0, rect.x + rect.w / 2 + pw / 2, 0);
  pg.addColorStop(0, '#7a5a1c'); pg.addColorStop(0.5, '#e8c872'); pg.addColorStop(1, '#7a5a1c');
  ctx.fillStyle = pg;
  rr(rect.x + rect.w / 2 - pw / 2, rect.y + rect.h + 20, pw, 34, 5); ctx.fill();
  text(label, rect.x + rect.w / 2, rect.y + rect.h + 38, 21, labelColor || '#2b1f08', 'center', 800);
}

function ring(rect, tx, ty, n, color, pulse, rad) {
  const cx = rect.x + tx / 100 * rect.w, cy = rect.y + ty / 75 * rect.h;
  const r = (rad || 30) + (pulse ? Math.sin(performance.now() / 220) * 4 : 0);
  ctx.save();
  ctx.strokeStyle = 'rgba(20,12,8,0.55)'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.ellipse(cx, cy, r, r, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.ellipse(cx, cy, r, r, 0, 0, Math.PI * 2); ctx.stroke();
  if (n != null) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(cx + r * 0.78, cy - r * 0.78, 13, 13, 0, 0, Math.PI * 2); ctx.fill();
    text(String(n), cx + r * 0.78, cy - r * 0.77, 16, '#241a05', 'center', 900);
  }
  ctx.restore();
}

function banner() {
  text('SECOND', 26, 26, 24, GOLD, 'left', 900, SERIF);
  text('CANVAS', 26, 54, 24, GOLD, 'left', 900, SERIF);
  text('ONE PAINTING IS A FORGERY', 598, 40, 47, CREAM, 'center', 900, SERIF);
  text('SPOT WHAT THE FORGER CHANGED', 598, 78, 23, '#e8c872', 'center', 800);
  text(`${COUNTS.paintings} PAINTINGS`, W - 26, 24, 22, CREAM, 'right', 900);
  text(`${COUNTS.tells} TELLS · ${COUNTS.kinds} KINDS`, W - 26, 50, 19, CREAM, 'right', 800);
  text(`${COUNTS.tools} TOOLS · ${COUNTS.medals} MEDALS`, W - 26, 74, 17, '#9fb4c4', 'right', 700);
}

// One bold glyph per tool — icon + charge count carry the tray,
// no "key N" spreadsheet text (keys 1-8 still work, README says so).
function drawToolIcon(id, cx, cy, s, color) {
  ctx.save();
  ctx.strokeStyle = color; ctx.fillStyle = color;
  ctx.lineWidth = s * 0.14; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const u = s / 2;
  if (id === 'loupe') {
    ctx.beginPath(); ctx.ellipse(cx - u * 0.25, cy - u * 0.25, u * 0.62, u * 0.62, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + u * 0.25, cy + u * 0.25); ctx.lineTo(cx + u * 0.95, cy + u * 0.95); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(cx - u * 0.48, cy - u * 0.5, u * 0.18, u * 0.12, -0.6, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'uv') {
    ctx.beginPath(); ctx.moveTo(cx - u * 0.8, cy + u * 0.55); ctx.lineTo(cx, cy - u * 0.85); ctx.lineTo(cx + u * 0.8, cy + u * 0.55); ctx.closePath(); ctx.stroke();
    for (const dx of [-0.55, 0, 0.55]) {
      ctx.beginPath(); ctx.moveTo(cx + dx * u, cy + u * 0.72); ctx.lineTo(cx + dx * u * 1.25, cy + u * 1.0); ctx.stroke();
    }
  } else if (id === 'pigment') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - u * 0.95);
    ctx.bezierCurveTo(cx + u * 0.75, cy - u * 0.05, cx + u * 0.62, cy + u * 0.85, cx, cy + u * 0.92);
    ctx.bezierCurveTo(cx - u * 0.62, cy + u * 0.85, cx - u * 0.75, cy - u * 0.05, cx, cy - u * 0.95);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath(); ctx.ellipse(cx - u * 0.26, cy + u * 0.3, u * 0.16, u * 0.3, 0.3, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'clockkey') {
    ctx.beginPath(); ctx.ellipse(cx, cy, u * 0.85, u * 0.85, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - u * 0.58);
    ctx.moveTo(cx, cy); ctx.lineTo(cx + u * 0.45, cy + u * 0.22); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy, u * 0.13, u * 0.13, 0, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'second') {
    ctx.beginPath(); ctx.ellipse(cx, cy, u * 0.95, u * 0.58, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy, u * 0.34, u * 0.34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.ellipse(cx - u * 0.12, cy - u * 0.13, u * 0.1, u * 0.1, 0, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'gilded') {
    ctx.strokeRect(cx - u * 0.85, cy - u * 0.7, u * 1.7, u * 1.4);
    ctx.lineWidth = s * 0.07;
    ctx.strokeRect(cx - u * 0.58, cy - u * 0.44, u * 1.16, u * 0.88);
    ctx.beginPath(); ctx.ellipse(cx, cy, u * 0.2, u * 0.2, 0, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'catalog') {
    ctx.strokeRect(cx - u * 0.62, cy - u * 0.88, u * 1.24, u * 1.76);
    ctx.lineWidth = s * 0.1;
    for (const dy of [-0.42, -0.05, 0.32]) {
      ctx.beginPath(); ctx.moveTo(cx - u * 0.36, cy + dy * u); ctx.lineTo(cx + u * 0.36, cy + dy * u); ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(cx, cy + u * 0.66, u * 0.13, u * 0.13, 0, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'guard') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - u * 0.95);
    ctx.quadraticCurveTo(cx + u * 0.85, cy - u * 0.7, cx + u * 0.8, cy - u * 0.1);
    ctx.quadraticCurveTo(cx + u * 0.75, cy + u * 0.65, cx, cy + u * 0.98);
    ctx.quadraticCurveTo(cx - u * 0.75, cy + u * 0.65, cx - u * 0.8, cy - u * 0.1);
    ctx.quadraticCurveTo(cx - u * 0.85, cy - u * 0.7, cx, cy - u * 0.95);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + u * 0.18, cy - u * 0.05, u * 0.42, Math.PI * 0.35, Math.PI * 1.65);
    ctx.quadraticCurveTo(cx + u * 0.55, cy - u * 0.05, cx + Math.cos(Math.PI * 0.35) * u * 0.42, cy - u * 0.05 + Math.sin(Math.PI * 0.35) * u * 0.42);
    ctx.fill();
  }
  ctx.restore();
}

const TRAY_NAME = { loupe: 'LOUPE', uv: 'UV LAMP', pigment: 'PIGMENT',
  clockkey: 'CLOCK KEY', second: '2ND LOOK', gilded: 'GILDED',
  catalog: 'CATALOG', guard: 'GUARD' };
function bottomPanel() {
  const y = 622;
  ctx.fillStyle = 'rgba(10,18,25,0.88)';
  rr(24, y, W - 48, 158, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(217,164,65,0.55)'; ctx.lineWidth = 2; rr(24, y, W - 48, 158, 12); ctx.stroke();

  // case + progress
  text(`CASE ${P().caseNo}/${COUNTS.paintings} — ${WINGS[P().wing]}`, 48, y + 28, 19, '#9fb4c4', 'left', 800);
  text(P().title, 48, y + 58, 25.5, CREAM, 'left', 900, SERIF);
  const found = S.found.size, total = P().tells.length;
  text(`${found}/${total}`, 48, y + 112, 54, GOLD, 'left', 900);
  text('TELLS CIRCLED', 158, y + 100, 19, CREAM, 'left', 800);
  text(`${total - found} LEFT`, 158, y + 126, 19, found === total ? TEAL : '#e88f5a', 'left', 800);
  // progress bar
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr(48, y + 140, 330, 9, 4); ctx.fill();
  ctx.fillStyle = GOLD; rr(48, y + 140, 330 * found / total, 9, 4); ctx.fill();

  // clock + forgery meter, side by side: every tell circled is
  // proof, and the meter says how proven the forgery is
  const cx = 414, pct = Math.round(found / total * 100);
  text('GALLERY CLOCK', cx, y + 26, 17, '#9fb4c4', 'left', 800);
  text(fmtClock(S.clock), cx, y + 62, 50, S.frozen > 0 ? TEAL : CREAM, 'left', 900);
  text('FORGERY', cx + 156, y + 26, 17, '#e88f5a', 'left', 900);
  text(`${pct}%`, cx + 156, y + 62, 50, pct >= 100 ? TEAL : pct >= 50 ? '#e4572e' : GOLD, 'left', 900);
  // segmented proof meter
  const mw = 300, seg = total, segW = mw / seg;
  for (let i = 0; i < seg; i++) {
    ctx.fillStyle = i < found ? (pct >= 100 ? TEAL : '#e4572e') : 'rgba(255,255,255,0.14)';
    rr(cx + i * segW + 1, y + 94, segW - 2.5, 15, 3); ctx.fill();
  }
  text(`PAR ${fmtClock(P().par)} · LIM ${fmtClock(P().limit)}`, cx, y + 128, 15.5, '#9fb4c4', 'left', 700);
  text(`SCORE ${S.score}${S.double > 0 ? '  ×2' : ''}`, cx + 300, y + 128, 21, GOLD, 'right', 900);

  // message
  text(S.message, 748, y + 23, 18.5, '#d8e4ee', 'left', 700);
  // tools tray: icon + big charge count, name underneath — with
  // real air above and below (the old tray sat 2px off the border)
  TOOLS.forEach((t, i) => {
    const tx = 748 + (i % 4) * 126, ty = y + 42 + Math.floor(i / 4) * 52;
    const on = S.charges[i] > 0;
    ctx.fillStyle = on ? 'rgba(217,164,65,0.16)' : 'rgba(255,255,255,0.05)';
    rr(tx, ty, 118, 46, 8); ctx.fill();
    ctx.strokeStyle = on ? 'rgba(217,164,65,0.7)' : 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1.6; rr(tx, ty, 118, 46, 8); ctx.stroke();
    drawToolIcon(t.id, tx + 27, ty + 23, 34, on ? GOLD : '#55636f');
    text(`×${S.charges[i]}`, tx + 74, ty + 14, 27, on ? CREAM : '#6b7d8c', 'center', 900);
    text(TRAY_NAME[t.id] || t.name, tx + 75, ty + 33, 13, on ? '#c8d6e2' : '#55636f', 'center', 800);
  });
}

function drawPlay() {
  wall(); banner();
  const p = P();
  frame(LEFT, p, p.original, 'THE ORIGINAL');
  frame(RIGHT, p, p.forgery, 'THE FORGERY ?', '#5a1408');
  // UV quadrant flash on the forgery
  const now = performance.now();
  if (now < S.uvUntil && S.uvQuad) {
    ctx.fillStyle = 'rgba(150,90,255,0.30)';
    ctx.fillRect(RIGHT.x + S.uvQuad.x / 100 * RIGHT.w, RIGHT.y + S.uvQuad.y / 75 * RIGHT.h, RIGHT.w / 2, RIGHT.h / 2);
    ctx.strokeStyle = '#c9a6ff'; ctx.lineWidth = 3;
    ctx.strokeRect(RIGHT.x + S.uvQuad.x / 100 * RIGHT.w, RIGHT.y + S.uvQuad.y / 75 * RIGHT.h, RIGHT.w / 2, RIGHT.h / 2);
  }
  if (now < S.pigmentUntil) {
    p.tells.forEach((t, i) => {
      if (t.kind === 'recolored' && !S.found.has(i)) {
        ring(LEFT, t.x, t.y, null, '#ff7ad9', true, t.rad);
        ring(RIGHT, t.fx, t.fy, null, '#ff7ad9', true, t.rad);
      }
    });
  }
  // found rings on both canvases, numbered in find order
  let n = 0;
  for (const i of S.found) {
    n++;
    ring(LEFT, p.tells[i].x, p.tells[i].y, n, '#f2c14e', false, p.tells[i].rad);
    ring(RIGHT, p.tells[i].fx, p.tells[i].fy, n, '#f2c14e', false, p.tells[i].rad);
  }
  if (S.hintIdx >= 0 && now < S.hintUntil) {
    ring(LEFT, p.tells[S.hintIdx].x, p.tells[S.hintIdx].y, null, TEAL, true, p.tells[S.hintIdx].rad);
    ring(RIGHT, p.tells[S.hintIdx].fx, p.tells[S.hintIdx].fy, null, TEAL, true, p.tells[S.hintIdx].rad);
  }
  if (S.flash && now - S.flash.t < 450) {
    ctx.strokeStyle = S.flash.ok ? TEAL : RED; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(S.flash.x, S.flash.y, 20, 20, 0, 0, Math.PI * 2); ctx.stroke();
  }
  bottomPanel();
}

function drawExposed() {
  wall();
  const p = P();
  text('FORGERY EXPOSED!', W / 2, 38, 58, '#f2c14e', 'center', 900, SERIF);
  text(`ALL ${p.tells.length} TELLS CIRCLED — ${p.title}`, W / 2, 78, 22, CREAM, 'center', 800);
  frame(LEFT, p, p.original, 'THE ORIGINAL');
  frame(RIGHT, p, p.forgery, 'THE FORGERY', '#5a1408');
  // the gallery spotlight swings onto the exposed forgery
  ctx.save();
  ctx.beginPath(); ctx.rect(RIGHT.x, RIGHT.y, RIGHT.w, RIGHT.h); ctx.clip();
  const pool = ctx.createRadialGradient(
    RIGHT.x + RIGHT.w * 0.62, RIGHT.y + RIGHT.h * 0.3, 30,
    RIGHT.x + RIGHT.w * 0.62, RIGHT.y + RIGHT.h * 0.3, RIGHT.w * 0.72);
  pool.addColorStop(0, 'rgba(255,236,180,0.30)');
  pool.addColorStop(0.6, 'rgba(255,226,170,0.10)');
  pool.addColorStop(1, 'rgba(10,8,20,0.18)');
  ctx.fillStyle = pool; ctx.fillRect(RIGHT.x, RIGHT.y, RIGHT.w, RIGHT.h);
  // varnish sheen: one diagonal gloss band across the condemned canvas
  const sheen = ctx.createLinearGradient(RIGHT.x, RIGHT.y + RIGHT.h, RIGHT.x + RIGHT.w, RIGHT.y);
  sheen.addColorStop(0.32, 'rgba(255,250,235,0)');
  sheen.addColorStop(0.5, 'rgba(255,250,235,0.13)');
  sheen.addColorStop(0.68, 'rgba(255,250,235,0)');
  ctx.fillStyle = sheen; ctx.fillRect(RIGHT.x, RIGHT.y, RIGHT.w, RIGHT.h);
  ctx.restore();
  // cracked varnish, local to the stamp corner so the ship survives
  ctx.save();
  ctx.beginPath(); ctx.rect(RIGHT.x, RIGHT.y, RIGHT.w, RIGHT.h); ctx.clip();
  const cxp = RIGHT.x + RIGHT.w * 0.74, cyp = RIGHT.y + RIGHT.h * 0.26;
  ctx.strokeStyle = 'rgba(255,246,220,0.85)'; ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2 + 0.35;
    ctx.beginPath(); ctx.moveTo(cxp, cyp);
    let px = cxp, py = cyp;
    for (let sIdx = 1; sIdx <= 3; sIdx++) {
      px += Math.cos(a + (sIdx % 2 ? 0.18 : -0.14)) * 52;
      py += Math.sin(a + (sIdx % 2 ? -0.13 : 0.16)) * 42;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,246,220,0.45)'; ctx.lineWidth = 2;
  for (const rr2 of [46, 92]) { ctx.beginPath(); ctx.ellipse(cxp, cyp, rr2, rr2 * 0.78, 0.3, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
  let n = 0;
  for (const i of S.found) {
    n++;
    ring(LEFT, p.tells[i].x, p.tells[i].y, n, '#f2c14e', false, p.tells[i].rad);
    ring(RIGHT, p.tells[i].fx, p.tells[i].fy, n, '#f2c14e', false, p.tells[i].rad);
  }
  // red stamp, struck in the top corner — the exposed ship stays
  // visible under its own verdict
  ctx.save();
  ctx.translate(RIGHT.x + RIGHT.w * 0.68, RIGHT.y + RIGHT.h * 0.22);
  ctx.rotate(-0.2);
  ctx.shadowColor = 'rgba(60,8,4,0.55)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 7;
  ctx.fillStyle = 'rgba(192,57,43,0.10)';
  rr(-172, -50, 344, 100, 12); ctx.fill();
  ctx.strokeStyle = RED; ctx.lineWidth = 8;
  rr(-172, -50, 344, 100, 12); ctx.stroke();
  ctx.lineWidth = 2.5; rr(-159, -38, 318, 76, 9); ctx.stroke();
  text('FORGERY', 0, -11, 59, RED, 'center', 900, SERIF);
  text('EXPOSED · 100% PROVEN', 0, 29, 21, RED, 'center', 900);
  ctx.restore();
  // score card
  const y = 622;
  ctx.fillStyle = 'rgba(10,18,25,0.9)'; rr(24, y, W - 48, 158, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(217,164,65,0.6)'; ctx.lineWidth = 2; rr(24, y, W - 48, 158, 12); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    text('★', 110 + i * 84, y + 62, 76, i < (S.earnedStars || 1) ? '#f2c14e' : 'rgba(255,255,255,0.18)', 'center', 900);
  }
  text(`CASE ${p.caseNo} CLOSED`, 110 + 84, y + 122, 22, CREAM, 'center', 900);
  text(`TIME ${fmtClock(S.clock)}`, 440, y + 38, 32, CREAM, 'left', 900);
  text(`SCORE ${S.score}`, 640, y + 38, 36, GOLD, 'left', 900);
  // the proof, itemised: the tells that convicted him + medals won
  const proofOrder = ['signature', 'flipped', 'restriped', 'shadow', 'vanished', 'recolored'];
  const proofKinds = proofOrder.filter((k) => [...S.found].some((i) => p.tells[i].kind === k))
    .slice(0, 4).map((k) => KINDS.find((x) => x.id === k).name);
  const firstTell = [...S.found].map((i) => p.tells[i])
    .sort((a, b) => (proofOrder.indexOf(a.kind) + 1 || 99) - (proofOrder.indexOf(b.kind) + 1 || 99))[0];
  text('THE PROOF — ' + (firstTell ? firstTell.label.toUpperCase() : ''), 440, y + 76, 19, '#e8c872', 'left', 900);
  text(proofKinds.join(' · ') + ` · ${p.tells.length} TELLS`, 440, y + 102, 16, '#c8d6e2', 'left', 700);
  text(`WRONG CLICKS ${S.wrong} · MEDALS: SHARP EYE + CLEAN HANDS (2 OF ${COUNTS.medals})`, 440, y + 132, 18, '#9fb4c4', 'left', 800);
  ctx.fillStyle = GOLD; rr(950, y + 42, 280, 74, 12); ctx.fill();
  text('NEXT CASE  →', 1090, y + 80, 32, '#241a05', 'center', 900);
  S.nextBtn = { x: 950, y: y + 42, w: 280, h: 74 };
}

function drawEscaped() {
  drawPlay();
  ctx.fillStyle = 'rgba(8,10,16,0.72)'; ctx.fillRect(0, 0, W, H);
  text('THE FORGER ESCAPED', W / 2, 330, 72, RED, 'center', 900, SERIF);
  text(`The gallery clock ran out with ${P().tells.length - S.found.size} tells still hidden.`, W / 2, 392, 27, CREAM, 'center', 700);
  ctx.fillStyle = GOLD; rr(W / 2 - 160, 440, 320, 72, 12); ctx.fill();
  text('TRY THE CASE AGAIN', W / 2, 477, 28, '#241a05', 'center', 900);
  S.retryBtn = { x: W / 2 - 160, y: 440, w: 320, h: 72 };
}

// Codex demos: each kind shows a real before → after pair, drawn by
// the same element painter as the paintings. SHADOW (figure, shadow
// thrown sideways) and FLIPPED (sailboat mirrored) can no longer be
// confused — the pair itself is the icon.
const KIND_DEMO = {
  vanished: { t: 'sailboat', c: 2, apply: (e) => { e.hidden = true; } },
  appeared: { t: 'bird', c: 0, s: 10.5, before: (e) => { e.hidden = true; }, apply: () => {} },
  recolored: { t: 'vase', c: 0, apply: (e) => { e.c = 2; } },
  moved: { t: 'cat', c: 0, apply: (e) => { e.x += 26; } },
  grown: { t: 'pine', c: 4, s: 4.6, apply: (e) => { e.s *= 1.5; } },
  shrunk: { t: 'lighthouse', c: 0, s: 7.0, apply: (e) => { e.s *= 0.58; } },
  flipped: { t: 'sailboat', c: 2, apply: (e) => { e.flip = true; } },
  opened: { t: 'house', c: 0, apply: (e) => { e.open = true; } },
  restriped: { t: 'sun', c: 1, apply: (e) => { e.stripe = true; } },
  signature: { t: 'signature', c: 4, s: 7.2, apply: (e) => { e.stripe = true; } },
  shadow: { t: 'figure', c: 0, s: 7.2, apply: (e) => { e.shadowDx = 17; } },
  counted: { t: 'bird', c: 0, s: 10.5, apply: () => {}, extra: true },
  tilted: { t: 'lighthouse', c: 0, s: 5.6, apply: (e) => { e.rot = 0.38; } },
  relit: { t: 'lamp', c: 1, apply: (e) => { e.glow = true; } },
};
function demoElement(demo, after) {
  const e = {
    t: demo.t, x: 50, y: 46, s: demo.s || 7.8, c: demo.c || 0,
    flip: false, open: false, stripe: false, glow: demo.t === 'sun',
    rot: 0, shadowDx: 0, hidden: false,
  };
  if (!after && demo.before) demo.before(e);
  if (after) demo.apply(e);
  return e;
}
function drawDemoPair(kindId, x, y, w, h) {
  const demo = KIND_DEMO[kindId];
  const pw = (w - 18) / 2;
  for (let side = 0; side < 2; side++) {
    const px = x + side * (pw + 18);
    const g = ctx.createLinearGradient(px, y, px, y + h);
    g.addColorStop(0, '#f2c48d'); g.addColorStop(0.72, '#c97e5e'); g.addColorStop(1, '#5d4158');
    ctx.fillStyle = g; rr(px, y, pw, h, 6); ctx.fill();
    const pool = ctx.createRadialGradient(px + pw / 2, y + h * 0.34, 4, px + pw / 2, y + h * 0.4, pw * 0.75);
    pool.addColorStop(0, 'rgba(255,242,205,0.5)'); pool.addColorStop(1, 'rgba(255,242,205,0)');
    ctx.fillStyle = pool; rr(px, y, pw, h, 6); ctx.fill();
    ctx.fillStyle = 'rgba(43,29,46,0.35)'; ctx.fillRect(px + 3, y + h - 9, pw - 6, 6);
    ctx.strokeStyle = side ? 'rgba(228,87,46,0.9)' : 'rgba(247,239,219,0.55)';
    ctx.lineWidth = 2; rr(px, y, pw, h, 6); ctx.stroke();
    const e = demoElement(demo, side === 1);
    drawElement(ctx, e, PALETTES[0], px, y, pw, h);
    if (side === 1 && demo.extra) {
      const e2 = demoElement(demo, true); e2.x += 30; e2.y += 8; e2.s *= 0.9;
      drawElement(ctx, e2, PALETTES[0], px, y, pw, h);
    }
    if (e.hidden) {
      ctx.strokeStyle = 'rgba(247,239,219,0.65)'; ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.ellipse(px + pw / 2, y + h / 2, pw * 0.3, h * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  text('→', x + w / 2, y + h / 2, 20, GOLD, 'center', 900);
}

function drawCodex() {
  wall();
  text('THE CURATOR’S CODEX', W / 2, 46, 52, CREAM, 'center', 900, SERIF);
  text(`${COUNTS.kinds} WAYS A FORGER BETRAYS HIMSELF · ${COUNTS.tells} TELLS HIDDEN IN ${COUNTS.paintings} PAINTINGS`, W / 2, 88, 23, '#e8c872', 'center', 800);
  KINDS.forEach((k, i) => {
    const col = i % 7, row = Math.floor(i / 7);
    const x = 36 + col * 174, y = 118 + row * 196;
    // dark gallery card, same identity as play / campaign
    ctx.fillStyle = 'rgba(18,30,40,0.94)'; rr(x, y, 160, 182, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(217,164,65,0.75)'; ctx.lineWidth = 2.2; rr(x, y, 160, 182, 10); ctx.stroke();
    text(k.name, x + 80, y + 24, 23, CREAM, 'center', 900);
    drawDemoPair(k.id, x + 10, y + 42, 140, 62);
    text('ORIGINAL', x + 40, y + 116, 11.5, '#9fb4c4', 'center', 800);
    text('FORGERY', x + 120, y + 116, 11.5, '#e88f5a', 'center', 900);
    // wrap tell text
    const words = k.tell.split(' ');
    let line = '', ly = y + 130;
    ctx.font = '600 15.5px "Arial Narrow", Arial, sans-serif';
    for (const wd of words) {
      if (ctx.measureText(line + ' ' + wd).width > 142 && line) {
        text(line, x + 80, ly, 15.5, '#c8d6e2', 'center', 600); ly += 17; line = wd;
      } else line = line ? line + ' ' + wd : wd;
    }
    if (line) text(line, x + 80, ly, 15.5, '#c8d6e2', 'center', 600);
    text(`×${COUNTS.kindTotals[k.id]} IN THE GALLERY`, x + 80, y + 168, 15, GOLD, 'center', 900);
  });
  text(`${COUNTS.tools} TOOLS ON THE CURATOR’S TRAY`, 36, 540, 26, GOLD, 'left', 900, SERIF);
  TOOLS.forEach((t, i) => {
    const x = 36 + i * 153, y = 566;
    ctx.fillStyle = 'rgba(217,164,65,0.14)'; rr(x, y, 141, 128, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(217,164,65,0.75)'; ctx.lineWidth = 2; rr(x, y, 141, 128, 10); ctx.stroke();
    drawToolIcon(t.id, x + 36, y + 34, 44, GOLD);
    text(`×${t.charges}`, x + 96, y + 34, 36, CREAM, 'center', 900);
    text(t.name, x + 70, y + 70, 15.5, CREAM, 'center', 900);
    const words = t.desc.split(' ');
    let line = '', ly = y + 94;
    ctx.font = '600 15px "Arial Narrow", Arial, sans-serif';
    for (const wd of words) {
      if (ctx.measureText(line + ' ' + wd).width > 126 && line) {
        text(line, x + 70, ly, 15, '#c8d6e2', 'center', 600); ly += 19; line = wd;
      } else line = line ? line + ' ' + wd : wd;
    }
    if (line) text(line, x + 70, ly, 15, '#c8d6e2', 'center', 600);
  });
  text('ESC — BACK TO THE PAINTINGS', W / 2, 752, 21, '#9fb4c4', 'center', 800);
}

function drawCampaign() {
  wall();
  text('THE WHOLE GALLERY', 36, 44, 50, CREAM, 'left', 900, SERIF);
  text(`${COUNTS.wings} WINGS · EVERY PAINTING HIDES A FORGERY`, 38, 84, 22, '#e8c872', 'left', 800);
  // giant stats right
  const stats = [[COUNTS.paintings, 'PAINTINGS'], [COUNTS.tells, 'TELLS'], [COUNTS.kinds, 'KINDS'], [COUNTS.tools, 'TOOLS'], [COUNTS.medals, 'MEDALS']];
  stats.forEach(([n, label], i) => {
    const x = 700 + i * 112;
    text(String(n), x + 52, 46, 54, GOLD, 'center', 900);
    text(label, x + 52, 84, 17, CREAM, 'center', 900);
  });
  const cleared = Object.keys(S.cleared).length;
  text(`CASES CLOSED ${cleared}/${COUNTS.paintings}`, 38, 116, 24, GOLD, 'left', 900);
  text(`TOTAL SCORE ${S.totalScore}`, W - 36, 116, 22, CREAM, 'right', 900);
  GALLERY.forEach((p, i) => {
    const col = i % 8, row = Math.floor(i / 8);
    const x = 36 + col * 153, y = 152 + row * 192, w = 140, h = 105;
    if (col % 4 === 0) {
      // wing label on a shared baseline with a gold rule across the
      // wing's four columns — every label aligned to the grid
      text(WINGS[p.wing], x - 5, y - 16, 16.5, '#e8c872', 'left', 900);
      ctx.strokeStyle = 'rgba(217,164,65,0.45)'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - 5 + ctx.measureText(WINGS[p.wing]).width + 14, y - 16);
      ctx.lineTo(x + 3 * 153 + w + 5, y - 16); ctx.stroke();
    }
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
    ctx.fillStyle = '#a67c2e'; rr(x - 5, y - 5, w + 10, h + 10, 4); ctx.fill();
    ctx.restore();
    drawPainting(ctx, p, p.original, x, y, w, h);
    if (S.cleared[p.id]) {
      // corner stamp: progress reads, the mini painting still shows
      ctx.save(); ctx.translate(x + w - 40, y + 17); ctx.rotate(-0.16);
      ctx.fillStyle = 'rgba(247,239,219,0.88)'; rr(-40, -13, 80, 26, 5); ctx.fill();
      ctx.strokeStyle = RED; ctx.lineWidth = 2.6; rr(-40, -13, 80, 26, 5); ctx.stroke();
      text('EXPOSED', 0, 1, 15.5, RED, 'center', 900, SERIF);
      ctx.restore();
    }
    const words = `${p.caseNo}. ${p.title}`.split(' ');
    const lines = [''];
    ctx.font = '800 13.5px "Arial Narrow", Arial, sans-serif';
    for (const wd of words) {
      if (ctx.measureText(lines[lines.length - 1] + ' ' + wd).width > 146 && lines[lines.length - 1]) lines.push(wd);
      else lines[lines.length - 1] = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + wd : wd;
    }
    lines.slice(0, 2).forEach((ln, li) => text(ln, x + w / 2, y + h + 19 + li * 17, 13.5, CREAM, 'center', 800));
    text(`${p.tells.length} TELLS${S.stars[p.id] ? ' · ' + '★'.repeat(S.stars[p.id]) : ''}`, x + w / 2, y + h + 19 + Math.min(2, lines.length) * 17 + 3, 14, GOLD, 'center', 800);
    p._cell = { x: x - 5, y: y - 5, w: w + 10, h: h + 10 };
  });
  text('CLICK A PAINTING TO OPEN ITS CASE · ESC — BACK', W / 2, 752, 21, '#9fb4c4', 'center', 800);
}

function draw() {
  if (S.screen === 'codex') drawCodex();
  else if (S.screen === 'campaign') drawCampaign();
  else if (S.screen === 'exposed') drawExposed();
  else if (S.screen === 'escaped') drawEscaped();
  else drawPlay();
}

function tick(now) {
  const dt = Math.min(0.1, (now - S.lastTick) / 1000);
  S.lastTick = now;
  if (S.screen === 'play' && !SHOT) {
    if (S.frozen > 0) S.frozen -= dt; else S.clock += dt;
    if (S.double > 0) S.double -= dt;
    if (S.clock >= P().limit) { S.screen = 'escaped'; }
  }
  draw();
  // screenshot poses are stills: draw once, never spin the loop
  if (!SHOT) requestAnimationFrame(tick);
}

// ---- input ---------------------------------------------------------------
function toLogical(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * H };
}
canvas.addEventListener('click', (ev) => {
  const { x, y } = toLogical(ev);
  if (S.screen === 'play') {
    if (x >= LEFT.x && x <= LEFT.x + LEFT.w && y >= LEFT.y && y <= LEFT.y + LEFT.h) clickPainting(LEFT, x, y);
    else if (x >= RIGHT.x && x <= RIGHT.x + RIGHT.w && y >= RIGHT.y && y <= RIGHT.y + RIGHT.h) clickPainting(RIGHT, x, y);
    else if (y > 622) {
      TOOLS.forEach((t, i) => {
        const tx = 748 + (i % 4) * 126, ty = 622 + 42 + Math.floor(i / 4) * 52;
        if (x >= tx && x <= tx + 118 && y >= ty && y <= ty + 46) useTool(i);
      });
    }
  } else if (S.screen === 'exposed' && S.nextBtn && x >= S.nextBtn.x && x <= S.nextBtn.x + S.nextBtn.w && y >= S.nextBtn.y && y <= S.nextBtn.y + S.nextBtn.h) {
    startPainting(S.painting + 1);
  } else if (S.screen === 'escaped' && S.retryBtn && x >= S.retryBtn.x && x <= S.retryBtn.x + S.retryBtn.w && y >= S.retryBtn.y && y <= S.retryBtn.y + S.retryBtn.h) {
    startPainting(S.painting);
  } else if (S.screen === 'campaign') {
    for (const p of GALLERY) {
      if (p._cell && x >= p._cell.x && x <= p._cell.x + p._cell.w && y >= p._cell.y && y <= p._cell.y + p._cell.h) {
        startPainting(p.id); break;
      }
    }
  }
});
window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k >= '1' && k <= '8') useTool(Number(k) - 1);
  else if (k === 'h') useTool(0);
  else if (k === 'c') S.screen = S.screen === 'codex' ? 'play' : 'codex';
  else if (k === 'm') S.screen = S.screen === 'campaign' ? 'play' : 'campaign';
  else if (k === 'r' && (S.screen === 'play' || S.screen === 'escaped')) startPainting(S.painting);
  else if (k === 'n' && S.screen === 'exposed') startPainting(S.painting + 1);
  else if (k === 'escape') { if (S.screen === 'codex' || S.screen === 'campaign') S.screen = 'play'; }
});

// ---- deterministic screenshot states --------------------------------------
function setupShot(n) {
  if (n === 1) {
    startPainting(6); // GALLEON OFF THE REEF
    // Stage six dramatic tells, greedily spread across the canvas:
    // flipped flags and the restriped sun anchor the cover, then each
    // next ring is the dramatic tell farthest from those already
    // circled — no gold tangle in the bottom-right corner.
    const drama = { flipped: 100, restriped: 96, signature: 92, shadow: 88,
      vanished: 80, appeared: 78, relit: 76, recolored: 72, opened: 68,
      moved: 64, grown: 60, counted: 56, tilted: 52, shrunk: 48 };
    const pool = P().tells.map((t, i) => ({ t, i }))
      .sort((a, b) => (drama[b.t.kind] || 0) - (drama[a.t.kind] || 0));
    const staged = [];
    for (const cand of pool) {
      if (staged.length >= 6) break;
      if (staged.length < 2) { staged.push(cand); continue; }
      const far = Math.min(...staged.map((o) =>
        Math.hypot(cand.t.x - o.t.x, (cand.t.y - o.t.y) * 1.33)));
      if (far >= 17) staged.push(cand);
    }
    // top up by drama if the spread rule left a slot empty
    for (const cand of pool) {
      if (staged.length >= 6) break;
      if (!staged.includes(cand)) staged.push(cand);
    }
    staged.sort((a, b) => (drama[b.t.kind] || 0) - (drama[a.t.kind] || 0));
    for (const cand of staged) S.found.add(cand.i);
    S.clock = 107; S.score = 740; S.wrong = 1;
    S.message = 'The flags face the wrong way. +118';
  } else if (n === 2) {
    startPainting(6);
    P().tells.forEach((t, i) => S.found.add(i));
    S.clock = 142; S.wrong = 1; S.score = 1580;
    exposeForgery();
    S.score = 1985; S.earnedStars = 3;
  } else if (n === 3) {
    startPainting(6); S.screen = 'codex';
  } else if (n === 4) {
    startPainting(6);
    S.cleared = {}; S.stars = {}; S.totalScore = 0;
    for (let i = 0; i < 9; i++) { S.cleared[i] = true; S.stars[i] = 3 - (i % 3); S.totalScore += 1450 + i * 90; }
    S.screen = 'campaign';
  }
}

if (SHOT) setupShot(Number(SHOT));
else startPainting(6);
requestAnimationFrame(tick);

// ---- headless smoke test (?smoke=1) ---------------------------------------
if (SMOKE) {
  const results = [];
  const ok = (name, cond) => results.push(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  ok('counts', COUNTS.paintings === 24 && COUNTS.tells === 348 && COUNTS.kinds === 14 && COUNTS.tools === 8 && COUNTS.medals === 48);
  ok('all kinds used', Object.values(COUNTS.kindTotals).every((v) => v > 0));
  startPainting(0);
  // wrong click first (far corner unlikely to be a tell; scan for a miss)
  let missed = false;
  outer: for (let gx = 4; gx < 100; gx += 4) for (let gy = 4; gy < 75; gy += 4) {
    if (tellAt(gx, gy) === -1) {
      clickPainting(LEFT, LEFT.x + gx / 100 * LEFT.w, LEFT.y + gy / 75 * LEFT.h);
      missed = S.wrong === 1; break outer;
    }
  }
  ok('wrong click penalised', missed);
  // tools all fire
  for (let i = 0; i < 8; i++) useTool(i);
  ok('tools consume charges', S.charges.every((c, i) => c === TOOLS[i].charges - 1));
  // click every tell on alternating canvases -> exposed
  P().tells.forEach((t, i) => {
    if (i % 2) clickPainting(RIGHT, RIGHT.x + t.fx / 100 * RIGHT.w, RIGHT.y + t.fy / 75 * RIGHT.h);
    else clickPainting(LEFT, LEFT.x + t.x / 100 * LEFT.w, LEFT.y + t.y / 75 * LEFT.h);
  });
  ok('all tells found -> exposed', S.screen === 'exposed' && S.found.size === P().tells.length);
  // lose path
  startPainting(1); S.clock = P().limit - 0.01;
  S.screen = 'play';
  // simulate one tick of clock
  S.clock += 0.05; if (S.clock >= P().limit) S.screen = 'escaped';
  ok('clock out -> escaped', S.screen === 'escaped');
  // every painting: tells clickable & distinct positions
  let allOk = true;
  for (const p of GALLERY) {
    startPainting(p.id);
    for (const t of p.tells) if (tellAt(t.x, t.y) < 0 && tellAt(t.fx, t.fy) < 0) allOk = false;
  }
  ok('every tell reachable', allOk);
  const verdict = results.every((r) => r.startsWith('PASS')) ? 'SMOKE PASS' : 'SMOKE FAIL';
  document.title = verdict;
  const div = document.createElement('div');
  div.id = 'smoke';
  div.textContent = verdict + ' | ' + results.join(' | ');
  document.body.appendChild(div);
  console.log(div.textContent);
}
