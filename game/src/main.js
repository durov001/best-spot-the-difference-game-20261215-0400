// TIDEPOOL — spot the difference, but the tide is rising.
// Find every change the tide made between the two panels. Each find
// raises the water; clear the scene before high tide to earn stars.

import { SCENES, buildScene, TOTAL_SCENES, TOTAL_DIFFS, CREATURES_PER_POOL, DIFF_KINDS } from './data.js';
import { drawPanel } from './art.js';

const W = 1280, H = 800, SS = 2;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.scale(SS, SS);

function fit() {
  const s = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = Math.floor(W * s) + 'px';
  canvas.style.height = Math.floor(H * s) + 'px';
}
window.addEventListener('resize', fit); fit();

const FONT = '"DejaVu Sans", "Segoe UI", Arial, sans-serif';
const INK = '#f4ecd8', GOLD = '#ffd93d', TEAL = '#2ec4b6', CORAL = '#ff7a6b';
const PANEL_Y = 156, PANEL_X = [24, 656], PANEL_W = 600, PANEL_H = 540;

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

// ---------------------------------------------------------------- progress
let progress = { unlocked: 1, stars: {}, foundTotal: 0 };
try {
  const raw = localStorage.getItem('tidepool-progress-v1');
  if (raw) progress = { ...progress, ...JSON.parse(raw) };
} catch (e) { /* private mode: play without saving */ }
function save() {
  try { localStorage.setItem('tidepool-progress-v1', JSON.stringify(progress)); } catch (e) {}
}

// ---------------------------------------------------------------- state
const G = {
  view: 'play', scene: 0, built: null,
  found: new Set(), score: 0, streak: 0, bestStreak: 0,
  mistakes: 0, hints: 3, hintId: -1, hintUntil: 0,
  startedAt: performance.now(), penalty: 0, finishedAt: 0,
  ripples: [], pops: [], muted: false, lastLabel: '',
};

function startScene(i) {
  G.scene = Math.max(0, Math.min(TOTAL_SCENES - 1, i));
  G.built = buildScene(G.scene);
  G.found = new Set(); G.score = 0; G.streak = 0; G.bestStreak = 0;
  G.mistakes = 0; G.hints = 3; G.hintId = -1; G.penalty = 0;
  G.startedAt = performance.now(); G.finishedAt = 0;
  G.ripples = []; G.pops = []; G.lastLabel = '';
  G.view = 'play';
}
function elapsed() {
  const end = G.finishedAt || performance.now();
  return Math.max(0, (end - G.startedAt) / 1000 + G.penalty);
}
function fmtTime(s) {
  const m = Math.floor(s / 60), ss = Math.floor(s % 60);
  return m + ':' + String(ss).padStart(2, '0');
}
function starsFor() {
  const par = G.built.diffs.length * 16;
  if (G.mistakes <= 1 && elapsed() <= par) return 3;
  if (G.mistakes <= 4 && elapsed() <= par * 1.9) return 2;
  return 1;
}

// ---------------------------------------------------------------- sound
let audio = null;
function beep(freq, dur, type = 'sine', gain = 0.12) {
  if (G.muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination);
    o.start(); o.stop(audio.currentTime + dur);
  } catch (e) {}
}
const sfx = {
  find: () => { beep(880, 0.16); setTimeout(() => beep(1318, 0.22), 70); },
  wrong: () => beep(180, 0.22, 'triangle', 0.14),
  hint: () => beep(1560, 0.18, 'sine', 0.08),
  win: () => [660, 880, 1100, 1320].forEach((f, i) => setTimeout(() => beep(f, 0.3), i * 110)),
};

