// TWIN TOADSTOOLS art — pastel iso-ish village, thick dark-brown outline,
// giant eyed subjects. Every element type draws from its descriptor, so a
// registered change (recolor/grow/flip/...) really changes the picture.
(function (root) {
  'use strict';
  const INK = '#3a2415';
  function outline(ctx, w) { ctx.strokeStyle = INK; ctx.lineWidth = w || 4; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }
  function ell(ctx, x, y, rx, ry, fill, lw) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } outline(ctx, lw); ctx.stroke(); }
  function circ(ctx, x, y, r, fill, lw) { ell(ctx, x, y, r, r, fill, lw); }
  function rr(ctx, x, y, w, h, r, fill, lw) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } outline(ctx, lw); ctx.stroke(); }
  function eyes(ctx, x, y, gap, r, happy) {
    for (const s of [-1, 1]) {
      circ(ctx, x + s * gap, y, r, '#ffffff', 3);
      circ(ctx, x + s * gap + r * 0.25, y + r * 0.15, r * 0.48, INK, 1);
      circ(ctx, x + s * gap + r * 0.45, y - r * 0.1, r * 0.16, '#ffffff', 1);
    }
    ctx.beginPath(); ctx.arc(x, y + r * 1.15, r * 0.85, happy ? 0.15 * Math.PI : 0.2 * Math.PI, 0.85 * Math.PI); outline(ctx, 3.5); ctx.stroke();
    ell(ctx, x - gap - r * 1.15, y + r * 1.1, r * 0.75, r * 0.45, 'rgba(244,130,130,.75)', 1);
    ell(ctx, x + gap + r * 1.15, y + r * 1.1, r * 0.75, r * 0.45, 'rgba(244,130,130,.75)', 1);
  }
  function spots(ctx, x, y, w, pattern, color) {
    const sets = [[[-0.55, -0.25, 9], [0.1, -0.5, 12], [0.6, -0.2, 8]],
                  [[-0.3, -0.45, 7], [0.45, -0.4, 7], [-0.65, -0.05, 6], [0.15, -0.1, 6], [0.7, 0.02, 5]],
                  [[0, -0.35, 15], [-0.62, -0.1, 6], [0.62, -0.1, 6]]];
    for (const [dx, dy, r] of sets[pattern % 3]) circ(ctx, x + dx * w, y + dy * w * 0.62, r, color || '#fff6e8', 2.5);
  }
  function hat(ctx, x, y, s) {
    ctx.beginPath(); ctx.moveTo(x - 20 * s, y); ctx.lineTo(x, y - 52 * s); ctx.lineTo(x + 20 * s, y); ctx.closePath();
    ctx.fillStyle = '#ffd94d'; ctx.fill(); outline(ctx, 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 13 * s, y - 17 * s); ctx.lineTo(x + 13 * s, y - 17 * s); outline(ctx, 6); ctx.strokeStyle = '#e04f7e'; ctx.stroke();
    circ(ctx, x, y - 54 * s, 8 * s, '#e04f7e', 3);
  }
  function capPath(ctx, x, y, w, h) {
    ctx.beginPath();
    ctx.moveTo(x - w, y);
    ctx.bezierCurveTo(x - w, y - h * 1.25, x - w * 0.45, y - h * 1.55, x, y - h * 1.55);
    ctx.bezierCurveTo(x + w * 0.45, y - h * 1.55, x + w, y - h * 1.25, x + w, y);
    ctx.bezierCurveTo(x + w * 0.5, y + h * 0.22, x - w * 0.5, y + h * 0.22, x - w, y);
    ctx.closePath();
  }

  const DRAW = {
    sun(ctx, e) {
      if (e.lit) { ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,217,77,.35)'; ctx.fill(); }
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 34, Math.sin(a) * 34); ctx.lineTo(Math.cos(a) * 46, Math.sin(a) * 46); outline(ctx, 5); ctx.strokeStyle = e.lit ? '#f0a82e' : '#9aa5ad'; ctx.stroke(); }
      circ(ctx, 0, 0, 32, e.lit ? '#ffd94d' : '#c9d2d8', 4);
      eyes(ctx, 0, -3, 11, 6.5, e.lit);
    },
    cloud(ctx, e) {
      ctx.fillStyle = '#ffffff';
      for (const [x, y, r] of [[-30, 6, 22], [0, -8, 30], [32, 6, 24], [0, 10, 28]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(0, 8, 52, 24, 0, 0, Math.PI * 2); outline(ctx, 4); ctx.stroke();
      eyes(ctx, 0, 2, 12, 6, true);
    },
    bird(ctx, e) {
      ell(ctx, 0, 0, 30, 21, e.color, 4);
      circ(ctx, 24, -14, 15, e.color, 4);
      ctx.beginPath(); ctx.moveTo(37, -14); ctx.lineTo(54, -9); ctx.lineTo(37, -4); ctx.closePath(); ctx.fillStyle = '#ffb84d'; ctx.fill(); outline(ctx, 3.5); ctx.stroke();
      ell(ctx, -6, 2, 17, 11, 'rgba(255,255,255,.55)', 3);
      circ(ctx, 28, -17, 6, '#ffffff', 2.5); circ(ctx, 30, -16, 3, INK, 1);
      ctx.beginPath(); ctx.moveTo(-28, -4); ctx.lineTo(-50, -18); ctx.lineTo(-44, 4); ctx.closePath(); ctx.fillStyle = e.color; ctx.fill(); outline(ctx, 3.5); ctx.stroke();
    },
    tree(ctx, e) {
      rr(ctx, -9, 18, 18, 62, 7, '#8a5a34', 4);
      for (const [x, y, r] of [[-34, -6, 34], [34, -6, 34], [0, -42, 42], [0, 4, 40]]) circ(ctx, x, y, r, e.color, 4);
      for (const [x, y] of [[-30, -34], [26, -52], [8, -8], [-8, -66]]) circ(ctx, x, y, 7, '#e85d4f', 3);
      eyes(ctx, 0, -18, 13, 7.5, true);
    },
    house(ctx, e) {
      // stem body
      ctx.beginPath(); ctx.moveTo(-34, 78); ctx.bezierCurveTo(-38, 20, -30, -6, -24, -22); ctx.lineTo(24, -22); ctx.bezierCurveTo(30, -6, 38, 20, 34, 78); ctx.closePath();
      ctx.fillStyle = '#fff1d6'; ctx.fill(); outline(ctx, 4.5); ctx.stroke();
      // door (opened = swung wide, dark inside)
      if (e.open) { rr(ctx, -17, 22, 34, 56, 16, '#4a2c17', 4); ctx.save(); ctx.translate(17, 50); ctx.rotate(-0.5); rr(ctx, 0, -28, 26, 56, 12, '#b07a45', 4); ctx.restore(); }
      else { rr(ctx, -17, 22, 34, 56, 16, '#b07a45', 4); circ(ctx, 9, 52, 4.5, '#ffd94d', 2.5); }
      // window, lit or dark
      circ(ctx, 0, 2, 13, e.lit ? '#ffe98a' : '#5a6b7a', 4);
      ctx.beginPath(); ctx.moveTo(-13, 2); ctx.lineTo(13, 2); ctx.moveTo(0, -11); ctx.lineTo(0, 15); outline(ctx, 3); ctx.stroke();
      // giant cap
      capPath(ctx, 0, -18, 66, 46); ctx.fillStyle = e.color; ctx.fill(); outline(ctx, 5); ctx.stroke();
      spots(ctx, 0, -18, 58, e.spots);
      eyes(ctx, 0, -52, 15, 8, true);
    },
    mushroom(ctx, e) {
      ctx.beginPath(); ctx.moveTo(-16, 34); ctx.bezierCurveTo(-18, 8, -12, -4, -10, -12); ctx.lineTo(10, -12); ctx.bezierCurveTo(12, -4, 18, 8, 16, 34); ctx.closePath();
      ctx.fillStyle = '#fff1d6'; ctx.fill(); outline(ctx, 4); ctx.stroke();
      capPath(ctx, 0, -10, 42, 30); ctx.fillStyle = e.color; ctx.fill(); outline(ctx, 4.5); ctx.stroke();
      spots(ctx, 0, -10, 36, e.spots);
      eyes(ctx, 0, 12, 9, 5.5, true);
    },
    well(ctx, e) {
      rr(ctx, -42, 6, 84, 44, 10, '#b9c4c9', 4.5);
      ctx.beginPath(); ctx.moveTo(-42, 20); ctx.lineTo(42, 20); ctx.moveTo(-14, 6); ctx.lineTo(-14, 50); ctx.moveTo(16, 6); ctx.lineTo(16, 50); outline(ctx, 3); ctx.stroke();
      ell(ctx, 0, 6, 42, 13, e.open ? '#2e5f7a' : '#7ec8e3', 4.5);
      rr(ctx, -48, -52, 10, 58, 4, '#8a5a34', 4); rr(ctx, 38, -52, 10, 58, 4, '#8a5a34', 4);
      ctx.beginPath(); ctx.moveTo(-56, -48); ctx.lineTo(0, -82); ctx.lineTo(56, -48); ctx.closePath(); ctx.fillStyle = '#e85d4f'; ctx.fill(); outline(ctx, 4.5); ctx.stroke();
      if (e.open) { ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(0, -2); outline(ctx, 3); ctx.stroke(); rr(ctx, -11, -4, 22, 18, 4, '#b07a45', 3.5); }
      eyes(ctx, 0, 34, 12, 6.5, true);
    },
    lantern(ctx, e) {
      rr(ctx, -4, -6, 8, 66, 3, '#6b4423', 3.5);
      if (e.lit) { ctx.beginPath(); ctx.arc(0, -26, 34, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,184,77,.4)'; ctx.fill(); }
      rr(ctx, -17, -48, 34, 42, 10, e.lit ? '#ffe98a' : '#8fa3ad', 4.5);
      ctx.beginPath(); ctx.moveTo(-22, -48); ctx.lineTo(0, -66); ctx.lineTo(22, -48); ctx.closePath(); ctx.fillStyle = '#e85d4f'; ctx.fill(); outline(ctx, 4); ctx.stroke();
      eyes(ctx, 0, -30, 8, 5, e.lit);
    },
    sign(ctx, e) {
      rr(ctx, -5, -18, 10, 58, 4, '#8a5a34', 4);
      ctx.beginPath(); ctx.moveTo(-44, -52); ctx.lineTo(30, -52); ctx.lineTo(48, -36); ctx.lineTo(30, -20); ctx.lineTo(-44, -20); ctx.closePath();
      ctx.fillStyle = e.color; ctx.fill(); outline(ctx, 4.5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-32, -36); ctx.lineTo(24, -36); outline(ctx, 5); ctx.strokeStyle = '#fff1d6'; ctx.stroke();
      eyes(ctx, -2, -36, 0.1, 0.1, true); // no-op keep signature
    },
    fence(ctx, e) {
      for (let i = 0; i < 5; i++) { const x = -64 + i * 32; ctx.beginPath(); ctx.moveTo(x - 9, 34); ctx.lineTo(x - 9, -22); ctx.lineTo(x, -34); ctx.lineTo(x + 9, -22); ctx.lineTo(x + 9, 34); ctx.closePath(); ctx.fillStyle = '#e8c890'; ctx.fill(); outline(ctx, 3.5); ctx.stroke(); }
      rr(ctx, -78, -12, 156, 11, 5, e.color, 3.5); rr(ctx, -78, 14, 156, 11, 5, e.color, 3.5);
    },
    barrel(ctx, e) {
      ctx.beginPath(); ctx.moveTo(-30, -34); ctx.bezierCurveTo(-40, 0, -40, 22, -30, 42); ctx.lineTo(30, 42); ctx.bezierCurveTo(40, 22, 40, 0, 30, -34); ctx.closePath();
      ctx.fillStyle = e.color; ctx.fill(); outline(ctx, 4.5); ctx.stroke();
      ell(ctx, 0, -34, 30, 10, e.open ? '#4a2c17' : '#d9a05f', 4);
      if (e.open) { ctx.save(); ctx.translate(30, -40); ctx.rotate(0.7); ell(ctx, 16, 0, 28, 9, '#d9a05f', 4); ctx.restore(); }
      ctx.beginPath(); ctx.moveTo(-37, -8); ctx.lineTo(37, -8); ctx.moveTo(-37, 20); ctx.lineTo(37, 20); outline(ctx, 6); ctx.strokeStyle = '#6b4423'; ctx.stroke();
      eyes(ctx, 0, 6, 11, 6.5, true);
    },
    snail(ctx, e) {
      ell(ctx, 6, 26, 58, 22, '#f7c873', 4.5);
      ctx.beginPath(); ctx.moveTo(38, 18); ctx.bezierCurveTo(52, -16, 58, -30, 66, -44); outline(ctx, 13); ctx.strokeStyle = '#f7c873'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(38, 18); ctx.bezierCurveTo(52, -16, 58, -30, 66, -44); outline(ctx, 13); ctx.globalAlpha = 0; ctx.stroke(); ctx.globalAlpha = 1;
      circ(ctx, 68, -48, 17, '#f7c873', 4);
      ctx.beginPath(); ctx.moveTo(60, -62); ctx.lineTo(52, -84); ctx.moveTo(74, -62); ctx.lineTo(80, -84); outline(ctx, 4); ctx.stroke();
      circ(ctx, 52, -86, 7, '#f7c873', 3.5); circ(ctx, 80, -86, 7, '#f7c873', 3.5);
      circ(ctx, 52, -86, 3, INK, 1); circ(ctx, 80, -86, 3, INK, 1);
      circ(ctx, -18, -12, 46, e.color, 5);
      ctx.beginPath(); ctx.arc(-18, -12, 32, 0, Math.PI * 2); outline(ctx, 4); ctx.stroke();
      ctx.beginPath(); ctx.arc(-18, -12, 18, 0, Math.PI * 2); outline(ctx, 4); ctx.stroke();
      spots(ctx, -18, -2, 40, e.spots);
      eyes(ctx, 68, -50, 8, 5, true);
    },
    frog(ctx, e) {
      ell(ctx, -34, 34, 24, 14, e.color, 4); ell(ctx, 34, 34, 24, 14, e.color, 4);
      ell(ctx, 0, 8, 48, 40, e.color, 5);
      ell(ctx, 0, 24, 28, 22, '#eaf7c8', 3.5);
      circ(ctx, -24, -34, 15, e.color, 4); circ(ctx, 24, -34, 15, e.color, 4);
      circ(ctx, -24, -36, 10, '#ffffff', 3); circ(ctx, 24, -36, 10, '#ffffff', 3);
      circ(ctx, -22, -34, 5, INK, 1); circ(ctx, 26, -34, 5, INK, 1);
      ctx.beginPath(); ctx.arc(0, -2, 22, 0.15 * Math.PI, 0.85 * Math.PI); outline(ctx, 4); ctx.stroke();
      ell(ctx, -36, 2, 10, 6, 'rgba(244,130,130,.8)', 1); ell(ctx, 36, 2, 10, 6, 'rgba(244,130,130,.8)', 1);
    },
    flower(ctx, e) {
      ctx.beginPath(); ctx.moveTo(0, 42); ctx.quadraticCurveTo(6, 16, 0, -6); outline(ctx, 6); ctx.strokeStyle = '#4e9e52'; ctx.stroke();
      ell(ctx, -14, 24, 15, 8, '#69c24f', 3.5);
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ell(ctx, Math.cos(a) * 20, -22 + Math.sin(a) * 20, 15, 15, e.color, 3.5); }
      circ(ctx, 0, -22, 15, '#ffd94d', 4);
      eyes(ctx, 0, -25, 6, 4, true);
    },
    stone(ctx, e) {
      ctx.beginPath(); ctx.moveTo(-36, 30); ctx.bezierCurveTo(-40, -8, -20, -34, 2, -36); ctx.bezierCurveTo(28, -38, 40, -10, 36, 30); ctx.closePath();
      ctx.fillStyle = e.color; ctx.fill(); outline(ctx, 4.5); ctx.stroke();
      ell(ctx, -12, -16, 14, 8, 'rgba(255,255,255,.55)', 1);
      eyes(ctx, 0, 2, 11, 6.5, true);
    },
    butterfly(ctx, e) {
      ell(ctx, -24, -10, 24, 17, e.color, 4); ell(ctx, 24, -10, 24, 17, e.color, 4);
      ell(ctx, -20, 14, 19, 14, '#f7a8c4', 4); ell(ctx, 20, 14, 19, 14, '#f7a8c4', 4);
      circ(ctx, -24, -12, 6, '#fff6e8', 2.5); circ(ctx, 24, -12, 6, '#fff6e8', 2.5);
      ell(ctx, 0, 2, 9, 26, '#6b4423', 4);
      circ(ctx, 0, -28, 11, '#6b4423', 4);
      eyes(ctx, 0, -30, 5, 3.5, true);
    },
    acorn(ctx, e) {
      ctx.beginPath(); ctx.moveTo(-24, -6); ctx.bezierCurveTo(-24, 26, -8, 42, 0, 48); ctx.bezierCurveTo(8, 42, 24, 26, 24, -6); ctx.closePath();
      ctx.fillStyle = '#e0a458'; ctx.fill(); outline(ctx, 4.5); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -8, 30, 15, 0, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fillStyle = e.color; ctx.fill(); outline(ctx, 4.5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(6, -34, 14, -36); outline(ctx, 5); ctx.stroke();
      eyes(ctx, 0, 14, 9, 5.5, true);
    },
  };

  function drawElement(ctx, e) {
    if (!e.visible) return;
    const drawOne = (dx, dy, sc) => {
      ctx.save();
      ctx.translate(e.x + dx, e.y + dy);
      ctx.rotate(e.rot || 0);
      ctx.scale((e.flip || 1) * e.s * sc, e.s * sc);
      if (e.shadow) ell(ctx, 34, 56, 68, 16, 'rgba(38,26,48,.5)', 1);
      DRAW[e.type](ctx, e);
      if (e.hat) hat(ctx, 0, e.type === 'house' ? -92 : e.type === 'snail' ? -66 : e.type === 'frog' ? -48 : -52, 1);
      ctx.restore();
    };
    drawOne(0, 0, 1);
    if (e.doubled) drawOne(52, 18, 0.72);
  }

  // One twin panel: sky, hills, iso-ish ground slab, path, pond, props.
  function drawVillage(ctx, scene, side, x, y, w, h) {
    const g = scene.grove;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.clip();
    ctx.translate(x, y); ctx.scale(w / 404, h / 540);
    const sky = ctx.createLinearGradient(0, 0, 0, 540);
    sky.addColorStop(0, g.sky); sky.addColorStop(0.55, '#eaf7e0'); sky.addColorStop(1, g.ground);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 404, 540);
    ctx.fillStyle = g.hill;
    ctx.beginPath(); ctx.ellipse(73, 215, 190, 78, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(343, 205, 180, 88, 0, Math.PI, Math.PI * 2); ctx.fill();
    outline(ctx, 3.5); ctx.stroke();
    ctx.fillStyle = g.ground; ctx.fillRect(0, 300, 404, 240);
    ctx.beginPath(); ctx.moveTo(178, 540); ctx.bezierCurveTo(160, 470, 240, 420, 202, 368); ctx.lineTo(232, 368); ctx.bezierCurveTo(262, 430, 220, 480, 238, 540); ctx.closePath();
    ctx.fillStyle = '#f2ddae'; ctx.fill(); outline(ctx, 3); ctx.stroke();
    ell(ctx, 352, 512, 66, 26, '#7ec8e3', 3.5);
    ell(ctx, 330, 508, 20, 8, '#69c24f', 3);
    ctx.strokeStyle = '#4e9e52'; ctx.lineWidth = 3;
    for (let i = 0; i < 26; i++) { const gx = 14 + (i * 67) % 376, gy = 330 + (i * 41) % 190; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 5, gy - 12); ctx.moveTo(gx + 6, gy); ctx.lineTo(gx + 10, gy - 13); ctx.stroke(); }
    const els = (side === 'left' ? scene.left : scene.right).slice().sort((a, b) => a.y - b.y);
    for (const e of els) drawElement(ctx, e);
    ctx.restore();
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); outline(ctx, 5); ctx.stroke();
  }

  root.TwinArt = { INK, outline, ell, circ, rr, eyes, drawElement, drawVillage };
})(typeof window !== 'undefined' ? window : globalThis);
