// TWINHARBOUR art — every toy-town object drawn as rich vector shapes:
// curved silhouettes, soft gradients, soft shadows and one consistent
// thick brown outline, champion-style. Objects stand on their base
// point (x, y), scaled by o.s, mirrored when o.flip is -1. No images:
// the whole town is code.

export const HEIGHT = {
  house: 120, lighthouse: 176, pine: 168, carousel: 136, windmill: 166,
  greenhouse: 108, stall: 98, sign: 96, bunting: 44, person: 74,
  boat: 66, cart: 72, barrow: 50, sled: 44, tree: 80, pineSmall: 86,
  appleTree: 80, crate: 36, barrel: 42, bollard: 36, lamp: 82,
  bench: 46, candy: 52, balloon: 92, seal: 44, crab: 36, duck: 42,
  cat: 48, dog: 48, penguin: 52, reindeer: 76, turtle: 30,
  bucket: 32, flower: 38, lifebuoy: 42, flag: 74, snowman: 92,
};
export const RADIUS = {
  house: 56, lighthouse: 50, pine: 56, carousel: 62, windmill: 54,
  greenhouse: 58, stall: 52, sign: 34, bunting: 44, person: 30,
  boat: 48, cart: 38, barrow: 38, sled: 38, tree: 38, pineSmall: 34,
  appleTree: 40, crate: 27, barrel: 25, bollard: 22, lamp: 27,
  bench: 34, candy: 27, balloon: 30, seal: 32, crab: 25, duck: 25,
  cat: 25, dog: 29, penguin: 27, reindeer: 34, turtle: 27,
  bucket: 23, flower: 23, lifebuoy: 25, flag: 27, snowman: 34,
};

const OUT = '#7a5636';           // v4: softer warm-brown outline
const LW = 2.6;                  // thinner, closer to the soft 3D reference

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function stroke(c, w = LW, col = OUT) {
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.lineWidth = w; c.strokeStyle = col; c.stroke();
}
function frr(c, x, y, w, h, r, fill, outline = true) {
  rr(c, x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (outline) stroke(c);
}
function circ(c, x, y, r, fill, outline = true) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); if (outline) stroke(c); }
}
function ell(c, x, y, rx, ry, fill, outline = true) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); if (outline) stroke(c); }
}
function poly(c, pts, fill, outline = true) {
  c.beginPath();
  pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); if (outline) stroke(c); }
}
function shade(hex, f) {
  if (!hex || hex[0] !== '#') return hex;
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) * f), g = Math.min(255, ((n >> 8) & 255) * f), b = Math.min(255, (n & 255) * f);
  return `rgb(${r|0},${g|0},${b|0})`;
}
// Vertical gradient between two shades of one colour.
function vg(c, y0, y1, hex, hi = 1.18, lo = 0.82) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, shade(hex, hi)); g.addColorStop(1, shade(hex, lo));
  return g;
}
// Radial gradient: lit top-left, shaded rim — the toy-plastic look.
function rg(c, x, y, r, hex) {
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.15, x, y, r * 1.05);
  g.addColorStop(0, shade(hex, 1.28)); g.addColorStop(0.65, hex); g.addColorStop(1, shade(hex, 0.8));
  return g;
}
function shadow(c, w) {
  // v4: wide, faint, layered — a soft contact shadow, not a stamp.
  c.beginPath(); c.ellipse(3, 4, w * 1.18, w * 0.3, 0, 0, Math.PI * 2);
  c.fillStyle = 'rgba(90,60,35,0.10)'; c.fill();
  c.beginPath(); c.ellipse(2, 3, w * 0.85, w * 0.21, 0, 0, Math.PI * 2);
  c.fillStyle = 'rgba(90,60,35,0.13)'; c.fill();
  c.beginPath(); c.ellipse(1, 2, w * 0.5, w * 0.13, 0, 0, Math.PI * 2);
  c.fillStyle = 'rgba(90,60,35,0.12)'; c.fill();
}
function eye(c, x, y, r = 2.6) {
  circ(c, x, y, r + 1.7, '#ffffff', false);
  circ(c, x, y + 0.4, r, '#2e2015', false);
  circ(c, x - r * 0.35, y - r * 0.35, r * 0.38, '#ffffff', false);
}