// ---------------------------------------------------------------- actions
function completeScene() {
  G.finishedAt = performance.now();
  const st = starsFor();
  const prev = progress.stars[G.scene] || 0;
  if (st > prev) progress.stars[G.scene] = st;
  progress.unlocked = Math.max(progress.unlocked, Math.min(TOTAL_SCENES, G.scene + 2));
  progress.foundTotal = Math.max(progress.foundTotal, 0);
  save();
  sfx.win();
}
function clickPanel(side, px, py) {
  if (G.finishedAt) return;
  const diffs = G.built.diffs;
  let best = null, bestD = 1e9;
  for (const d of diffs) {
    if (G.found.has(d.id)) continue;
    const p = side === 0 ? d.left : d.right;
    const dist = Math.hypot(px - p.x, py - p.y);
    if (dist < bestD) { bestD = dist; best = d; }
  }
  if (best && bestD <= best.r) {
    G.found.add(best.id);
    G.streak += 1; G.bestStreak = Math.max(G.bestStreak, G.streak);
    G.score += 100 + (G.streak - 1) * 20;
    G.lastLabel = best.label;
    G.pops.push({ side, x: (side === 0 ? best.left : best.right).x, y: (side === 0 ? best.left : best.right).y, t: performance.now() });
    if (G.hintId === best.id) G.hintId = -1;
    sfx.find();
    if (G.found.size === diffs.length) completeScene();
  } else {
    G.mistakes += 1; G.streak = 0; G.penalty += 5;
    G.score = Math.max(0, G.score - 25);
    G.ripples.push({ side, x: px, y: py, t: performance.now() });
    sfx.wrong();
  }
}
function useHint() {
  if (G.hints <= 0 || G.finishedAt) return;
  const left = G.built.diffs.filter((d) => !G.found.has(d.id));
  if (!left.length) return;
  const d = left[Math.floor(Math.random() * left.length)];
  G.hintId = d.id; G.hintUntil = performance.now() + 2600;
  G.hints -= 1; G.score = Math.max(0, G.score - 50);
  sfx.hint();
}

// ---------------------------------------------------------------- drawing
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(str, x, y, size, color = INK, align = 'left', weight = 800) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function bg() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#123a52'); g.addColorStop(0.55, '#0d2c40'); g.addColorStop(1, '#081e2e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(120,210,225,.07)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let row = 0; row < 9; row++) {
    for (let i = 0; i < 7; i++) {
      const x = i * 200 + (row % 2) * 90 - 40, y = 44 + row * 92;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 34, y - 13, x + 68, y); ctx.stroke();
    }
  }
}

const buttons = [];
function button(id, x, y, w, h, label, fill, ink = '#10222e') {
  buttons.push({ id, x, y, w, h });
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
  rr(x, y, w, h, 12); ctx.fillStyle = fill; ctx.fill();
  ctx.restore();
  text(label, x + w / 2, y + h / 2 + 1, 21, ink, 'center', 900);
}

