// TWIN TOADSTOOLS — one village is lying. Spot every overnight change
// before dawn. Playable engine: click either twin, tools, timer, score,
// wrong-click penalty, scene progression, codex and campaign screens.
(function () {
  'use strict';
  const D = window.TwinData, A = window.TwinArt, C = D.COUNTS;
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const W = 1280, H = 800, INK = '#3a2415', DARK = '#2e1c0e', CREAM = '#fff6e3', GOLD = '#ffc93e', GREEN = '#69c24f', RED = '#e85d4f';
  const PANEL = { y: 70, h: 540, w: 404, lx: 186, rx: 598 };
  const params = new URLSearchParams(location.search);
  const shot = params.get('scene'); // cover|payoff|codex|campaign (poster renders, timer frozen)

  const S = {
    screen: shot === 'codex' ? 'codex' : shot === 'campaign' ? 'campaign' : 'play',
    sceneIdx: 2, found: new Set(), score: 0, wrong: 0, combo: 0,
    timeLeft: 107, freezeUntil: 0, doubleUntil: 0, forgive: 0,
    charges: {}, hintDiff: null, hintUntil: 0, flashQuad: null, flashUntil: 0,
    sporeUntil: 0, toast: '', toastUntil: 0, lastMiss: null, won: false, lost: false,
    stars: {}, totalScore: 0,
  };
  try { const save = JSON.parse(localStorage.getItem('twin-toadstools') || '{}'); S.stars = save.stars || {}; S.totalScore = save.totalScore || 0; } catch (e) { /* fresh */ }
  function save() { try { localStorage.setItem('twin-toadstools', JSON.stringify({ stars: S.stars, totalScore: S.totalScore })); } catch (e) { /* private mode */ } }
  function resetCharges() { S.charges = {}; for (const t of D.TOOLS) S.charges[t.id] = t.charges; }
  function loadScene(idx, presetFound) {
    S.sceneIdx = ((idx % C.scenes) + C.scenes) % C.scenes;
    S.found = new Set(); S.wrong = 0; S.combo = 0; S.won = false; S.lost = false;
    S.timeLeft = D.SCENES[S.sceneIdx].par; S.lastMiss = null; S.hintDiff = null;
    resetCharges();
    if (presetFound) for (let i = 0; i < presetFound; i++) S.found.add(D.SCENES[S.sceneIdx].diffs[i].n);
  }
  loadScene(2, shot === 'payoff' ? 10 : 6);
  if (shot === 'payoff') { S.won = true; S.score = 2450; S.timeLeft = 43; }
  else { S.score = 1240; S.timeLeft = 107; S.wrong = 1; S.combo = 3; S.lastMiss = { what: 'THE FENCE', fix: 'LOOK HIGHER — CAPS LIE FIRST', area: 'TOP HALF' }; }
  const scene = () => D.SCENES[S.sceneIdx];
  const pct = () => Math.round(S.found.size / scene().diffs.length * 100);
  const mmss = s => String(Math.floor(Math.max(0, s) / 60)).padStart(2, '0') + ':' + String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0');

  // ---------- drawing helpers ----------
  function txt(str, x, y, size, color, align, font, weight) {
    ctx.font = (weight || 700) + ' ' + size + 'px ' + (font || 'Fredoka') + ', sans-serif';
    ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }
  function box(x, y, w, h, fill, r, lw) { A.rr(ctx, x, y, w, h, r == null ? 14 : r, fill, lw == null ? 4 : lw); }
  function countsFooter(y) {
    ctx.fillStyle = DARK; ctx.fillRect(0, y, W, H - y);
    txt(C.diffs + ' CHANGES · ' + C.scenes + ' VILLAGES · ' + C.kinds + ' KINDS · ' + C.tools + ' TOOLS · ' + C.medals + ' MEDALS · ' + C.stars + ' STARS',
      W / 2, y + (H - y) / 2 + 1, 29, GOLD, 'center');
  }
  function topBar() {
    ctx.fillStyle = DARK; ctx.fillRect(0, 0, W, 62);
    box(10, 10, 42, 42, CREAM, 10, 3.5);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const dy of [-11, 0, 11]) { ctx.beginPath(); ctx.moveTo(20, 31 + dy); ctx.lineTo(42, 31 + dy); ctx.stroke(); }
    txt('TWIN TOADSTOOLS', 62, 32, 31, GOLD);
    txt('ONE VILLAGE IS LYING: spot the overnight changes!', 408, 24, 20, CREAM, 'left', 'Nunito', 900);
    txt('Click a change on EITHER village — rings mark both.', 408, 47, 16, '#f2ddae', 'left', 'Nunito', 800);
    txt('DAWN IN ' + mmss(S.timeLeft), 1268, 22, 25, S.timeLeft < 30 ? RED : '#ffb84d', 'right');
    txt('VILLAGE ' + (S.sceneIdx + 1) + ' of ' + C.scenes + ' · ' + scene().grove.name + '  ★★★', 1268, 47, 16, CREAM, 'right', 'Nunito', 900);
  }
  function leftColumn() {
    const x = 10, w = 168;
    txt('VILLAGE QUEUE', x + 2, 82, 17, INK, 'left', 'Nunito', 1000);
    for (let i = 0; i < 5; i++) {
      const idx = (S.sceneIdx - 1 + i + C.scenes) % C.scenes, y = 94 + i * 52, now = i === 1;
      box(x, y, w, 46, now ? CREAM : i === 0 ? '#8a6a4a' : '#4a3421', 12, 3.5);
      const sc = D.SCENES[idx];
      // mini cap icon
      ctx.save(); ctx.translate(x + 24, y + 27); ctx.scale(0.32, 0.32);
      A.drawElement(ctx, { type: 'mushroom', x: 0, y: 0, s: 1, color: sc.grove.accent, flip: 1, rot: 0, spots: idx % 3, visible: true });
      ctx.restore();
      txt(sc.name.toUpperCase().slice(0, 13), x + 46, y + 16, sc.name.length > 11 ? 12 : 14.5, now ? INK : CREAM, 'left', 'Nunito', 1000);
      txt(now ? S.found.size + '/' + sc.diffs.length + ' FOUND' : '★'.repeat(S.stars[idx] || (i === 0 ? 3 : 0)) || '10 CHANGES', x + 46, y + 34, 13, now ? '#c2571f' : GOLD, 'left', 'Nunito', 900);
      if (now) { box(x + w - 52, y - 10, 50, 22, GOLD, 11, 3); txt('NOW', x + w - 27, y + 1, 13, INK, 'center', 'Nunito', 1000); }
    }
    // dawn intent (enemy-intent analog)
    let y = 362;
    box(x, y, w, 74, DARK, 14, 4);
    txt('DAWN INTENT', x + 14, y + 18, 15, GOLD, 'left', 'Nunito', 1000);
    txt('☀ ' + mmss(S.timeLeft), x + 14, y + 46, 27, RED);
    txt('it escapes', x + 108, y + 48, 12, CREAM, 'left', 'Nunito', 800);
    // why + fix
    y = 446;
    box(x, y, w, 164, DARK, 14, 4);
    txt('WHY THE LAST', x + 14, y + 20, 16, GOLD, 'left', 'Nunito', 1000);
    txt('CLICK MISSED', x + 14, y + 40, 16, GOLD, 'left', 'Nunito', 1000);
    if (S.lastMiss) {
      txt('YOU CLICKED', x + 14, y + 66, 13, '#f2ddae', 'left', 'Nunito', 900);
      txt(S.lastMiss.what, x + 14, y + 86, 19, CREAM);
      txt('-25 PTS · DAWN -5s', x + 14, y + 108, 14, RED, 'left', 'Nunito', 1000);
      txt('FIX: ' + S.lastMiss.area, x + 14, y + 132, 15, '#8fe388', 'left', 'Nunito', 1000);
      txt(S.lastMiss.fix.split('—')[1] ? S.lastMiss.fix.split('—')[1].trim() : '', x + 14, y + 150, 11.5, '#8fe388', 'left', 'Nunito', 900);
    } else {
      txt('NO MISSES YET', x + 14, y + 80, 18, '#8fe388');
      txt('Clean eyes. Keep going.', x + 14, y + 108, 13, CREAM, 'left', 'Nunito', 800);
    }
  }
  function rings(px) {
    for (const d of scene().diffs) {
      if (!S.found.has(d.n)) continue;
      ctx.beginPath(); ctx.arc(px + d.x, PANEL.y + d.y, d.radius * 0.72, 0, Math.PI * 2);
      ctx.strokeStyle = '#e83e2e'; ctx.lineWidth = 6; ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
      A.circ(ctx, px + d.x + d.radius * 0.62, PANEL.y + d.y - d.radius * 0.62, 15, '#e83e2e', 3.5);
      txt(String(d.n), px + d.x + d.radius * 0.62, PANEL.y + d.y - d.radius * 0.62 + 1, 17, '#ffffff', 'center');
    }
    const now = performance.now();
    if (S.hintDiff && now < S.hintUntil) {
      const d = S.hintDiff, r = d.radius * (0.8 + 0.18 * Math.sin(now / 160));
      ctx.beginPath(); ctx.arc(px + d.x, PANEL.y + d.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = GOLD; ctx.lineWidth = 7; ctx.setLineDash([12, 9]); ctx.stroke(); ctx.setLineDash([]);
    }
    if (now < S.sporeUntil) for (const d of scene().diffs) {
      if (S.found.has(d.n) || !['recolored', 'restriped'].includes(d.kind)) continue;
      ctx.beginPath(); ctx.arc(px + d.x, PANEL.y + d.y, d.radius * 0.8, 0, Math.PI * 2);
      ctx.strokeStyle = '#c792ff'; ctx.lineWidth = 6; ctx.stroke();
    }
    if (S.flashQuad && now < S.flashUntil) {
      const q = S.flashQuad;
      ctx.fillStyle = 'rgba(255,217,77,.28)';
      ctx.fillRect(px + (q % 2) * PANEL.w / 2, PANEL.y + Math.floor(q / 2) * PANEL.h / 2, PANEL.w / 2, PANEL.h / 2);
    }
  }
  function twins() {
    A.drawVillage(ctx, scene(), 'left', PANEL.lx, PANEL.y, PANEL.w, PANEL.h);
    A.drawVillage(ctx, scene(), 'right', PANEL.rx, PANEL.y, PANEL.w, PANEL.h);
    rings(PANEL.lx); rings(PANEL.rx);
    box(PANEL.lx + 12, PANEL.y + 12, 150, 38, CREAM, 12, 4);
    txt('YESTERDAY', PANEL.lx + 87, PANEL.y + 32, 21, INK, 'center');
    box(PANEL.rx + PANEL.w - 186, PANEL.y + 12, 174, 38, RED, 12, 4);
    txt('THIS MORNING', PANEL.rx + PANEL.w - 99, PANEL.y + 32, 21, '#ffffff', 'center');
    // VS badge between panels
    A.circ(ctx, PANEL.lx + PANEL.w + 4, PANEL.y + 270, 27, GOLD, 4.5);
    txt('VS', PANEL.lx + PANEL.w + 4, PANEL.y + 271, 21, INK, 'center');
  }
  function rightPanel() {
    const x = 1010, w = 260, y = PANEL.y;
    box(x, y, w, PANEL.h, DARK, 16, 4);
    if (S.won) {
      txt('PROOF COMPLETE', x + 18, y + 30, 17, GOLD, 'left', 'Nunito', 1000);
      txt('ALL ' + scene().diffs.length + ' CHANGES', x + 18, y + 62, 30, CREAM);
      let cy = y + 96;
      for (const d of scene().diffs) {
        A.circ(ctx, x + 26, cy, 13, '#e83e2e', 3);
        txt(String(d.n), x + 26, cy + 1, 14, '#fff', 'center');
        txt(d.label, x + 48, cy + 1, 15.5, CREAM, 'left', 'Nunito', 900);
        cy += 34;
      }
      box(x + 18, cy + 6, w - 36, 62, GREEN, 14, 4);
      txt('IMPOSTOR 100%', x + w / 2, cy + 30, 27, INK, 'center');
      txt('exposed before dawn', x + w / 2, cy + 54, 14, INK, 'center', 'Nunito', 900);
      return;
    }
    txt('FORECAST', x + 18, y + 28, 17, GOLD, 'left', 'Nunito', 1000);
    txt('IMPOSTOR', x + 18, y + 60, 34, CREAM);
    box(x + 18, y + 82, 118, 84, pct() >= 50 ? '#2e7d32' : '#8a5a1f', 14, 4);
    txt(pct() + '%', x + 77, y + 116, 44, '#ffffff', 'center');
    txt('PROVEN', x + 77, y + 148, 14, '#ffffff', 'center', 'Nunito', 1000);
    box(x + 146, y + 82, 96, 84, '#4a3421', 14, 4);
    txt(S.found.size + '/' + scene().diffs.length, x + 194, y + 116, 38, GOLD, 'center');
    txt('FOUND', x + 194, y + 148, 14, CREAM, 'center', 'Nunito', 1000);
    // meter
    box(x + 18, y + 180, w - 36, 26, '#4a3421', 13, 3.5);
    if (pct() > 0) box(x + 18, y + 180, Math.max(26, (w - 36) * pct() / 100), 26, GREEN, 13, 3.5);
    txt('TO FIND', x + 18, y + 232, 15, GOLD, 'left', 'Nunito', 1000);
    const left = scene().diffs.filter(d => !S.found.has(d.n));
    txt(left.length + ' CHANGES LEFT', x + 18, y + 258, 24, CREAM);
    txt(left.map(d => d.kind.toUpperCase()).slice(0, 2).join(' · ') || '—', x + 18, y + 284, 14, '#f2ddae', 'left', 'Nunito', 900);
    box(x + 18, y + 304, w - 36, 72, '#3d2a12', 14, 3.5);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x + 18, y + 304, w - 36, 72, 14); ctx.stroke();
    txt('COMBO x' + Math.max(1, S.combo) + ': NEXT FIND', x + 34, y + 328, 17, GOLD, 'left', 'Nunito', 1000);
    txt('+' + (100 + S.combo * 25) + ' PTS', x + 34, y + 356, 26, CREAM);
    txt('CHAIN IF YOU FINISH', x + 18, y + 394, 15, GOLD, 'left', 'Nunito', 1000);
    const chain = ['→ IMPOSTOR EXPOSED', '→ 3 STARS BEFORE DAWN', '→ NEXT VILLAGE UNLOCKS'];
    chain.forEach((s, i) => txt(s, x + 18, y + 420 + i * 25, 16, i === 2 ? '#8fe388' : CREAM, 'left', 'Nunito', 900));
    box(x + 18, y + 524 - 36, w - 36, 40, GOLD, 12, 4);
    txt('◎ HINT (H)', x + w / 2, y + 508, 20, INK, 'center');
  }
  function bottomBar() {
    const y = 620;
    box(10, y, 252, 118, DARK, 14, 4);
    txt(scene().name.toUpperCase(), 26, y + 28, 23, CREAM);
    txt('SCORE ' + S.score + ' · WRONG ' + S.wrong, 26, y + 58, 16, GOLD, 'left', 'Nunito', 1000);
    txt(S.won ? 'Village saved. Press N.' : 'Click a change on either twin', 26, y + 86, 14.5, '#f2ddae', 'left', 'Nunito', 800);
    D.TOOLS.forEach((t, i) => {
      const x = 272 + i * 94, charges = S.charges[t.id];
      box(x, y, 86, 118, charges > 0 ? CREAM : '#9a8a76', 14, 4);
      txt(t.icon, x + 43, y + 34, 36, charges > 0 ? '#c2571f' : '#6b5a44', 'center');
      txt(t.label.replace('DAWN FREEZE','FREEZE').replace('VILLAGE LIST','LIST').replace('SPORE DUST','SPORE').replace('MOON DIAL','MOON').replace('SOFT STEP','SOFT').replace('GOLD CAP','GOLD'), x + 43, y + 70, 14, INK, 'center', 'Nunito', 1000);
      A.circ(ctx, x + 16, y + 16, 12, INK, 2.5); txt(String(i + 1), x + 16, y + 17, 13, '#fff', 'center');
      txt('x' + charges, x + 43, y + 96, 19, charges > 0 ? '#2e7d32' : '#6b5a44', 'center');
    });
    box(1036, y, 234, 118, S.won ? GREEN : '#5a7d4a', 16, 4.5);
    txt(S.won ? 'NEXT VILLAGE' : 'DAWN ' + mmss(S.timeLeft), 1153, y + 46, 27, S.won ? INK : CREAM, 'center');
    txt(S.won ? 'N' : 'beat the sunrise', 1153, y + 82, 15, S.won ? INK : '#eaf7e0', 'center', 'Nunito', 900);
  }
  function payoffBanner() {
    ctx.save();
    ctx.translate(594, 150); ctx.rotate(-0.02);
    ctx.font = '700 84px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.strokeText('ALL 10 FOUND!', 0, 0);
    ctx.fillStyle = GOLD; ctx.fillText('ALL 10 FOUND!', 0, 0);
    ctx.font = '700 34px Fredoka, sans-serif'; ctx.lineWidth = 9; ctx.strokeText('IMPOSTOR EXPOSED · ★★★', 0, 58);
    ctx.fillStyle = '#ffffff'; ctx.fillText('IMPOSTOR EXPOSED · ★★★', 0, 58);
    ctx.restore();
    // confetti
    const cols = [RED, GOLD, GREEN, '#4f6fd8', '#e04f7e'];
    for (let i = 0; i < 70; i++) {
      ctx.save(); ctx.translate(200 + (i * 149) % 790, 90 + (i * 83) % 470); ctx.rotate(i * 1.7);
      ctx.fillStyle = cols[i % 5]; ctx.fillRect(-7, -3, 14, 6); ctx.restore();
    }
    ctx.save(); ctx.translate(PANEL.rx + 202, PANEL.y + 486); ctx.rotate(-0.14);
    ctx.strokeStyle = '#e83e2e'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-122, -29, 244, 58, 12); ctx.stroke();
    txt('IMPOSTOR', 0, 2, 38, '#e83e2e', 'center'); ctx.restore();
  }
  function drawPlay() {
    ctx.fillStyle = '#79b95e'; ctx.fillRect(0, 0, W, H);
    topBar(); leftColumn(); twins(); rightPanel(); bottomBar(); countsFooter(750);
    if (S.won) payoffBanner();
    if (S.lost) {
      ctx.fillStyle = 'rgba(46,28,14,.55)'; ctx.fillRect(0, 62, W, 688);
      txt('DAWN BROKE — IT ESCAPED', W / 2, 360, 64, GOLD, 'center');
      txt('Press R to hunt this village again', W / 2, 420, 26, CREAM, 'center', 'Nunito', 900);
    }
    if (S.toast && performance.now() < S.toastUntil) {
      box(390, 566, 500, 44, DARK, 14, 4);
      txt(S.toast, 640, 589, 19, GOLD, 'center', 'Nunito', 1000);
    }
  }

  // ---------- codex ----------
  function sampleFor(kind) {
    const type = D.COMPAT[kind][0];
    const base = { id: 's', type, x: 0, y: 0, s: 0.46, color: '#e85d4f', flip: 1, rot: 0, open: false, lit: true, spots: 0, visible: true, shadow: false, hat: false, doubled: false };
    if (type === 'frog') base.color = '#69c24f';
    if (type === 'flower') base.color = '#e04f7e';
    if (type === 'lantern') base.color = '#ffb84d';
    if (type === 'sign' || type === 'barrel') base.color = '#c98d54';
    const left = Object.assign({}, base), right = D.applyKind(base, kind);
    if (kind === 'appeared') left.visible = false;
    if (kind === 'moved') right.x = 16;
    return { left, right };
  }
  function drawCodex() {
    ctx.fillStyle = '#79b95e'; ctx.fillRect(0, 0, W, H);
    box(14, 12, W - 28, H - 24, '#fdf3d8', 22, 5);
    const tabs = ['CODEX', 'THE 14 KINDS', 'TOOLS', 'THE GROVES', 'MEDALS', 'DAWN RULES'];
    tabs.forEach((t, i) => {
      const x = 34 + i * 188;
      box(x, 30, 176, 44, i === 1 ? GOLD : CREAM, 14, 3.5);
      A.circ(ctx, x + 26, 52, 14, INK, 2.5); txt(String(i + 1), x + 26, 53, 15, '#fff', 'center');
      txt(t, x + 48, 53, 17, INK, 'left', 'Nunito', 1000);
    });
    box(1168, 30, 82, 44, CREAM, 14, 3.5); txt('CLOSE', 1209, 53, 16, INK, 'center', 'Nunito', 1000);
    txt(C.diffs + ' CHANGES', 40, 122, 62, '#a03d1f');
    txt(C.kinds + ' KINDS OF LIE', 1240, 122, 62, '#a03d1f', 'right');
    // 14 kind cards, 7 x 2, before -> after
    D.KINDS.forEach((k, i) => {
      const col = i % 7, row = Math.floor(i / 7);
      const x = 34 + col * 174, y = 158 + row * 196, w = 162, h = 182;
      box(x, y, w, h, i % 2 ? '#e3f2d8' : '#fdeeda', 16, 4);
      const { left, right } = sampleFor(k.id);
      ctx.save(); ctx.beginPath(); ctx.roundRect(x + 6, y + 6, w - 12, 118, 12); ctx.clip();
      ctx.fillStyle = '#cfecc0'; ctx.fillRect(x + 6, y + 6, w - 12, 118);
      ctx.translate(x + 40, y + 76); A.drawElement(ctx, left); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.roundRect(x + 6, y + 6, w - 12, 118, 12); ctx.clip();
      ctx.translate(x + 120, y + 76); A.drawElement(ctx, right); ctx.restore();
      txt('→', x + w / 2, y + 66, 30, '#c2571f', 'center');
      txt(k.label, x + w / 2, y + 146, 19, INK, 'center');
      txt(k.blurb, x + w / 2, y + 168, 10, '#6b4a2a', 'center', 'Nunito', 800);
    });
    // tools row
    txt(C.tools + ' TOOLS', 40, 578, 26, INK);
    D.TOOLS.forEach((t, i) => {
      const x = 170 + i * 134;
      box(x, 552, 124, 64, CREAM, 14, 3.5);
      txt(t.icon, x + 28, 585, 32, '#c2571f', 'center');
      txt(t.label.replace('DAWN FREEZE','FREEZE').replace('VILLAGE LIST','LIST').replace('SPORE DUST','SPORE').replace('MOON DIAL','MOON').replace('SOFT STEP','SOFT').replace('GOLD CAP','GOLD'), x + 50, 576, 13, INK, 'left', 'Nunito', 1000);
      txt('x' + t.charges, x + 50, 598, 15, '#2e7d32', 'left', 'Nunito', 1000);
    });
    box(34, 628, W - 68, 88, DARK, 16, 4);
    txt('THE RULE', 56, 648, 17, GOLD, 'left', 'Nunito', 1000);
    txt('Yesterday on the left, this morning on the right. Click any change on either village —', 56, 682, 18, CREAM, 'left', 'Nunito', 800);
    txt('a numbered ring marks BOTH twins, the IMPOSTOR meter climbs, and dawn keeps coming.', 56, 704, 18, '#f2ddae', 'left', 'Nunito', 800);
    txt(C.diffs + ' CHANGES · ' + C.scenes + ' VILLAGES · ' + C.groves + ' GROVES · ' + C.kinds + ' KINDS · ' + C.tools + ' TOOLS · ' + C.medals + ' MEDALS · ' + C.stars + ' STARS',
      W / 2, 748, 20, '#a03d1f', 'center', 'Nunito', 1000);
  }

  // ---------- campaign ----------
  function drawCampaign() {
    ctx.fillStyle = '#c9d4f5'; ctx.fillRect(0, 0, W, H);
    // mini twins top-left
    A.drawVillage(ctx, scene(), 'left', 16, 16, 330, 441);
    A.drawVillage(ctx, scene(), 'right', 356, 16, 330, 441);
    ctx.save(); ctx.translate(181, 16); ctx.scale(330 / 404, 441 / 540); ctx.translate(-PANEL.lx, -PANEL.y);
    // rings in mini coords (reuse by translating panel origin to 0,0 trick is messy; draw simple)
    ctx.restore();
    box(28, 28, 132, 34, CREAM, 11, 3.5); txt('YESTERDAY', 94, 46, 18, INK, 'center');
    box(520, 28, 154, 34, RED, 11, 3.5); txt('THIS MORNING', 597, 46, 18, '#fff', 'center');
    // grid bottom-left
    box(16, 472, 670, 312, DARK, 18, 4.5);
    txt(C.scenes + ' of ' + C.scenes + ' VILLAGES', 36, 502, 22, GOLD);
    txt(C.diffs + ' of ' + C.diffs + ' CHANGES', 380, 502, 22, GOLD, 'center');
    txt('★ ' + C.stars + ' of ' + C.stars, 666, 502, 22, GOLD, 'right');
    D.GROVES.forEach((g, gi) => {
      const y = 532 + gi * 41;
      txt(g.name, 36, y + 14, 14, CREAM, 'left', 'Nunito', 1000);
      for (let i = 0; i < 6; i++) {
        const n = gi * 6 + i + 1, x = 196 + i * 80;
        box(x, y, 70, 34, g.accent, 10, 3);
        txt(String(n), x + 35, y + 11, 16, '#fff', 'center');
        txt('★★★', x + 35, y + 26, 11, GOLD, 'center');
      }
    });
    // cream stat panel right
    box(706, 16, 558, 768, '#fdf3d8', 22, 5);
    txt('CAMPAIGN WON', 985, 76, 64, '#2e7d32', 'center');
    txt('EVERY IMPOSTOR EXPOSED BEFORE DAWN', 985, 122, 19, INK, 'center', 'Nunito', 1000);
    txt('★★★', 985, 162, 52, GOLD, 'center');
    const stats = [[C.scenes + '/' + C.scenes, 'VILLAGES SAVED'], [C.diffs + '/' + C.diffs, 'CHANGES FOUND'], [String(C.stars), 'STARS of ' + C.stars], [String(C.medals), 'MEDALS EARNED']];
    stats.forEach(([big, small], i) => {
      const x = 736 + (i % 2) * 262, y = 198 + Math.floor(i / 2) * 132;
      box(x, y, 248, 116, DARK, 18, 4);
      txt(big, x + 124, y + 46, 56, GOLD, 'center');
      txt(small, x + 124, y + 90, 17, CREAM, 'center', 'Nunito', 1000);
    });
    txt('PICK A CAP PAINT · IT STAYS ON YOUR SNAIL', 985, 492, 18, INK, 'center', 'Nunito', 1000);
    [['POPPY DOTS', RED, 'SNAIL +1 HINT'], ['EMBER SWIRL', '#f08a2e', 'FROG +25 PTS'], ['GOLD SPOTS', GOLD, 'CAP +5s DAWN']].forEach(([name, col, perk], i) => {
      const x = 736 + i * 176;
      box(x, 516, 164, 118, CREAM, 16, 4);
      A.circ(ctx, x + 82, 556, 26, col, 4); txt('◎', x + 82, 557, 30, '#fff', 'center');
      txt(name, x + 82, 598, 16, INK, 'center', 'Nunito', 1000);
      txt(perk, x + 82, 620, 13, '#6b4a2a', 'center', 'Nunito', 900);
    });
    box(736, 660, 300, 76, GOLD, 16, 4.5); txt('PLAY AGAIN', 886, 699, 30, INK, 'center');
    box(1052, 660, 182, 76, CREAM, 16, 4); txt('VILLAGES', 1143, 699, 24, INK, 'center');
  }

  function draw() {
    if (S.screen === 'codex') drawCodex();
    else if (S.screen === 'campaign') drawCampaign();
    else drawPlay();
  }

  // ---------- engine ----------
  function toast(msg) { S.toast = msg; S.toastUntil = performance.now() + 2600; }
  function useTool(i) {
    const t = D.TOOLS[i];
    if (!t || S.charges[t.id] <= 0 || S.won || S.lost) return;
    const hidden = scene().diffs.filter(d => !S.found.has(d.n));
    S.charges[t.id]--;
    const now = performance.now();
    if (t.id === 'loupe' && hidden.length) { S.hintDiff = hidden[Math.floor(Math.random() * hidden.length)]; S.hintUntil = now + 4000; toast('LOUPE: one change is ringed in gold'); }
    else if (t.id === 'fireflies' && hidden.length) { const d = hidden[0]; S.flashQuad = (d.x > 202 ? 1 : 0) + (d.y > 270 ? 2 : 0); S.flashUntil = now + 3500; toast('FIREFLIES gather over one quarter'); }
    else if (t.id === 'spore') { S.sporeUntil = now + 4000; toast('SPORE DUST glows on repainted changes'); }
    else if (t.id === 'moon') { S.timeLeft += 20; toast('MOON DIAL: dawn wound back 20s'); }
    else if (t.id === 'soft') { S.forgive += 3; toast('SOFT STEP: next 3 misses forgiven'); }
    else if (t.id === 'goldcap') { S.doubleUntil = now + 20000; toast('GOLD CAP: double score for 20s'); }
    else if (t.id === 'list') { toast('STILL HIDING: ' + hidden.map(d => d.kind.toUpperCase()).join(' · ')); }
    else if (t.id === 'freeze') { S.freezeUntil = now + 15000; toast('DAWN FROZEN for 15s'); }
    draw();
  }
  function clickVillage(px, py) {
    if (S.won || S.lost) return;
    const localX = px < PANEL.rx ? px - PANEL.lx : px - PANEL.rx;
    const localY = py - PANEL.y;
    let best = null, bestDist = 1e9;
    for (const d of scene().diffs) {
      if (S.found.has(d.n)) continue;
      const dist = Math.hypot(localX - d.x, localY - d.y);
      if (dist < d.radius && dist < bestDist) { best = d; bestDist = dist; }
    }
    if (best) {
      S.found.add(best.n); S.combo++;
      const pts = (100 + (S.combo - 1) * 25) * (performance.now() < S.doubleUntil ? 2 : 1);
      S.score += pts;
      toast(best.label + '  +' + pts);
      if (S.found.size === scene().diffs.length) {
        S.won = true;
        const stars = S.timeLeft > 60 && S.wrong === 0 ? 3 : S.timeLeft > 25 ? 2 : 1;
        S.stars[S.sceneIdx] = Math.max(S.stars[S.sceneIdx] || 0, stars);
        S.totalScore += S.score; save();
      }
    } else {
      // nearest element name for the WHY box
      let near = null, nd = 1e9;
      for (const e of scene().left) { const dist = Math.hypot(localX - e.x, localY - e.y); if (dist < nd) { nd = dist; near = e; } }
      const hidden = scene().diffs.filter(d => !S.found.has(d.n));
      const target = hidden[0];
      S.combo = 0;
      if (S.forgive > 0) { S.forgive--; toast('SOFT STEP forgave that click'); }
      else { S.wrong++; S.score = Math.max(0, S.score - 25); S.timeLeft -= 5; }
      S.lastMiss = {
        what: 'THE ' + (near ? near.type.toUpperCase() : 'GRASS'),
        area: target ? (target.y < 270 ? 'TOP HALF' : 'BOTTOM HALF') + ' · ' + (target.x < 202 ? 'LEFT SIDE' : 'RIGHT SIDE') : 'NOWHERE',
        fix: '— CAPS AND EYES LIE FIRST',
      };
    }
    draw();
  }
  canvas.addEventListener('click', ev => {
    const r = canvas.getBoundingClientRect();
    const px = (ev.clientX - r.left) * W / r.width, py = (ev.clientY - r.top) * H / r.height;
    if (S.screen !== 'play') { S.screen = 'play'; draw(); return; }
    if (py >= PANEL.y && py <= PANEL.y + PANEL.h && ((px >= PANEL.lx && px <= PANEL.lx + PANEL.w) || (px >= PANEL.rx && px <= PANEL.rx + PANEL.w))) clickVillage(px, py);
    else if (py >= 620 && py <= 738 && px >= 272 && px < 272 + 8 * 94) useTool(Math.floor((px - 272) / 94));
    else if (S.won && px >= 1036 && py >= 620) { loadScene(S.sceneIdx + 1, 0); S.score = 0; S.timeLeft = scene().par; draw(); }
  });
  window.addEventListener('keydown', ev => {
    const k = ev.key.toLowerCase();
    if (k >= '1' && k <= '8') useTool(Number(k) - 1);
    else if (k === 'h') useTool(0);
    else if (k === 'c') { S.screen = S.screen === 'codex' ? 'play' : 'codex'; draw(); }
    else if (k === 'm') { S.screen = S.screen === 'campaign' ? 'play' : 'campaign'; draw(); }
    else if (k === 'r') { loadScene(S.sceneIdx, 0); S.score = 0; draw(); }
    else if (k === 'n' && S.won) { loadScene(S.sceneIdx + 1, 0); S.score = 0; draw(); }
    else if (k === 'escape') { S.screen = 'play'; draw(); }
  });

  let last = performance.now();
  function tick(now) {
    const dt = (now - last) / 1000; last = now;
    if (!shot && S.screen === 'play' && !S.won && !S.lost && now > S.freezeUntil) {
      S.timeLeft -= dt;
      if (S.timeLeft <= 0) { S.timeLeft = 0; S.lost = true; }
      draw();
    } else if (S.hintDiff || S.toast) draw();
    requestAnimationFrame(tick);
  }
  // redraw once fonts arrive so poster renders never show fallback type
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  draw();
  requestAnimationFrame(tick);
  window.TwinGame = { state: S, counts: C, loadScene, useTool, clickVillage };
})();