function house(c, o) {
  shadow(c, 52);
  // chimney behind the roof
  frr(c, 22, -112, 13, 30, 3, vg(c, -112, -82, '#c96a4b'));
  ell(c, 28.5, -112, 8, 3.6, '#e8b08a');
  circ(c, 34, -122, 5.5, 'rgba(255,255,255,0.85)', false);
  circ(c, 42, -130, 7.5, 'rgba(255,255,255,0.7)', false);
  // side wall (shaded) + front wall (gradient)
  poly(c, [[27, -60], [49, -73], [49, -12], [27, 0]], vg(c, -73, 0, shade(o.wall, 0.86)));
  frr(c, -37, -60, 64, 60, 4, vg(c, -60, 0, o.wall, 1.1, 0.9));
  // roof: side slope, front gable, ridge highlight, tile arcs
  poly(c, [[-5, -100], [20, -113], [54, -71], [34, -58]], vg(c, -113, -58, shade(o.roof, 0.84)));
  poly(c, [[-44, -58], [-5, -100], [34, -58]], vg(c, -100, -58, o.roof, 1.22, 0.88));
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-38, -62); c.lineTo(-5, -96); c.stroke();
  c.strokeStyle = 'rgba(60,30,15,0.22)'; c.lineWidth = 2.4;
  [-84, -74, -65].forEach(y => {
    const wdt = (y + 100) * 0.92;
    c.beginPath(); c.moveTo(-5 - wdt, y); c.quadraticCurveTo(-5, y + 5, -5 + wdt, y); c.stroke();
  });
  circ(c, -5, -102, 5, rg(c, -5, -102, 5, '#f2b01e'));
  if (o.snow) {
    // snow lying on both roof slopes, icicles at the eaves
    c.strokeStyle = '#ffffff'; c.lineCap = 'round';
    c.lineWidth = 8;
    c.beginPath(); c.moveTo(-42, -60); c.quadraticCurveTo(-24, -82, -6, -99); c.stroke();
    c.beginPath(); c.moveTo(-4, -99); c.quadraticCurveTo(16, -80, 32, -60); c.stroke();
    c.lineWidth = 5;
    c.beginPath(); c.moveTo(-44, -57); c.lineTo(34, -57); c.stroke();
    c.fillStyle = '#eaf6fd';
    [-34, -18, 2, 20].forEach(x => poly(c, [[x, -55], [x + 5, -55], [x + 2.5, -46]], '#eaf6fd', false));
  }
  // round attic window
  circ(c, -5, -74, 8, rg(c, -5, -74, 8, '#bfe3f2'));
  c.strokeStyle = OUT; c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(-13, -74); c.lineTo(3, -74); c.moveTo(-5, -82); c.lineTo(-5, -66); c.stroke();
  // door with arch, step and knob
  frr(c, -14, -36, 18, 36, 8, vg(c, -36, 0, '#9a6238'));
  circ(c, 0, -19, 2.4, '#f2b01e', false);
  ell(c, -5, 1.5, 15, 3.6, '#d9c49a');
  // windows with frames, cross bars, flower boxes
  [[-31, -50], [13, -50], [13, -27]].forEach(([x, y]) => {
    frr(c, x, y, 15, 17, 3, vg(c, y, y + 17, '#a8d8ee', 1.25, 0.85));
    c.strokeStyle = '#ffffff'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(x + 7.5, y + 2); c.lineTo(x + 7.5, y + 15);
    c.moveTo(x + 2, y + 8.5); c.lineTo(x + 13, y + 8.5); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(x + 3, y + 13); c.lineTo(x + 8, y + 4); c.stroke();
  });
  // pastel shutters + a window on the shaded side wall
  [[-35, -50], [28, -50]].forEach(([x, y]) => frr(c, x, y, 4.5, 17, 2, shade(o.roof, 1.25)));
  frr(c, 33, -44, 11, 14, 3, vg(c, -44, -30, '#a8d8ee', 1.2, 0.85));
  frr(c, 10, -11, 21, 7, 3, '#c96a4b');
  [-0, 7, 14].forEach(dx => circ(c, 14 + dx, -13, 3.6, ['#e2483d', '#f2b01e', '#e87ab0'][dx / 7 | 0], false));
  if (o.awning) {
    for (let i = 0; i < 5; i++) {
      poly(c, [[-40 + i * 15, -42], [-25 + i * 15, -42], [-21 + i * 15, -29], [-36 + i * 15, -29]],
        i % 2 ? vg(c, -42, -29, '#ffffff', 1, 0.88) : vg(c, -42, -29, '#e2483d'));
    }
    for (let i = 0; i < 5; i++) circ(c, -32 + i * 15, -28, 4.2, i % 2 ? '#ffffff' : '#e2483d', false);
  }
}

function lighthouse(c, o) {
  shadow(c, 46);
  // rocky base
  ell(c, 0, -2, 44, 14, vg(c, -16, 8, '#cbb9a0'));
  ell(c, -26, -6, 16, 9, vg(c, -15, 3, '#bfae94'));
  ell(c, 28, -5, 15, 8, vg(c, -13, 3, '#d8c8ac'));
  // tapered striped tower with cylindrical shading
  for (let i = 0; i < 5; i++) {
    const y = -6 - i * 27, w = 27 - i * 2.4;
    const base = i % 2 ? '#ffffff' : '#e2483d';
    const g = c.createLinearGradient(-w, 0, w, 0);
    g.addColorStop(0, shade(base, 0.78)); g.addColorStop(0.38, shade(base, 1.12));
    g.addColorStop(1, shade(base, 0.72));
    poly(c, [[-w, y], [w, y], [w - 2.4, y - 27], [-w + 2.4, y - 27]], g);
  }
  // little windows up the tower
  [-52, -104].forEach(y => {
    frr(c, -5, y, 10, 13, 4, vg(c, y, y + 13, '#ffe9a8'));
  });
  // gallery deck + railing
  ell(c, 0, -141, 24, 6.5, vg(c, -148, -135, '#5a4632'));
  c.strokeStyle = OUT; c.lineWidth = 2.4;
  for (let i = -3; i <= 3; i++) {
    c.beginPath(); c.moveTo(i * 6.4, -143); c.lineTo(i * 6.4, -152); c.stroke();
  }
  c.beginPath(); c.moveTo(-21, -152); c.quadraticCurveTo(0, -157, 21, -152); c.stroke();
  // lamp room with glow
  circ(c, 0, -160, 21, 'rgba(255,230,150,0.35)', false);
  frr(c, -13, -170, 26, 19, 4, vg(c, -170, -151, '#ffe9a8', 1.15, 0.85));
  c.strokeStyle = OUT; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(0, -170); c.lineTo(0, -151); c.stroke();
  circ(c, 0, -160, 5.5, rg(c, 0, -160, 5.5, '#fff3c4'), false);
  // domed cap — its colour is the classic tell
  c.beginPath();
  c.moveTo(-19, -169); c.quadraticCurveTo(-17, -190, 0, -192);
  c.quadraticCurveTo(17, -190, 19, -169); c.closePath();
  c.fillStyle = vg(c, -192, -169, o.c2, 1.25, 0.8); c.fill(); stroke(c);
  circ(c, 0, -195, 5, rg(c, 0, -195, 5, '#f2b01e'));
  // door
  frr(c, -8, -36, 16, 30, 7, vg(c, -36, -6, '#5a4632'));
  circ(c, 3, -21, 2.2, '#f2b01e', false);
}