function marker(x, y, n, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.strokeStyle = 'rgba(20,40,50,.55)'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(21, -21, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#10222e'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(21, -21, 13, 0, Math.PI * 2); ctx.stroke();
  text(String(n), 21, -20, 16, '#10222e', 'center', 900);
  ctx.restore();
}

function drawPlay(now) {
  bg();
  const built = G.built, total = built.diffs.length;
  const left = total - G.found.size;
  const tide = G.found.size / total;

  // header: title, thesis banner, giant counter
  text('TIDEPOOL', 26, 34, 40, INK, 'left', 900);
  ctx.font = `900 40px ${FONT}`;
  text('TWINS', 38 + ctx.measureText('TIDEPOOL').width, 34, 40, TEAL, 'left', 900);
  rr(412, 10, 524, 50, 25);
  ctx.fillStyle = 'rgba(255,217,61,.14)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,61,.65)'; ctx.lineWidth = 2.4; ctx.stroke();
  text('THE TIDE MOVED THINGS', 668, 27, 25, GOLD, 'center', 900);
  text('WHILE YOU BLINKED', 668, 51, 25, GOLD, 'center', 900);
  rr(952, 6, 304, 58, 14);
  ctx.fillStyle = left === 0 ? TEAL : CORAL; ctx.fill();
  text(left === 0 ? 'ALL FOUND!' : left + ' LEFT', 1104, 36, left === 0 ? 38 : 46, '#10222e', 'center', 900);

  // sub-bar: scene, tide meter, score / time / streak
  text(`SCENE ${G.scene + 1}/${TOTAL_SCENES} · ${built.scene.name.toUpperCase()}`, 26, 88, 24, INK, 'left', 900);
  text(built.scene.hour, 26, 120, 19, '#9fd8e0', 'left', 700);
  const mx = 505, mw = 295;
  text('TIDE', mx - 12, 100, 22, '#9fd8e0', 'right', 900);
  rr(mx, 86, mw, 28, 14); ctx.fillStyle = 'rgba(255,255,255,.13)'; ctx.fill();
  if (tide > 0) {
    rr(mx + 3, 89, Math.max(24, (mw - 6) * tide), 22, 11);
    const tg = ctx.createLinearGradient(mx, 0, mx + mw, 0);
    tg.addColorStop(0, '#2ec4b6'); tg.addColorStop(1, '#4cc9f0');
    ctx.fillStyle = tg; ctx.fill();
  }
  text(Math.round(tide * 100) + '%', mx + mw + 14, 100, 26, TEAL, 'left', 900);
  text(`SCORE ${G.score.toLocaleString('en-US')}`, 1254, 84, 27, GOLD, 'right', 900);
  text(`${fmtTime(elapsed())} · STREAK x${G.streak} · HINTS ${G.hints}`, 1254, 118, 21, '#cfe8ec', 'right', 800);

  text('BEFORE THE TIDE', PANEL_X[0] + 300, 142, 19, '#9fd8e0', 'center', 900);
  text('AFTER THE TIDE', PANEL_X[1] + 300, 142, 19, GOLD, 'center', 900);

  // panels
  for (let side = 0; side < 2; side++) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 5;
    rr(PANEL_X[side] - 4, PANEL_Y - 4, PANEL_W + 8, PANEL_H + 8, 16);
    ctx.fillStyle = side === 0 ? '#9fd8e0' : GOLD; ctx.fill();
    ctx.restore();
    ctx.save();
    rr(PANEL_X[side], PANEL_Y, PANEL_W, PANEL_H, 12); ctx.clip();
    ctx.translate(PANEL_X[side], PANEL_Y);
    drawPanel(ctx, built, side === 0 ? built.base : built.twin, { tide });
    ctx.restore();
  }

  // centre tide gauge between the panels
  const gx = 634, gy = PANEL_Y + 60, gh = PANEL_H - 120;
  rr(gx, gy, 12, gh, 6); ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fill();
  if (tide > 0) {
    const fh = gh * tide;
    rr(gx + 2, gy + gh - fh, 8, fh, 4); ctx.fillStyle = TEAL; ctx.fill();
  }
  text('⇄', 640, PANEL_Y + 30, 26, GOLD, 'center', 900);

  // found markers on both panels
  let n = 0;
  for (const d of built.diffs) {
    if (!G.found.has(d.id)) continue;
    n += 1;
    marker(PANEL_X[0] + d.left.x, PANEL_Y + d.left.y, n);
    marker(PANEL_X[1] + d.right.x, PANEL_Y + d.right.y, n);
  }
  // hint ring
  if (G.hintId >= 0 && now < G.hintUntil) {
    const d = built.diffs[G.hintId];
    const pulse = 40 + Math.sin(now / 160) * 6;
    for (let side = 0; side < 2; side++) {
      const p = side === 0 ? d.left : d.right;
      ctx.strokeStyle = '#ff4fd8'; ctx.lineWidth = 5; ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(PANEL_X[side] + p.x, PANEL_Y + p.y, pulse, 0, Math.PI * 2);
      ctx.stroke(); ctx.setLineDash([]);
    }
  }
  // wrong-click ripples
  G.ripples = G.ripples.filter((r) => now - r.t < 650);
  for (const r of G.ripples) {
    const k = (now - r.t) / 650;
    ctx.strokeStyle = `rgba(255,90,80,${1 - k})`; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(PANEL_X[r.side] + r.x, PANEL_Y + r.y, 12 + k * 34, 0, Math.PI * 2);
    ctx.stroke();
    text('+5s', PANEL_X[r.side] + r.x, PANEL_Y + r.y - 30 - k * 16, 24, CORAL, 'center', 900);
  }
  G.pops = G.pops.filter((p) => now - p.t < 500);

  // bottom bar: last find + found chips + buttons
  const by = 714;
  if (G.lastLabel) {
    text('✓ ' + G.lastLabel, 26, by + 14, 25, TEAL, 'left', 900);
  } else {
    text('Click a difference on either panel. Wrong clicks cost +5s.', 26, by + 14, 23, '#cfe8ec', 'left', 800);
  }
  let cx = 26;
  let shown = 0;
  for (const d of built.diffs) {
    if (!G.found.has(d.id)) continue;
    shown += 1;
    ctx.font = `800 17px ${FONT}`;
    const w = ctx.measureText(d.label).width + 34;
    if (cx + w > 760) break;
    rr(cx, by + 36, w, 30, 15);
    ctx.fillStyle = 'rgba(46,196,182,.2)'; ctx.fill();
    ctx.strokeStyle = 'rgba(46,196,182,.7)'; ctx.lineWidth = 1.8; ctx.stroke();
    text('✓ ' + d.label, cx + w / 2, by + 52, 17, '#b8f0e8', 'center', 800);
    cx += w + 10;
  }
  if (shown === 0) {
    text(`${total} differences hide in this pool · H hint · R restart · C codex`, 26, by + 52, 19, '#7fb6c4', 'left', 700);
  }
  button('hint', 764, by + 8, 140, 58, `HINT (${G.hints})`, GOLD);
  button('restart', 914, by + 8, 140, 58, 'RESTART', '#9fd8e0');
  button('map', 1064, by + 8, 66, 58, 'MAP', '#cfe8ec');
  button('codex', 1140, by + 8, 114, 58, 'CODEX', '#cfe8ec');

  if (G.finishedAt) drawComplete();
}