function pine(c, o, big) {
  shadow(c, big ? 48 : 30);
  frr(c, -6, -18, 12, 18, 3, vg(c, -18, 0, '#8a5a34'));
  const tiers = big ? 4 : 3, base = big ? 52 : 32, top = big ? -146 : -80;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers, w = base * (1 - t * 0.6), y = -10 + (top + 10) * t;
    const hgt = big ? 52 : 38;
    const col = i % 2 ? '#3d9e68' : '#48b276';
    c.beginPath();
    c.moveTo(-w, y);
    c.quadraticCurveTo(-w * 0.55, y - hgt * 0.55, 0, y - hgt);
    c.quadraticCurveTo(w * 0.55, y - hgt * 0.55, w, y);
    c.quadraticCurveTo(0, y + 9, -w, y);
    c.closePath();
    c.fillStyle = vg(c, y - hgt, y, col, 1.22, 0.82); c.fill(); stroke(c);
    // snow dusting on each tier edge
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-w * 0.72, y - 3); c.quadraticCurveTo(0, y + 4, w * 0.72, y - 3); c.stroke();
  }
  if (big) {
    const cols = ['#e2483d', '#f2b01e', '#2f7fc4', '#e87ab0'];
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, rad = 34 - (i % 4) * 7, y = -36 - i * 6.6;
      circ(c, Math.cos(a) * rad * 0.82, y, 4.8, rg(c, Math.cos(a) * rad * 0.82, y, 4.8, cols[i % 4]), false);
    }
    // star topper — its colour is a classic tell
    c.save(); c.translate(0, top - 14);
    c.fillStyle = o.c2 === '#d84a35' ? vg(c, -18, 18, '#e2483d') : vg(c, -18, 18, '#f2b01e');
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? 8 : 18;
      const x = Math.cos(a) * rad, y = Math.sin(a) * rad;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath(); c.fill(); stroke(c);
    c.restore();
  }
}

function carousel(c, o) {
  shadow(c, 60);
  ell(c, 0, 0, 58, 15, vg(c, -15, 15, '#f6cfe0'));
  frr(c, -7, -94, 14, 94, 6, vg(c, -94, 0, '#c94f7c'));
  for (let i = 0; i < 8; i++) {
    const x = -52 + i * 14.5;
    poly(c, [[x, -84], [x + 14.5, -84], [0, -130]],
      i % 2 ? vg(c, -130, -84, '#ffffff', 1, 0.9) : vg(c, -130, -84, '#e87ab0'));
  }
  for (let i = 0; i < 8; i++) circ(c, -45 + i * 13, -82, 4.6, i % 2 ? '#ffffff' : '#e87ab0', false);
  circ(c, 0, -133, 7, rg(c, 0, -133, 7, '#f2b01e'));
  [-38, 0, 38].forEach((x, i) => {
    c.strokeStyle = '#b08a5a'; c.lineWidth = 3.6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, -84); c.lineTo(x, -28); c.stroke();
    const col = ['#ffffff', '#f2b01e', '#bfe3f2'][i];
    ell(c, x, -22, 15, 9.5, vg(c, -32, -12, col));
    circ(c, x + 13, -32, 7, rg(c, x + 13, -32, 7, col));
    eye(c, x + 15, -33, 1.7);
    poly(c, [[x - 13, -26], [x - 21, -36], [x - 8, -18]], shade(col === '#ffffff' ? '#e87ab0' : col, 0.9));
  });
}

function windmill(c, o) {
  shadow(c, 44);
  poly(c, [[-27, 0], [27, 0], [17, -98], [-17, -98]], vg(c, -98, 0, '#f7e3b8', 1.08, 0.88));
  poly(c, [[-22, -98], [22, -98], [0, -124]], vg(c, -124, -98, '#d84a35', 1.2, 0.85));
  frr(c, -9, -36, 18, 36, 8, vg(c, -36, 0, '#8a5a34'));
  frr(c, -7, -72, 14, 16, 3, vg(c, -72, -56, '#a8d8ee'));
  c.save(); c.translate(0, -110);
  for (let i = 0; i < 4; i++) {
    c.save(); c.rotate(i * Math.PI / 2 + 0.5);
    poly(c, [[0, 0], [11, -9], [11, -58], [0, -64]], vg(c, -64, 0, '#ffffff', 1, 0.88));
    c.restore();
  }
  circ(c, 0, 0, 7, rg(c, 0, 0, 7, '#8a5a34')); c.restore();
}

function greenhouse(c, o) {
  shadow(c, 58);
  frr(c, -52, -66, 104, 66, 7, 'rgba(190,235,225,0.8)');
  poly(c, [[-56, -66], [0, -104], [56, -66]], 'rgba(170,228,215,0.9)');
  c.strokeStyle = '#3f8a66'; c.lineWidth = 4;
  [-35, -12, 12, 35].forEach(x => {
    c.beginPath(); c.moveTo(x, -66); c.lineTo(x, 0); c.stroke();
  });
  c.beginPath(); c.moveTo(-52, -33); c.lineTo(52, -33); c.stroke();
  circ(c, -26, -22, 17, rg(c, -26, -22, 17, '#35a05a'));
  circ(c, 24, -18, 19, rg(c, 24, -18, 19, '#2e8b57'));
  circ(c, 0, -38, 14, rg(c, 0, -38, 14, '#57b96e'));
  circ(c, -26, -32, 4.5, '#e87ab0', false); circ(c, 28, -28, 4.5, '#f2b01e', false);
  circ(c, 2, -46, 4, '#e2483d', false);
  c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-40, -58); c.lineTo(-18, -88); c.stroke();
}

function stall(c, o) {
  shadow(c, 52);
  frr(c, -42, -36, 84, 36, 5, vg(c, -36, 0, '#c98a4b'));
  [-40, 40].forEach(x => frr(c, x - 3.5, -84, 7, 84, 3, vg(c, -84, 0, '#8a5a34')));
  for (let i = 0; i < 6; i++) {
    poly(c, [[-49 + i * 16.5, -72], [-32.5 + i * 16.5, -72], [-27 + i * 16.5, -95], [-43.5 + i * 16.5, -95]],
      i % 2 ? vg(c, -95, -72, '#ffffff', 1, 0.88) : vg(c, -95, -72, o.c1 || '#e2483d'));
  }
  for (let i = 0; i < 6; i++) circ(c, -41 + i * 16.5, -70, 5, i % 2 ? '#ffffff' : (o.c1 || '#e2483d'), false);
  for (let i = 0; i < 7; i++)
    circ(c, -33 + i * 11, -43, 6.8, rg(c, -33 + i * 11, -43, 6.8, ['#e2483d', '#f2b01e', '#35a05a'][i % 3]), false);
  frr(c, -38, -34, 76, 9, 4, vg(c, -34, -25, '#a06a34'));
}

function sign(c, o) {
  shadow(c, 24);
  frr(c, -3.5, -56, 7, 56, 3, vg(c, -56, 0, '#8a5a34'));
  // bracket arm + hanging disc
  c.strokeStyle = OUT; c.lineWidth = 4.4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, -88); c.lineTo(0, -94); c.stroke();
  circ(c, 0, -68, 28, rg(c, 0, -68, 28, '#2f6fb2'));
  c.lineWidth = 5; c.strokeStyle = '#f2b01e';
  c.beginPath(); c.arc(0, -68, 24.5, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = OUT; c.lineWidth = 2;
  c.beginPath(); c.arc(0, -68, 28, 0, Math.PI * 2); c.stroke();
  c.fillStyle = '#fff3d6'; c.strokeStyle = '#fff3d6';
  if (o.icon === 'star' || o.icon === 'bell') {
    if (o.icon === 'star') {
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? 8 : 18;
        const x = Math.cos(a) * rad, y = -68 + Math.sin(a) * rad;
        i ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.closePath(); c.fillStyle = '#f2b01e'; c.fill();
      c.strokeStyle = OUT; c.lineWidth = 2.2; c.stroke();
    } else {
      c.beginPath();
      c.moveTo(-13, -56); c.quadraticCurveTo(-13, -80, 0, -84);
      c.quadraticCurveTo(13, -80, 13, -56); c.closePath();
      c.fillStyle = '#f2b01e'; c.fill();
      c.strokeStyle = OUT; c.lineWidth = 2.2; c.stroke();
      frr(c, -16, -58, 32, 7, 3.5, '#e8862e');
      circ(c, 0, -47, 5, rg(c, 0, -47, 5, '#e8862e'));
      circ(c, 0, -87, 4.4, '#e8862e', false);
    }
  } else if (o.icon === 'anchor') {
    c.lineWidth = 5.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -83); c.lineTo(0, -54); c.stroke();
    c.beginPath(); c.moveTo(-11, -75); c.lineTo(11, -75); c.stroke();
    c.beginPath(); c.arc(0, -64, 13, 0.12 * Math.PI, 0.88 * Math.PI); c.stroke();
    poly(c, [[-16, -62], [-10, -70], [-9, -58]], '#fff3d6', false);
    poly(c, [[16, -62], [10, -70], [9, -58]], '#fff3d6', false);
    c.lineWidth = 3.6;
    c.beginPath(); c.arc(0, -87, 4.6, 0, Math.PI * 2); c.stroke();
  } else {
    ell(c, -3, -68, 15, 8.6, '#fff3d6', false);
    poly(c, [[10, -68], [21, -77], [21, -59]], '#fff3d6', false);
    circ(c, -9, -70, 2.6, '#2f6fb2', false);
    c.strokeStyle = '#2f6fb2'; c.lineWidth = 2.2;
    c.beginPath(); c.arc(1, -68, 6, -0.9, 0.9); c.stroke();
  }
}

function person(c, o) {
  shadow(c, 18);
  // shoes + legs
  ell(c, -7, -1.5, 7, 3.6, '#5a4632');
  ell(c, 7, -1.5, 7, 3.6, '#5a4632');
  frr(c, -10, -12, 8, 11, 3, vg(c, -12, -1, shade(o.shirt, 0.62)));
  frr(c, 2, -12, 8, 11, 3, vg(c, -12, -1, shade(o.shirt, 0.62)));
  // arms
  c.strokeStyle = shade(o.shirt, 0.9); c.lineWidth = 8.5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-12, -30); c.quadraticCurveTo(-19, -20, -16, -11); c.stroke();
  c.beginPath(); c.moveTo(12, -30); c.quadraticCurveTo(19, -20, 16, -11); c.stroke();
  circ(c, -16, -10, 4.6, o.skin); circ(c, 16, -10, 4.6, o.skin);
  // rounded body with gradient + belt + buttons
  frr(c, -14, -38, 28, 30, 11, vg(c, -38, -8, o.shirt, 1.22, 0.84));
  c.fillStyle = 'rgba(255,255,255,0.28)';
  rr(c, -14, -38, 28, 10, 5); c.fill();
  circ(c, 0, -24, 2.2, '#fff3d6', false); circ(c, 0, -17, 2.2, '#fff3d6', false);
  // big head, big eyes
  circ(c, 0, -50, 14.5, rg(c, 0, -50, 14.5, o.skin));
  eye(c, -5.2, -50, 2.7); eye(c, 5.2, -50, 2.7);
  c.strokeStyle = '#7a4a2a'; c.lineWidth = 2.2; c.lineCap = 'round';
  c.beginPath(); c.arc(0, -44.5, 5.4, 0.18 * Math.PI, 0.82 * Math.PI); c.stroke();
  ell(c, -9.5, -44, 3.8, 2.5, 'rgba(240,130,110,0.6)', false);
  ell(c, 9.5, -44, 3.8, 2.5, 'rgba(240,130,110,0.6)', false);
  const hc = o.hatColor || '#e2483d';
  if (o.hat === 'straw' || o.hat === 'sun') {
    ell(c, 0, -60, 20, 5.4, vg(c, -66, -55, '#f2d06b'));
    poly(c, [[-11, -60], [11, -60], [7, -72], [-7, -72]], vg(c, -72, -60, '#f7dc8a'));
    frr(c, -10, -64, 20, 5, 2, hc, false);
  } else if (o.hat === 'chef') {
    circ(c, -7.5, -65, 8.5, rg(c, -7.5, -65, 8.5, '#ffffff'));
    circ(c, 7.5, -65, 8.5, rg(c, 7.5, -65, 8.5, '#ffffff'));
    circ(c, 0, -71, 9.5, rg(c, 0, -71, 9.5, '#ffffff'));
    frr(c, -12, -63, 24, 7, 3, '#eef2f5');
  } else if (o.hat === 'bowler') {
    ell(c, 0, -59, 17, 4.4, vg(c, -64, -55, '#3a3f4a'));
    poly(c, [[-11, -59], [11, -59], [8.5, -73], [-8.5, -73]], vg(c, -73, -59, '#454b58'));
    frr(c, -10, -64, 20, 4.6, 2, hc, false);
  } else if (o.hat === 'bobble') {
    c.beginPath(); c.arc(0, -58, 14.5, Math.PI, 0); c.closePath();
    c.fillStyle = vg(c, -73, -58, hc); c.fill(); stroke(c);
    frr(c, -14.5, -61, 29, 6.5, 3, shade(hc, 0.82));
    circ(c, 0, -74, 5.6, rg(c, 0, -74, 5.6, '#ffffff'));
  } else {
    c.beginPath(); c.arc(0, -57, 14.5, Math.PI, 0); c.closePath();
    c.fillStyle = vg(c, -72, -57, hc); c.fill(); stroke(c);
    ell(c, 12, -57, 11, 3.8, vg(c, -61, -53, shade(hc, 0.85)));
    circ(c, 0, -71, 3.4, shade(hc, 0.8), false);
  }
}