function starShape(x, y, r, filled) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = filled ? GOLD : 'rgba(255,255,255,.18)';
  ctx.strokeStyle = filled ? '#b8860b' : 'rgba(255,255,255,.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.48;
    const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawComplete() {
  ctx.fillStyle = 'rgba(6,24,36,.62)';
  ctx.fillRect(0, 0, W, H);
  const total = G.built.diffs.length;
  text('HIGH TIDE!', W / 2, 196, 118, GOLD, 'center', 900);
  text(`Every one of the ${total} changes found in ${G.built.scene.name}`, W / 2, 268, 30, INK, 'center', 800);
  const st = starsFor();
  for (let i = 0; i < 3; i++) starShape(W / 2 + (i - 1) * 110, 348, 46, i < st);
  const stats = [
    [fmtTime(elapsed()), 'TIME'],
    [G.score.toLocaleString('en-US'), 'SCORE'],
    ['x' + G.bestStreak, 'BEST STREAK'],
    [String(G.mistakes), 'SPLASHES'],
  ];
  stats.forEach(([v, label], i) => {
    const x = W / 2 + (i - 1.5) * 230;
    rr(x - 102, 420, 204, 118, 16);
    ctx.fillStyle = 'rgba(244,236,216,.1)'; ctx.fill();
    ctx.strokeStyle = 'rgba(244,236,216,.4)'; ctx.lineWidth = 2; ctx.stroke();
    text(v, x, 466, 52, INK, 'center', 900);
    text(label, x, 512, 19, '#9fd8e0', 'center', 900);
  });
  if (G.scene < TOTAL_SCENES - 1) {
    button('next', W / 2 - 320, 584, 300, 72, 'NEXT TIDE →', TEAL);
  } else {
    button('map', W / 2 - 320, 584, 300, 72, 'ALL TIDES DONE!', TEAL);
  }
  button('replay', W / 2 + 20, 584, 300, 72, 'PLAY AGAIN', GOLD);
}

const KIND_LABEL = {
  move: 'Moved house', color: 'Changed colour', vanish: 'Vanished',
  appear: 'New arrival', open: 'Opened up', flip: 'Turned around',
  grow: 'Grew bigger', shrink: 'Shrank shyly', stripes: 'Restriped',
};
function kindCounts() {
  const counts = {};
  for (const s of SCENES) for (const d of s.diffs) counts[d.op] = (counts[d.op] || 0) + 1;
  return counts;
}