function boat(c, o) {
  ell(c, 0, 6, 50, 9, 'rgba(35,110,145,0.3)', false);
  c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2.6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-46, 7); c.quadraticCurveTo(-30, 2, -14, 7); c.stroke();
  c.beginPath(); c.moveTo(16, 8); c.quadraticCurveTo(32, 3, 47, 8); c.stroke();
  // curved hull
  c.beginPath();
  c.moveTo(-48, -14); c.quadraticCurveTo(-44, 4, -30, 6);
  c.lineTo(30, 6); c.quadraticCurveTo(44, 4, 48, -14);
  c.quadraticCurveTo(0, -6, -48, -14); c.closePath();
  c.fillStyle = vg(c, -14, 6, o.c1 || '#e2483d', 1.18, 0.8); c.fill(); stroke(c);
  poly(c, [[-48, -14], [48, -14], [43, -6], [-43, -6]], vg(c, -14, -6, '#ffffff', 1, 0.9));
  [-26, 0, 26].forEach(x => circ(c, x, -1, 4.2, rg(c, x, -1, 4.2, '#ffe9a8')));
  if (o.cabin) {
    // cabin motor boat, like the reference harbour's second boat
    frr(c, -24, -40, 44, 27, 7, vg(c, -40, -13, '#ffffff', 1.02, 0.88));
    frr(c, -27, -47, 50, 10, 5, vg(c, -47, -37, o.c2 || '#f2b01e'));
    [-17, -3, 11].forEach(x => frr(c, x, -34, 10, 12, 3, vg(c, -34, -22, '#a8d8ee', 1.25, 0.85)));
    frr(c, 24, -30, 7, 17, 3, vg(c, -30, -13, '#5a4632'));
    circ(c, 27.5, -33, 4.5, rg(c, 27.5, -33, 4.5, '#e2483d'));
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2.6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-52, 10); c.quadraticCurveTo(-34, 15, -16, 11); c.stroke();
    return;
  }
  frr(c, -3, -60, 6, 48, 2.5, vg(c, -60, -12, '#8a5a34'));
  // billowing sails
  c.beginPath();
  c.moveTo(4, -60); c.quadraticCurveTo(26, -42, 34, -17); c.lineTo(4, -17); c.closePath();
  c.fillStyle = vg(c, -60, -17, o.c2 || '#ffffff', 1.05, 0.86); c.fill(); stroke(c);
  c.beginPath();
  c.moveTo(-5, -53); c.quadraticCurveTo(-22, -38, -27, -17); c.lineTo(-5, -17); c.closePath();
  c.fillStyle = vg(c, -53, -17, shade(o.c1 || '#e2483d', 1.3)); c.fill(); stroke(c);
  poly(c, [[0, -64], [17, -59], [0, -54]], vg(c, -64, -54, '#e2483d'));
  circ(c, 0, -64, 4, '#f2b01e', false);
}

function tree(c, o, apple) {
  shadow(c, 28);
  frr(c, -5, -24, 10, 24, 4, vg(c, -24, 0, '#8a5a34'));
  const col = o.c1 || '#35a05a';
  circ(c, -20, -38, 19, rg(c, -20, -38, 19, shade(col, 1.1)));
  circ(c, 20, -38, 19, rg(c, 20, -38, 19, shade(col, 0.9)));
  circ(c, 0, -56, 27, rg(c, 0, -56, 27, col));
  circ(c, -9, -64, 9, 'rgba(255,255,255,0.28)', false);
  // dappled leaf light, so the canopy is not three flat discs
  [[-24, -46], [-6, -38], [14, -50], [24, -34], [2, -70]].forEach(([x, y]) =>
    circ(c, x, y, 4.6, 'rgba(255,255,230,0.35)', false));
  [[-16, -30], [18, -28], [-2, -48]].forEach(([x, y]) =>
    circ(c, x, y, 4.2, 'rgba(30,90,50,0.22)', false));
  if (apple) for (let i = 0; i < 9; i++) {
    const x = Math.cos(i * 2.3) * 19, y = -52 + Math.sin(i * 1.7) * 16;
    circ(c, x, y, 4.4, rg(c, x, y, 4.4, '#e2483d'), false);
  }
}