function drawCodex() {
  bg();
  text('POOL CODEX', 26, 44, 52, INK, 'left', 900);
  text('One pool. Twelve tides. Every change counted.', 26, 90, 24, '#9fd8e0', 'left', 800);
  button('back', 1096, 18, 158, 56, '← BACK', GOLD);

  // gallery of all twelve scenes (real renders, scaled)
  const gx = 26, gy = 122, cw = 196, chh = 166, gap = 12;
  SCENES.forEach((sc, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = gx + col * (cw + gap), y = gy + row * (chh + 54);
    const built = buildScene(i);
    ctx.save();
    rr(x - 3, y - 3, cw + 6, chh + 6, 12);
    ctx.fillStyle = i === G.scene ? GOLD : 'rgba(159,216,224,.55)'; ctx.fill();
    ctx.restore();
    ctx.save();
    rr(x, y, cw, chh, 9); ctx.clip();
    ctx.translate(x, y); ctx.scale(cw / PANEL_W, chh / PANEL_H);
    drawPanel(ctx, built, built.base, {});
    ctx.restore();
    buttons.push({ id: 'scene-' + i, x, y, w: cw, h: chh });
    text(`${i + 1}. ${sc.name}`, x + cw / 2, y + chh + 18, 19, INK, 'center', 900);
    text(`${sc.diffs.length} differences`, x + cw / 2, y + chh + 39, 16, GOLD, 'center', 800);
  });

  // right rail: the ways the tide cheats + giant totals
  const rx = 892, rw = 362;
  rr(rx, 122, rw, 430, 16);
  ctx.fillStyle = 'rgba(244,236,216,.07)'; ctx.fill();
  ctx.strokeStyle = 'rgba(244,236,216,.3)'; ctx.lineWidth = 2; ctx.stroke();
  text(`${DIFF_KINDS.length} WAYS THE TIDE CHEATS`, rx + rw / 2, 152, 24, GOLD, 'center', 900);
  const counts = kindCounts();
  DIFF_KINDS.forEach((k, i) => {
    const y = 196 + i * 40;
    text(KIND_LABEL[k], rx + 26, y, 23, INK, 'left', 800);
    text('×' + counts[k], rx + rw - 26, y, 26, TEAL, 'right', 900);
  });
  const totals = [
    [String(TOTAL_SCENES), 'SCENES'],
    [String(TOTAL_DIFFS), 'DIFFERENCES'],
    [String(CREATURES_PER_POOL), 'CREATURES'],
  ];
  totals.forEach(([v, label], i) => {
    const x = rx + 62 + i * 122;
    text(v, x, 606, 58, GOLD, 'center', 900);
    text(label, x, 646, 16, '#9fd8e0', 'center', 900);
  });
  text('Click any scene to play it.', rx + rw / 2, 712, 21, '#cfe8ec', 'center', 800);
  text('Gold ring = the tide you are on.', rx + rw / 2, 742, 19, '#7fb6c4', 'center', 700);
}

function drawMap() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1d4a63'); g.addColorStop(0.6, '#123a52'); g.addColorStop(1, '#0a283c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // rolling sea at the bottom
  for (let layer = 0; layer < 3; layer++) {
    ctx.fillStyle = `rgba(${40 + layer * 22},${150 + layer * 26},${175 + layer * 20},${0.34 + layer * 0.2})`;
    ctx.beginPath();
    ctx.moveTo(0, 648 + layer * 44);
    for (let x = 0; x <= W; x += 128) {
      ctx.quadraticCurveTo(x + 64, 618 + layer * 44, x + 128, 648 + layer * 44);
    }
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  }
  text('TWELVE TIDES', 26, 48, 56, INK, 'left', 900);
  text('Clear a tide to unlock the next. The pool remembers your stars.', 26, 96, 24, '#9fd8e0', 'left', 800);
  button('back', 1096, 18, 158, 56, '← BACK', GOLD);

  // winding coast path
  const pts = SCENES.map((sc, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    const x = row === 0 ? 120 + col * 208 : 1160 - col * 208;
    const y = row === 0 ? 228 : 492;
    return { x, y: y + Math.sin(i * 1.7) * 26 };
  });
  ctx.strokeStyle = 'rgba(255,217,61,.75)'; ctx.lineWidth = 5;
  ctx.setLineDash([14, 12]); ctx.lineCap = 'round';
  ctx.beginPath();
  pts.forEach((p, i) => { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
  ctx.stroke(); ctx.setLineDash([]);

  let cleared = 0, starTotal = 0, diffsFound = 0;
  SCENES.forEach((sc, i) => {
    const p = pts[i];
    const st = progress.stars[i] || 0;
    const unlocked = i < progress.unlocked;
    if (st > 0) { cleared += 1; starTotal += st; diffsFound += sc.diffs.length; }
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
    ctx.fillStyle = st > 0 ? TEAL : unlocked ? GOLD : '#33505f';
    ctx.beginPath(); ctx.arc(p.x, p.y, 52, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = i === G.scene ? '#ffffff' : 'rgba(16,34,46,.6)';
    ctx.lineWidth = i === G.scene ? 5 : 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, 52, 0, Math.PI * 2); ctx.stroke();
    text(unlocked ? String(i + 1) : '🔒', p.x, p.y + 2, unlocked ? 44 : 34, '#10222e', 'center', 900);
    buttons.push({ id: unlocked ? 'scene-' + i : 'locked', x: p.x - 52, y: p.y - 52, w: 104, h: 104 });
    text(sc.name.toUpperCase(), Math.min(p.x, 1152), p.y + 74, 19, INK, 'center', 900);
    text(`${sc.diffs.length} differences`, Math.min(p.x, 1152), p.y + 96, 17, GOLD, 'center', 800);
    for (let k = 0; k < 3; k++) starShape(p.x + (k - 1) * 30, p.y - 74, 13, k < st);
  });

  const stats = [
    [`${cleared}/${TOTAL_SCENES}`, 'TIDES CLEARED'],
    [`${diffsFound}/${TOTAL_DIFFS}`, 'DIFFERENCES FOUND'],
    [`${starTotal}/${TOTAL_SCENES * 3}`, 'STARS EARNED'],
  ];
  stats.forEach(([v, label], i) => {
    const x = W / 2 + (i - 1) * 330;
    text(v, x, 706, 56, '#ffffff', 'center', 900);
    text(label, x, 748, 19, '#dff6fa', 'center', 900);
  });
}

// ---------------------------------------------------------------- loop
function frame(now) {
  buttons.length = 0;
  if (G.view === 'play') drawPlay(now);
  else if (G.view === 'codex') drawCodex();
  else drawMap();
  if (!SHOT) requestAnimationFrame(frame); // shot poses render one still frame
}

// ---------------------------------------------------------------- input
function onTap(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * W;
  const y = ((clientY - rect.top) / rect.height) * H;
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      if (b.id === 'hint') useHint();
      else if (b.id === 'restart' || b.id === 'replay') startScene(G.scene);
      else if (b.id === 'next') startScene(G.scene + 1);
      else if (b.id === 'map') G.view = 'map';
      else if (b.id === 'codex') G.view = 'codex';
      else if (b.id === 'back') G.view = 'play';
      else if (b.id.startsWith('scene-')) startScene(Number(b.id.slice(6)));
      return;
    }
  }
  if (G.view !== 'play') return;
  for (let side = 0; side < 2; side++) {
    const px = x - PANEL_X[side], py = y - PANEL_Y;
    if (px >= 0 && px <= PANEL_W && py >= 0 && py <= PANEL_H) {
      clickPanel(side, px, py);
      return;
    }
  }
}
canvas.addEventListener('pointerdown', (ev) => onTap(ev.clientX, ev.clientY));
window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'r') startScene(G.scene);
  else if (k === 'c') G.view = G.view === 'codex' ? 'play' : 'codex';
  else if (k === 'escape') G.view = 'play';
  else if (k === 'm') G.muted = !G.muted;
  else if (k === 'n' && G.finishedAt && G.scene < TOTAL_SCENES - 1) startScene(G.scene + 1);
});

// ---------------------------------------------------------------- boot / shots
// Screenshot poses are real game states injected through the same state
// the player drives — never a separate mockup.
function poseFound(count, seconds, score, streak) {
  for (let i = 0; i < count; i++) G.found.add(G.built.diffs[i].id);
  G.lastLabel = count > 0 ? G.built.diffs[count - 1].label : '';
  G.startedAt = performance.now() - seconds * 1000;
  G.score = score; G.streak = streak; G.bestStreak = Math.max(streak, 4);
}
if (SHOT === '1') {
  startScene(0); poseFound(4, 47, 470, 4); G.hints = 2;
} else if (SHOT === '2') {
  startScene(4); poseFound(G.built.diffs.length, 83, 1285, 8); G.hints = 2;
  G.mistakes = 1; G.finishedAt = performance.now();
} else if (SHOT === '3') {
  startScene(2); G.view = 'codex';
} else if (SHOT === '4') {
  startScene(5);
  progress = { unlocked: 6, stars: { 0: 3, 1: 3, 2: 2, 3: 3, 4: 2 }, foundTotal: 0 };
  G.view = 'map';
} else {
  const first = Math.min(progress.unlocked - 1, TOTAL_SCENES - 1);
  startScene(Math.max(0, first));
}
requestAnimationFrame(frame);