const SMALL = {
  crate(c, o) { shadow(c, 23); frr(c, -20, -35, 40, 35, 5, vg(c, -35, 0, '#c98a4b'));
    c.strokeStyle = '#8a5a2e'; c.lineWidth = 3.2;
    c.beginPath(); c.moveTo(-20, -18); c.lineTo(20, -18);
    c.moveTo(-20, -35); c.lineTo(20, 0); c.moveTo(20, -35); c.lineTo(-20, 0); c.stroke(); },
  barrel(c, o) { shadow(c, 19);
    c.beginPath();
    c.moveTo(-14, -40); c.quadraticCurveTo(-19, -20, -14, 0);
    c.lineTo(14, 0); c.quadraticCurveTo(19, -20, 14, -40);
    c.quadraticCurveTo(0, -46, -14, -40); c.closePath();
    c.fillStyle = vg(c, -43, 0, o.c1 && o.c1 !== '#b07a42' ? o.c1 : '#b07a42'); c.fill(); stroke(c);
    c.fillStyle = 'rgba(70,45,20,0.45)';
    c.fillRect(-16.5, -30, 33, 5); c.fillRect(-16.5, -13, 33, 5);
    ell(c, 0, -41, 14, 4, shade('#b07a42', 1.25)); },
  bollard(c, o) { shadow(c, 14); frr(c, -9.5, -35, 19, 35, 7, vg(c, -35, 0, '#3a3f4a'));
    frr(c, -9.5, -35, 19, 11, 5, vg(c, -35, -24, o.c1 || '#e2483d'));
    circ(c, 0, -29.5, 2.6, '#fff3d6', false); },
  lamp(c, o) { shadow(c, 14); frr(c, -3, -66, 6, 66, 2.5, vg(c, -66, 0, '#2f5f8a'));
    ell(c, 0, -2, 10, 3.6, '#2f5f8a');
    circ(c, 0, -74, 17, 'rgba(255,233,168,0.4)', false);
    circ(c, 0, -74, 10.5, rg(c, 0, -74, 10.5, '#ffe9a8'));
    poly(c, [[-11, -80], [11, -80], [0, -91]], vg(c, -91, -80, '#2f5f8a')); },
  bench(c, o) { shadow(c, 30);
    frr(c, -30, -44, 60, 9, 4, vg(c, -44, -35, shade(o.c1 || '#e2483d', 1.12)));
    frr(c, -30, -31, 60, 8, 4, vg(c, -31, -23, o.c1 || '#e2483d'));
    frr(c, -30, -18, 60, 9, 4, vg(c, -18, -9, shade(o.c1 || '#e2483d', 0.92)));
    [-24, 18].forEach(x => frr(c, x, -10, 6.5, 10, 2.5, '#5a4632')); },
  candy(c, o) { shadow(c, 14); c.lineCap = 'round';
    c.strokeStyle = OUT; c.lineWidth = 13;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -40); c.arc(9.5, -40, 9.5, Math.PI, 0); c.stroke();
    c.strokeStyle = '#ffffff'; c.lineWidth = 9.5;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -40); c.arc(9.5, -40, 9.5, Math.PI, 0); c.stroke();
    c.strokeStyle = o.c1 || '#e2483d'; c.lineWidth = 9.5;
    [-9, -22, -35].forEach(y => { c.beginPath(); c.moveTo(-4.5, y); c.lineTo(4.5, y - 6); c.stroke(); }); },
  sled(c, o) { shadow(c, 32); frr(c, -32, -19, 64, 10, 5, vg(c, -19, -9, o.c1 || '#e2483d'));
    c.strokeStyle = OUT; c.lineWidth = 6.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-34, -3); c.lineTo(30, -3); c.quadraticCurveTo(42, -3, 41, -15); c.stroke();
    c.strokeStyle = '#c98a4b'; c.lineWidth = 3.6;
    c.beginPath(); c.moveTo(-34, -3); c.lineTo(30, -3); c.quadraticCurveTo(42, -3, 41, -15); c.stroke();
    circ(c, -10, -31, 10.5, rg(c, -10, -31, 10.5, '#f2b01e'));
    circ(c, 12, -31, 10.5, rg(c, 12, -31, 10.5, '#2f7fc4')); },
  cart(c, o) { shadow(c, 32); frr(c, -30, -42, 60, 35, 6, vg(c, -42, -7, '#ffffff', 1, 0.9));
    for (let i = 0; i < 4; i++) {
      poly(c, [[-32 + i * 16, -51], [-16 + i * 16, -51], [-12 + i * 16, -69], [-28 + i * 16, -69]],
        i % 2 ? vg(c, -69, -51, '#ffffff', 1, 0.88) : vg(c, -69, -51, o.c1 || '#e87ab0'));
    }
    for (let i = 0; i < 4; i++) circ(c, -24 + i * 16, -50, 4.6, i % 2 ? '#ffffff' : (o.c1 || '#e87ab0'), false);
    circ(c, -18, -5, 8.5, rg(c, -18, -5, 8.5, '#5a4632'));
    circ(c, 18, -5, 8.5, rg(c, 18, -5, 8.5, '#5a4632'));
    circ(c, 0, -30, 9.5, rg(c, 0, -30, 9.5, o.c1 || '#e87ab0'));
    circ(c, -15, -26, 6, rg(c, -15, -26, 6, '#f2b01e'), false);
    circ(c, 15, -26, 6, rg(c, 15, -26, 6, '#35a05a'), false); },
  barrow(c, o) { shadow(c, 32);
    poly(c, [[-32, -30], [32, -30], [20, -7], [-20, -7]], vg(c, -30, -7, o.c1 || '#35a05a'));
    circ(c, 0, -5, 9.5, rg(c, 0, -5, 9.5, '#5a4632'));
    c.strokeStyle = '#8a5a34'; c.lineWidth = 4.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-24, -14); c.lineTo(-38, -6); c.moveTo(24, -14); c.lineTo(38, -6); c.stroke();
    circ(c, -14, -37, 10.5, rg(c, -14, -37, 10.5, '#e8862e'));
    circ(c, 4, -42, 11.5, rg(c, 4, -42, 11.5, '#f2b01e'));
    circ(c, 18, -36, 9.5, rg(c, 18, -36, 9.5, '#e2483d')); },
  balloon(c, o) { shadow(c, 14);
    [[-14, -66, '#e2483d'], [12, -75, '#7a4fa3'], [0, -52, o.c1 || '#f2b01e']].forEach(([x, y, col]) => {
      c.strokeStyle = 'rgba(90,60,30,0.65)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x, y + 19); c.quadraticCurveTo(x * 0.4, -22, 0, 0); c.stroke();
      ell(c, x, y, 15, 18.5, rg(c, x, y, 17, col));
      ell(c, x - 5, y - 7, 4.4, 6.5, 'rgba(255,255,255,0.55)', false);
    }); },
  bucket(c, o) { shadow(c, 16);
    poly(c, [[-15, -28], [15, -28], [11.5, 0], [-11.5, 0]], vg(c, -28, 0, o.c1 || '#2f7fc4'));
    ell(c, 0, -28, 15, 4.8, shade(o.c1 || '#2f7fc4', 1.3));
    c.strokeStyle = OUT; c.lineWidth = 2.8;
    c.beginPath(); c.arc(0, -28, 13, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); },
  flower(c, o) { shadow(c, 19); frr(c, -16, -16, 32, 16, 5, vg(c, -16, 0, '#c96a4b'));
    c.strokeStyle = '#2e8b57'; c.lineWidth = 3; c.lineCap = 'round';
    [-10, 0, 10].forEach(x => { c.beginPath(); c.moveTo(x, -15); c.lineTo(x, -26); c.stroke(); });
    [-10, 0, 10].forEach((x, i) => {
      const y = -29 - (i % 2) * 7;
      for (let p = 0; p < 5; p++) {
        const a = p / 5 * Math.PI * 2;
        circ(c, x + Math.cos(a) * 5.4, y + Math.sin(a) * 5.4, 4.6, o.c1 || '#e87ab0', false);
      }
      circ(c, x, y, 3.4, '#fff3d6', false);
    }); },
  lifebuoy(c, o) { shadow(c, 19); circ(c, 0, -21, 20, rg(c, 0, -21, 20, '#ffffff'));
    c.lineWidth = 10.5; c.strokeStyle = o.c1 || '#e2483d';
    [0.3, 1.85, 3.4, 4.95].forEach(a => { c.beginPath(); c.arc(0, -21, 15, a, a + 0.75); c.stroke(); });
    circ(c, 0, -21, 8.5, 'rgba(140,200,220,0.55)'); },
  flag(c, o) { shadow(c, 12); frr(c, -2.5, -74, 5, 74, 2.5, vg(c, -74, 0, '#8a5a34'));
    c.beginPath();
    c.moveTo(2, -74); c.quadraticCurveTo(20, -70, 35, -63);
    c.quadraticCurveTo(20, -57, 2, -52); c.closePath();
    c.fillStyle = vg(c, -74, -52, o.c1 || '#e2483d'); c.fill(); stroke(c);
    circ(c, 0, -76, 4.4, '#f2b01e', false); },
  seal(c, o) { ell(c, 0, 3, 34, 9, 'rgba(90,60,30,0.18)', false);
    ell(c, 0, -12, 31, 17.5, rg(c, 0, -12, 26, '#9fb4c4'));
    circ(c, 25, -28, 14, rg(c, 25, -28, 14, '#aebfd0'));
    eye(c, 29, -30, 2.4);
    ell(c, 35, -22, 6, 4.2, '#e8eef4', false);
    circ(c, 38, -24, 2, '#2a2f38', false);
    poly(c, [[-27, -14], [-43, -24], [-38, -4]], vg(c, -24, -4, '#8aa2b5'));
    ell(c, 8, -6, 11, 5.5, vg(c, -12, 0, '#8aa2b5')); },
  crab(c, o) { ell(c, 0, 3, 26, 7, 'rgba(90,60,30,0.18)', false);
    const col = o.c1 || '#e2483d';
    c.strokeStyle = shade(col, 0.85); c.lineWidth = 4.4; c.lineCap = 'round';
    [-1, 1].forEach(s => [-6, 2].forEach(dy => {
      c.beginPath(); c.moveTo(s * 14, -8 + dy); c.quadraticCurveTo(s * 26, -6 + dy, s * 30, 1); c.stroke();
    }));
    ell(c, 0, -12, 20, 13, rg(c, 0, -12, 18, col));
    circ(c, -24, -22, 9.5, rg(c, -24, -22, 9.5, col));
    circ(c, 24, -22, 9.5, rg(c, 24, -22, 9.5, col));
    eye(c, -6, -26, 2.5); eye(c, 6, -26, 2.5); },
  duck(c, o) { shadow(c, 19); ell(c, 0, -14, 20, 14, rg(c, 0, -14, 18, '#f7d54b'));
    ell(c, -4, -15, 11, 7.5, vg(c, -23, -7, '#f2c53d'));
    circ(c, 15, -31, 11, rg(c, 15, -31, 11, '#f7d54b'));
    poly(c, [[23, -31], [36, -26.5], [23, -22]], vg(c, -31, -22, '#f2762e'));
    eye(c, 17.5, -33, 2.3); },
  cat(c, o) { shadow(c, 19); const col = o.c1 || '#e8862e';
    c.strokeStyle = col; c.lineWidth = 6.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-16, -16); c.quadraticCurveTo(-31, -30, -23, -45); c.stroke();
    ell(c, 0, -14, 19, 14, rg(c, 0, -14, 17, col));
    circ(c, 15, -28, 12, rg(c, 15, -28, 12, col));
    poly(c, [[7, -37], [9, -49], [15, -39]], vg(c, -49, -37, col));
    poly(c, [[17, -39], [23, -49], [24.5, -35]], vg(c, -49, -35, col));
    eye(c, 18.5, -29, 2.2);
    circ(c, 25, -24, 1.9, '#c94f7c', false);
    c.strokeStyle = 'rgba(90,60,30,0.35)'; c.lineWidth = 3;
    [-8, 0, 8].forEach(x => { c.beginPath(); c.moveTo(x, -25); c.lineTo(x, -17); c.stroke(); }); },
  dog(c, o) { shadow(c, 24); ell(c, 0, -19, 23.5, 14, rg(c, 0, -19, 20, '#c98a5b'));
    circ(c, 22, -33, 13, rg(c, 22, -33, 13, '#d69c6c'));
    ell(c, 15, -38, 6, 10.5, vg(c, -49, -27, '#a06a3a'));
    eye(c, 25.5, -35, 2.3); circ(c, 34, -28, 3.6, '#2a2f38', false);
    ell(c, 30, -22, 6.5, 4.5, '#e8c39a', false);
    [-14, 12].forEach(x => frr(c, x, -14, 7, 14, 3.5, vg(c, -14, 0, '#b57e4e')));
    c.strokeStyle = '#c98a5b'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-22, -24); c.quadraticCurveTo(-35, -36, -31, -48); c.stroke();
    circ(c, -6, -24, 6.5, 'rgba(255,255,255,0.5)', false); },
  penguin(c, o) { shadow(c, 17); ell(c, 0, -24, 16.5, 25, rg(c, 0, -24, 22, '#33414f'));
    ell(c, 0, -19, 10.5, 17.5, vg(c, -37, -1, '#ffffff', 1, 0.9));
    eye(c, -4.8, -40, 2.4); eye(c, 4.8, -40, 2.4);
    poly(c, [[-3.6, -35], [3.6, -35], [0, -29]], vg(c, -35, -29, '#f2762e'));
    ell(c, -8.5, -1.5, 7, 3.6, vg(c, -5, 2, '#f2762e'));
    ell(c, 8.5, -1.5, 7, 3.6, vg(c, -5, 2, '#f2762e'));
    ell(c, -16, -26, 4.6, 10, vg(c, -36, -16, '#2a3644'));
    ell(c, 16, -26, 4.6, 10, vg(c, -36, -16, '#2a3644')); },
  reindeer(c, o) { shadow(c, 26); ell(c, 0, -28, 24.5, 15, rg(c, 0, -28, 21, '#b57e4e'));
    ell(c, -4, -24, 13, 8.5, 'rgba(255,240,220,0.55)', false);
    circ(c, 23, -47, 11.5, rg(c, 23, -47, 11.5, '#c98a5b'));
    circ(c, 33.5, -43, 4, rg(c, 33.5, -43, 4, '#e2483d'), false);
    eye(c, 25.5, -50, 2.2);
    c.strokeStyle = '#7a4a2a'; c.lineWidth = 4; c.lineCap = 'round';
    [[16, -56, 7, -76], [23, -57, 21, -78]].forEach(([x1, y1, x2, y2]) => {
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
      c.moveTo((x1 + x2) / 2, (y1 + y2) / 2); c.lineTo(x2 - 10, y2 + 10); c.stroke();
    });
    [-15, 13].forEach(x => frr(c, x, -19, 7, 19, 3.5, vg(c, -19, 0, '#a06a3a'))); },
  turtle(c, o) { shadow(c, 24); ell(c, 0, -12, 24.5, 15, rg(c, 0, -12, 21, '#35a05a'));
    ell(c, 0, -16, 16.5, 10.5, vg(c, -27, -5, '#57b96e'));
    c.strokeStyle = 'rgba(30,90,50,0.5)'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(-16, -16); c.lineTo(16, -16);
    c.moveTo(-6, -25); c.lineTo(-6, -7); c.moveTo(7, -25); c.lineTo(7, -7); c.stroke();
    circ(c, 28, -16, 8, rg(c, 28, -16, 8, '#8fd0a0'));
    eye(c, 30.5, -18, 2); },
  snowman(c, o) { shadow(c, 28);
    circ(c, 0, -19, 23.5, rg(c, 0, -19, 23.5, '#ffffff'));
    circ(c, 0, -56, 16.5, rg(c, 0, -56, 16.5, '#ffffff'));
    eye(c, -5.4, -59, 2.4); eye(c, 5.4, -59, 2.4);
    poly(c, [[0, -54], [18, -50.5], [0, -47]], vg(c, -54, -47, '#f2762e'));
    ell(c, -9, -51, 4, 2.6, 'rgba(240,130,110,0.55)', false);
    frr(c, -15.5, -76, 31, 6, 3, vg(c, -76, -70, '#3a3f4a'));
    frr(c, -10.5, -95, 21, 20, 4, vg(c, -95, -75, '#454b58'));
    frr(c, -10.5, -80, 21, 5.5, 2, o.c1 || '#e2483d', false);
    frr(c, -15.5, -44, 31, 8.5, 4, vg(c, -44, -35, o.c1 || '#e2483d'));
    circ(c, 0, -26, 3, '#3a3f4a', false); circ(c, 0, -16, 3, '#3a3f4a', false);
    c.strokeStyle = '#8a5a34'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-20, -30); c.lineTo(-34, -44); c.moveTo(20, -30); c.lineTo(34, -44); c.stroke(); },
};

export function drawObject(c, o, x, y) {
  if (o.gone) return;
  c.save();
  c.translate(x, y);
  c.scale((o.flip || 1) * o.s, o.s);
  switch (o.type) {
    case 'house': house(c, o); break;
    case 'lighthouse': lighthouse(c, o); break;
    case 'pine': pine(c, o, true); break;
    case 'pineSmall': pine(c, o, false); break;
    case 'carousel': carousel(c, o); break;
    case 'windmill': windmill(c, o); break;
    case 'greenhouse': greenhouse(c, o); break;
    case 'stall': stall(c, o); break;
    case 'sign': sign(c, o); break;
    case 'person': person(c, o); break;
    case 'boat': boat(c, o); break;
    case 'tree': tree(c, o, false); break;
    case 'appleTree': tree(c, o, true); break;
    case 'bunting': break; // strung between points by the scene renderer
    default: if (SMALL[o.type]) SMALL[o.type](c, o);
  }
  c.restore();
}
