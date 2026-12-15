// SECOND CANVAS — data layer.
//
// One painting in every pair is a forgery. The left canvas is the
// original; the right canvas is the same scene graph with a registered
// list of forger's changes applied, so every tell is exact, countable
// and clickable. All headline numbers (paintings, tells, kinds, tools,
// medals) are counted from the structures below — nothing is typed in
// twice.

export function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The 14 ways a forger betrays himself.
export const KINDS = [
  { id: 'vanished',  name: 'VANISHED',    tell: 'painted out entirely',        icon: 'ghost' },
  { id: 'appeared',  name: 'APPEARED',    tell: 'added where nothing was',     icon: 'spark' },
  { id: 'recolored', name: 'RECOLORED',   tell: 'wrong pigment, wrong hue',    icon: 'drop' },
  { id: 'moved',     name: 'MOVED',       tell: 'shifted from its true place', icon: 'arrows' },
  { id: 'grown',     name: 'GROWN',       tell: 'painted too large',           icon: 'expand' },
  { id: 'shrunk',    name: 'SHRUNK',      tell: 'painted too small',           icon: 'shrink' },
  { id: 'flipped',   name: 'FLIPPED',     tell: 'mirrored left for right',     icon: 'mirror' },
  { id: 'opened',    name: 'OPENED',      tell: 'opened or closed wrongly',    icon: 'door' },
  { id: 'restriped', name: 'RESTRIPED',   tell: 'the pattern was repainted',   icon: 'stripes' },
  { id: 'signature', name: 'SIGNATURE',   tell: 'the signature is not his',    icon: 'quill' },
  { id: 'shadow',    name: 'SHADOW',      tell: 'the shadow falls wrong',      icon: 'shade' },
  { id: 'counted',   name: 'DOUBLED',     tell: 'one too many of them',        icon: 'twin' },
  { id: 'tilted',    name: 'TILTED',      tell: 'leaning off true',            icon: 'tilt' },
  { id: 'relit',     name: 'RELIT',       tell: 'lit that should be dark',     icon: 'flame' },
];

// The 8 tools on the curator's tray. Every one works in play.
export const TOOLS = [
  { id: 'loupe',    name: 'LOUPE',        key: '1', charges: 3, desc: 'rings one hidden tell' },
  { id: 'uv',       name: 'UV LAMP',      key: '2', charges: 2, desc: 'flashes the forgery quadrant' },
  { id: 'pigment',  name: 'PIGMENT TEST', key: '3', charges: 2, desc: 'marks every recolored tell' },
  { id: 'clockkey', name: 'CLOCK KEY',    key: '4', charges: 2, desc: 'winds the gallery clock back 20s' },
  { id: 'second',   name: 'SECOND LOOK',  key: '5', charges: 2, desc: 'forgives all wrong clicks' },
  { id: 'gilded',   name: 'GILDED FRAME', key: '6', charges: 1, desc: 'double score for 20 seconds' },
  { id: 'catalog',  name: 'CATALOG CARD', key: '7', charges: 2, desc: 'names the kinds still hidden' },
  { id: 'guard',    name: 'NIGHT GUARD',  key: '8', charges: 1, desc: 'freezes the clock for 15s' },
];

export const WINGS = [
  'THE PORTRAIT WING', 'SEAS & SHIPS', 'LAND & LIGHT',
  'THE STILL-LIFE HALL', 'CITY & MARKET', 'THE NIGHT GALLERY',
];

// Palettes: sky top/bottom, far layer, mid layer, ground, accents, ink.
export const PALETTES = [
  { sky: ['#f7d9a0', '#e88f5a'], far: '#8a5a6b', mid: '#5d4158', ground: '#3c2c44', acc: ['#c0392b', '#e8b13c', '#2e6f8e', '#f2e3c6', '#7a9e43'], ink: '#2b1d2e' },
  { sky: ['#bfe3ee', '#5f9db8'], far: '#4a7d96', mid: '#2f5d75', ground: '#1d4257', acc: ['#d94f30', '#f2c14e', '#f7f3e3', '#274156', '#7fb069'], ink: '#16303f' },
  { sky: ['#fbe8c8', '#f2b879'], far: '#b07d4f', mid: '#7d5a3a', ground: '#54402c', acc: ['#a63d2f', '#e0a458', '#5b7553', '#f5ead2', '#37505c'], ink: '#33241a' },
  { sky: ['#2b3a67', '#10182e'], far: '#232f52', mid: '#18223e', ground: '#0d1326', acc: ['#e8c872', '#c95d63', '#7fb3d5', '#f2ead8', '#58a08c'], ink: '#0a0f1e' },
  { sky: ['#f6e7d8', '#e5b8a2'], far: '#a9715f', mid: '#7c4f45', ground: '#50332e', acc: ['#8e2f38', '#d9a441', '#466b5d', '#f7ecd9', '#33526b'], ink: '#2e1c18' },
  { sky: ['#d8ecd2', '#8fbf8a'], far: '#5d8a63', mid: '#3f6b4a', ground: '#274a33', acc: ['#c94f38', '#eec25a', '#f6efdc', '#2f5d8a', '#8a5a9e'], ink: '#17301f' },
  { sky: ['#f9e2b8', '#e5989b'], far: '#9d6b8f', mid: '#6d4a6e', ground: '#45304e', acc: ['#b23a48', '#e9c46a', '#2a9d8f', '#f7ede2', '#4361ee'], ink: '#2a1a33' },
  { sky: ['#cfd8dc', '#7d9bb3'], far: '#5a7a94', mid: '#3d5a73', ground: '#273e52', acc: ['#c0392b', '#e8b13c', '#eef3f0', '#1f3a4d', '#6a994e'], ink: '#16262f' },
  { sky: ['#ffe9c9', '#f4a261'], far: '#bc6c25', mid: '#8a4f1d', ground: '#5c3617', acc: ['#9d0208', '#e9c46a', '#386641', '#fefae0', '#1d3557'], ink: '#331d0a' },
  { sky: ['#e6ddf5', '#9d8ac4'], far: '#6d5a9e', mid: '#4a3d73', ground: '#2e2450', acc: ['#d64570', '#f2c14e', '#3fa7a0', '#f7f0e1', '#28336b'], ink: '#1c1433' },
  { sky: ['#fdf0d5', '#e8c39e'], far: '#a98a68', mid: '#7a6248', ground: '#4f3f2e', acc: ['#780000', '#c1121f', '#606c38', '#fefae0', '#003049'], ink: '#2b2013' },
  { sky: ['#cdeac0', '#6aae8f'], far: '#47836b', mid: '#2f6350', ground: '#1c4234', acc: ['#e4572e', '#f2c14e', '#f7f3e3', '#274156', '#9b5de5'], ink: '#10291e' },
];

// 24 paintings, 4 per wing. genre drives the scene recipe in art.js.
export const PAINTINGS = [
  // Portrait wing
  { title: 'THE ADMIRAL’S DAUGHTER', genre: 'portrait', pal: 4, seed: 1101, year: 1874 },
  { title: 'THE CLOCKMAKER', genre: 'portrait', pal: 10, seed: 1102, year: 1861 },
  { title: 'LADY WITH A KITE', genre: 'portrait', pal: 6, seed: 1103, year: 1892 },
  { title: 'THE BEEKEEPER’S SON', genre: 'portrait', pal: 2, seed: 1104, year: 1888 },
  // Seas & ships
  { title: 'HARBOR AT FIRST LIGHT', genre: 'harbor', pal: 1, seed: 2201, year: 1857 },
  { title: 'THE LIGHTHOUSE KEEPER’S STORM', genre: 'lighthouse', pal: 7, seed: 2202, year: 1869 },
  { title: 'GALLEON OFF THE REEF', genre: 'galleon', pal: 0, seed: 2203, year: 1843 },
  { title: 'FISHING FLEET, LOW TIDE', genre: 'harbor', pal: 8, seed: 2204, year: 1881 },
  // Land & light
  { title: 'ALPINE PASS WITH GOATS', genre: 'alpine', pal: 7, seed: 3301, year: 1852 },
  { title: 'THE WINDMILL ROAD', genre: 'windmill', pal: 5, seed: 3302, year: 1877 },
  { title: 'ORCHARD IN BLOSSOM', genre: 'orchard', pal: 11, seed: 3303, year: 1895 },
  { title: 'CANYON OF THE RED RIVER', genre: 'canyon', pal: 8, seed: 3304, year: 1866 },
  // Still-life hall
  { title: 'PEARS, PEWTER & A LETTER', genre: 'stilllife', pal: 10, seed: 4401, year: 1849 },
  { title: 'THE ASTRONOMER’S TABLE', genre: 'stilllife', pal: 3, seed: 4402, year: 1858 },
  { title: 'VASE OF TULIPS, CAT ASLEEP', genre: 'stilllife', pal: 4, seed: 4403, year: 1884 },
  { title: 'BREAD, WINE & A VIOLIN', genre: 'stilllife', pal: 2, seed: 4404, year: 1871 },
  // City & market
  { title: 'MARKET SQUARE, NOON', genre: 'market', pal: 8, seed: 5501, year: 1863 },
  { title: 'THE BRIDGE AT DUSK', genre: 'bridge', pal: 0, seed: 5502, year: 1879 },
  { title: 'ROOFTOPS & CHIMNEYS', genre: 'rooftops', pal: 6, seed: 5503, year: 1890 },
  { title: 'THE FOUNTAIN COURT', genre: 'fountain', pal: 1, seed: 5504, year: 1855 },
  // Night gallery
  { title: 'OBSERVATORY, FIRST STAR', genre: 'observatory', pal: 3, seed: 6601, year: 1873 },
  { title: 'THE BALLOON OVER THE LAKE', genre: 'balloon', pal: 9, seed: 6602, year: 1886 },
  { title: 'WINTER VILLAGE, LAMPLIGHT', genre: 'winter', pal: 7, seed: 6603, year: 1868 },
  { title: 'TWO MOONS OVER THE PIER', genre: 'pier', pal: 3, seed: 6604, year: 1899 },
].map((p, i) => ({ ...p, id: i, wing: Math.floor(i / 4), caseNo: i + 1 }));

// 48 medals: a "sharp eye" and a "clean hands" medal per painting.
export const MEDALS = PAINTINGS.flatMap((p) => [
  { name: `SHARP EYE — ${p.title}`, how: 'expose the forgery' },
  { name: `CLEAN HANDS — ${p.title}`, how: 'no wrong clicks, no loupe' },
]);

// ---- scene recipes ----------------------------------------------------
// Elements live in painting space: x 0..100, y 0..75 (4:3 canvas).
// Each element: { t:type, x, y, s:scale, c:accent index, flip, open,
// stripe, glow, rot, shadowDx, hidden }. Recipes return the ORIGINAL;
// the forgery is derived by applying registered tells.

function el(t, x, y, s, c, extra) {
  return { t, x, y, s: s || 1, c: c || 0, flip: false, open: false, stripe: false, glow: false, rot: 0, shadowDx: 0, hidden: false, ...(extra || {}) };
}

function scatter(r, list, type, n, x0, x1, y0, y1, s0, s1, cyc) {
  for (let i = 0; i < n; i++) {
    list.push(el(type, x0 + r() * (x1 - x0), y0 + r() * (y1 - y0),
      s0 + r() * (s1 - s0), Math.floor(r() * (cyc || 5))));
  }
}

const RECIPES = {
  portrait(r) {
    // Four seeded stagings so the wing never reads as one room copied:
    // sitter off-centre, window side, gown colour and scale all vary.
    const v = Math.floor(r() * 4);
    const mx = [41, 50, 59, 47][v], ss = [4.55, 4.1, 4.7, 3.85][v];
    const winX = v % 2 ? 20 : 80, sideX = v % 2 ? 78 : 22;
    const L = [
      el('curtain', 8, 30, 2.6, v % 5), el('curtain', 92, 30, 2.6, v % 5, { flip: true }),
      el('window', winX, 24, 1.7, 2, { open: true }), el('column', sideX, 38, 2.2, 3),
      el('sitter', mx, 47, ss, v % 5), el('hat', mx, 47 - ss * 4.55, 1.55, (v + 1) % 5),
      el('table', v % 2 ? 24 : 76, 62, 1.6, 4), el('vase', v % 2 ? 24 : 76, 52, 1.1, (v + 2) % 5),
      el('book', mx + (v % 2 ? 19 : -20), 63, 1.0, 2), el('candle', sideX + 4, 56, 1.0, 1, { glow: true }),
      el('cat', mx + (v % 2 ? -17 : 17), 68, 1.05, 3), el('globe', v % 2 ? 84 : 16, 58, 1.2, 2),
      el('paintingMini', v % 2 ? 68 : 30, 18, 1.25, 1), el('chandelier', mx, 8, 1.4, 1, { glow: true }),
    ];
    scatter(r, L, 'flower', 5, v % 2 ? 16 : 68, v % 2 ? 32 : 84, 44, 50, 0.7, 1.0);
    scatter(r, L, 'star', 3, winX - 8, winX + 8, 12, 30, 0.5, 0.8);
    return L;
  },
  harbor(r) {
    const L = [
      el('sun', 80, 14, 1.6, 1, { glow: true }), el('lighthouse', 12, 40, 2.4, 0),
      el('ship', 46, 52, 2.6, 4), el('sailboat', 72, 58, 1.5, 2),
      el('sailboat', 26, 62, 1.1, 0, { flip: true }), el('barrel', 88, 68, 1.0, 1),
      el('barrel', 93, 68, 0.9, 4), el('lamp', 60, 66, 1.3, 1, { glow: true }),
      el('figure', 64, 68, 1.1, 0), el('cat', 84, 70, 0.9, 3),
      el('house', 94, 50, 1.15, 2, { open: true }), el('kite', 34, 15, 1.05, 0),
      el('dog', 52, 70, 0.95, 3), el('figure', 17, 68, 1.05, 2, { flip: true }),
      el('sailboat', 58, 63, 0.95, 1), el('umbrella', 76, 66, 1.05, 0, { open: true }),
    ];
    scatter(r, L, 'cloud', 4, 8, 92, 6, 18, 1.0, 1.7, 4);
    scatter(r, L, 'bird', 5, 14, 88, 10, 26, 0.7, 1.1);
    scatter(r, L, 'wave', 6, 6, 94, 58, 72, 0.9, 1.5, 3);
    return L;
  },
  lighthouse(r) {
    const L = [
      el('moon', 84, 13, 1.5, 3, { glow: true }), el('lighthouse', 34, 42, 3.2, 0, { glow: true }),
      el('ship', 74, 60, 1.9, 4), el('house', 56, 64, 1.3, 2, { open: true }),
      el('pine', 16, 60, 1.8, 4), el('pine', 22, 64, 1.4, 4), el('figure', 48, 68, 1.1, 1),
      el('lamp', 62, 68, 1.2, 1, { glow: true }), el('barrel', 68, 70, 0.9, 0),
      el('cat', 42, 70, 0.95, 3), el('dog', 82, 70, 0.95, 3, { flip: true }),
      el('kite', 58, 18, 1.0, 0), el('sailboat', 88, 64, 1.05, 2),
      el('figure', 26, 69, 1.05, 0), el('umbrella', 72, 66, 1.0, 0, { open: true }),
    ];
    scatter(r, L, 'cloud', 4, 6, 94, 5, 16, 1.1, 1.8, 4);
    scatter(r, L, 'bird', 4, 40, 92, 14, 30, 0.7, 1.0);
    scatter(r, L, 'wave', 7, 4, 96, 62, 73, 1.0, 1.7, 3);
    scatter(r, L, 'star', 4, 8, 70, 6, 20, 0.5, 0.8);
    return L;
  },
  galleon(r) {
    // Cover staging: the ship is the subject — near half the canvas
    // wide, sails reaching into the top third, sea and sky layered
    // around it instead of empty orange above a toy boat.
    const L = [
      el('sun', 13, 15, 2.15, 1, { glow: true }), el('galleon', 47, 46, 4.7, 0),
      el('sailboat', 86, 63, 1.35, 2), el('island', 90, 68, 1.5, 4),
      el('palm', 91, 57, 1.7, 4), el('palm', 82, 61, 1.2, 4, { flip: true }),
      el('barrel', 7, 69, 1.25, 1), el('figure', 15, 67, 1.55, 0),
      // crew and cargo on the hero herself, so her tells are story
      // tells spread across the ship — never a ring of clouds
      el('figure', 35, 53, 1.0, 2), el('cat', 58, 60, 0.9, 3),
      el('lamp', 65, 50, 1.5, 1, { glow: true }), el('barrel', 29, 61, 0.9, 4),
      el('kite', 76, 14, 1.1, 0), el('dog', 23, 70, 0.95, 3),
      el('sailboat', 13, 58, 1.0, 2, { flip: true }),
      el('umbrella', 71, 66, 1.05, 0, { open: true }),
    ];
    scatter(r, L, 'cloud', 5, 22, 94, 6, 22, 1.5, 2.3, 4);
    // birds placed, not scattered into a tangle over the sails
    L.push(el('bird', 30, 19, 0.95, 0), el('bird', 57, 11, 1.1, 2),
      el('bird', 73, 21, 0.9, 1), el('bird', 88, 13, 1.05, 0),
      el('bird', 41, 27, 0.85, 3), el('bird', 66, 29, 0.95, 2));
    L.push(el('wave', 12, 71, 1.35, 2), el('wave', 31, 66, 1.15, 1),
      el('wave', 49, 72, 1.5, 2), el('wave', 65, 67, 1.2, 0),
      el('wave', 79, 73, 1.4, 1), el('wave', 23, 74, 1.1, 0),
      el('wave', 57, 64, 1.05, 2), el('wave', 92, 71, 1.25, 1));
    return L;
  },
  alpine(r) {
    const L = [
      el('sun', 84, 12, 1.5, 1, { glow: true }), el('mountain', 26, 40, 3.2, 3),
      el('mountain', 62, 36, 3.8, 2), el('house', 44, 64, 1.5, 0, { open: true }),
      el('goat', 66, 68, 1.0, 3), el('goat', 74, 70, 0.85, 3, { flip: true }),
      el('figure', 36, 68, 1.1, 0), el('pine', 14, 62, 1.9, 4), el('pine', 88, 60, 2.1, 4),
      el('waterfall', 52, 52, 1.6, 2), el('lamp', 30, 67, 1.15, 1, { glow: true }),
    ];
    scatter(r, L, 'cloud', 3, 10, 90, 5, 15, 1.0, 1.5, 4);
    scatter(r, L, 'bird', 4, 16, 84, 12, 26, 0.7, 1.0);
    scatter(r, L, 'pine', 5, 6, 94, 58, 70, 0.9, 1.5, 5);
    scatter(r, L, 'flower', 4, 20, 84, 68, 73, 0.6, 0.9);
    return L;
  },
  windmill(r) {
    const L = [
      el('sun', 14, 13, 1.6, 1, { glow: true }), el('windmill', 34, 44, 3.2, 3),
      el('house', 68, 62, 1.6, 0, { open: true }), el('cart', 82, 68, 1.3, 1),
      el('figure', 56, 68, 1.1, 2), el('figure', 60, 68, 1.0, 0, { flip: true }),
      el('roundTree', 90, 52, 2.0, 4), el('haystack', 14, 68, 1.3, 1),
      el('kite', 72, 20, 1.1, 0), el('dog', 48, 70, 0.9, 3),
      el('cat', 64, 70, 0.95, 3), el('lamp', 24, 66, 1.15, 1, { glow: true }),
      el('barrel', 76, 69, 0.95, 4), el('goat', 40, 69, 0.95, 3),
    ];
    scatter(r, L, 'cloud', 4, 8, 94, 5, 16, 1.0, 1.6, 4);
    scatter(r, L, 'bird', 4, 20, 88, 12, 28, 0.7, 1.0);
    scatter(r, L, 'flower', 6, 8, 94, 68, 74, 0.6, 0.95);
    return L;
  },
  orchard(r) {
    const L = [
      el('sun', 50, 11, 1.5, 1, { glow: true }), el('house', 84, 58, 1.4, 0, { open: true }),
      el('figure', 40, 66, 1.15, 2), el('ladder', 58, 56, 1.7, 1),
      el('barrel', 64, 69, 1.0, 1), el('barrel', 30, 69, 0.95, 4),
      el('cat', 72, 70, 0.9, 3), el('kite', 20, 18, 1.0, 0),
    ];
    scatter(r, L, 'blossomTree', 6, 10, 92, 44, 58, 1.7, 2.4);
    scatter(r, L, 'bird', 4, 14, 88, 12, 26, 0.7, 1.0);
    scatter(r, L, 'cloud', 3, 10, 90, 5, 14, 1.0, 1.4, 4);
    scatter(r, L, 'flower', 5, 8, 94, 68, 74, 0.6, 0.9);
    return L;
  },
  canyon(r) {
    const L = [
      el('sun', 50, 12, 1.8, 1, { glow: true }), el('mesa', 20, 44, 3.0, 0),
      el('mesa', 80, 40, 3.4, 1), el('river', 50, 68, 2.6, 2),
      el('cactus', 14, 64, 1.5, 4), el('cactus', 90, 66, 1.3, 4, { flip: true }),
      el('horse', 38, 66, 1.4, 0), el('figure', 62, 68, 1.1, 2),
      el('tent', 72, 68, 1.2, 3), el('dog', 50, 70, 0.95, 3),
      el('lamp', 82, 67, 1.1, 1, { glow: true }), el('cat', 26, 70, 0.9, 3),
    ];
    scatter(r, L, 'cloud', 3, 12, 90, 5, 15, 1.0, 1.5, 4);
    scatter(r, L, 'bird', 5, 14, 88, 12, 28, 0.8, 1.2);
    scatter(r, L, 'cactus', 4, 8, 94, 62, 72, 0.7, 1.1, 5);
    scatter(r, L, 'flower', 4, 16, 86, 69, 74, 0.55, 0.85);
    return L;
  },
  stilllife(r) {
    // Seeded stagings: the dominant object, window side and table
    // scale change per painting so the hall is four rooms, not one.
    const v = Math.floor(r() * 4);
    const vaseX = [30, 62, 40, 70][v], bowlX = [58, 34, 68, 42][v];
    const L = [
      el('curtain', v % 2 ? 94 : 6, 30, 2.4, v % 5, { flip: v % 2 === 1 }),
      el('window', v % 2 ? 16 : 84, 22, 1.6, 2, { open: true }),
      el('table', 50, 67, [3.5, 3.1, 3.9, 3.3][v], 4),
      el('vase', vaseX, 49, [3.6, 2.9, 3.2, 3.8][v], v % 5),
      el('fruitBowl', bowlX, 56, [2.9, 3.4, 2.6, 3.1][v], (v + 1) % 5),
      el('bottle', v % 2 ? 80 : 72, 49, 2.5, 4),
      el('book', 44, 60, 1.1, 2), el('candle', v % 2 ? 76 : 24, 54, 1.1, 1, { glow: true }),
      el('cat', v % 2 ? 18 : 82, 68, 1.05, 3), el('globe', v % 2 ? 84 : 16, 58, 1.2, 2),
      el('paintingMini', [52, 38, 62, 46][v], 16, 1.7, 1), el('violin', 64, 61, 1.45, (v + 3) % 5),
    ];
    scatter(r, L, 'flower', 6, vaseX - 10, vaseX + 10, 32, 42, 1.05, 1.45);
    scatter(r, L, 'fruit', 5, bowlX - 8, bowlX + 10, 49, 55, 0.75, 1.05);
    scatter(r, L, 'star', 3, v % 2 ? 8 : 76, v % 2 ? 24 : 92, 12, 28, 0.5, 0.8);
    return L;
  },
  market(r) {
    const L = [
      el('sun', 88, 11, 1.4, 1, { glow: true }), el('tower', 14, 38, 2.8, 3),
      el('stall', 38, 60, 2.0, 0), el('stall', 68, 60, 2.0, 2),
      el('fountain', 53, 68, 1.5, 2), el('cart', 86, 68, 1.3, 1),
      el('umbrella', 26, 54, 1.2, 0), el('lamp', 92, 58, 1.4, 1, { glow: true }),
    ];
    scatter(r, L, 'house', 4, 26, 92, 40, 48, 1.2, 1.7);
    scatter(r, L, 'figure', 6, 20, 88, 64, 71, 0.95, 1.15);
    scatter(r, L, 'bird', 4, 18, 86, 10, 24, 0.7, 1.0);
    scatter(r, L, 'cloud', 3, 24, 90, 5, 14, 1.0, 1.4, 4);
    scatter(r, L, 'fruit', 5, 30, 76, 56, 62, 0.6, 0.9);
    return L;
  },
  bridge(r) {
    const L = [
      el('sun', 50, 30, 1.9, 1, { glow: true }), el('bridge', 50, 58, 3.6, 4),
      el('tower', 12, 42, 2.4, 3), el('spire', 88, 40, 2.6, 0),
      el('sailboat', 30, 68, 1.2, 2), el('sailboat', 72, 70, 1.0, 0, { flip: true }),
      el('lamp', 38, 52, 1.1, 1, { glow: true }), el('lamp', 62, 52, 1.1, 1, { glow: true }),
      el('figure', 50, 53, 1.0, 0), el('cat', 56, 54, 0.8, 3),
    ];
    scatter(r, L, 'house', 4, 20, 84, 40, 47, 1.1, 1.5);
    scatter(r, L, 'bird', 5, 14, 88, 10, 26, 0.7, 1.05);
    scatter(r, L, 'cloud', 3, 10, 90, 5, 15, 1.0, 1.5, 4);
    scatter(r, L, 'wave', 5, 8, 92, 66, 73, 0.9, 1.4, 3);
    return L;
  },
  rooftops(r) {
    const L = [
      el('moon', 86, 12, 1.4, 3, { glow: true }), el('spire', 18, 36, 2.8, 0),
      el('tower', 76, 40, 2.4, 3), el('cat', 44, 52, 1.1, 3),
      el('figure', 58, 50, 1.05, 0), el('kite', 34, 18, 1.1, 1),
      el('lamp', 66, 62, 1.3, 1, { glow: true }), el('chimney', 30, 46, 1.2, 0),
      el('chimney', 88, 52, 1.1, 4),
    ];
    scatter(r, L, 'house', 6, 8, 94, 52, 64, 1.5, 2.1);
    scatter(r, L, 'bird', 4, 16, 80, 12, 28, 0.7, 1.0);
    scatter(r, L, 'star', 5, 8, 70, 6, 22, 0.5, 0.85);
    scatter(r, L, 'cloud', 3, 10, 88, 6, 16, 1.0, 1.4, 4);
    return L;
  },
  fountain(r) {
    const L = [
      el('sun', 14, 12, 1.5, 1, { glow: true }), el('fountain', 50, 56, 2.8, 2),
      el('statue', 50, 34, 1.8, 3), el('column', 12, 40, 2.4, 3),
      el('column', 88, 40, 2.4, 3), el('roundTree', 24, 50, 1.9, 4),
      el('roundTree', 76, 50, 1.9, 4), el('figure', 34, 68, 1.1, 0),
      el('figure', 66, 68, 1.05, 2, { flip: true }), el('dog', 58, 70, 0.9, 3),
      el('umbrella', 82, 62, 1.15, 0), el('cat', 42, 70, 0.95, 3),
      el('lamp', 16, 66, 1.15, 1, { glow: true }), el('vase', 92, 68, 1.0, 0),
      el('figure', 24, 69, 1.0, 0), el('kite', 68, 16, 1.0, 1), el('bottle', 8, 70, 1.0, 4),
    ];
    scatter(r, L, 'bird', 4, 18, 84, 10, 24, 0.7, 1.0);
    scatter(r, L, 'cloud', 3, 16, 88, 5, 14, 1.0, 1.4, 4);
    scatter(r, L, 'flower', 6, 8, 94, 68, 74, 0.6, 0.9);
    return L;
  },
  observatory(r) {
    const L = [
      el('moon', 82, 13, 1.7, 3, { glow: true }), el('dome', 38, 52, 2.8, 3),
      el('telescope', 62, 58, 1.9, 1), el('figure', 54, 68, 1.1, 0),
      el('pine', 12, 60, 2.0, 4), el('pine', 90, 62, 1.8, 4),
      el('lamp', 70, 68, 1.2, 1, { glow: true }), el('planet', 20, 16, 1.3, 2),
      el('house', 78, 66, 1.2, 2, { open: true }),
    ];
    scatter(r, L, 'star', 9, 6, 94, 5, 34, 0.5, 0.95);
    scatter(r, L, 'pine', 4, 6, 96, 62, 70, 0.9, 1.4, 5);
    scatter(r, L, 'cloud', 3, 12, 88, 8, 18, 1.0, 1.4, 4);
    return L;
  },
  balloon(r) {
    const L = [
      el('sun', 86, 12, 1.5, 1, { glow: true }), el('balloon', 38, 30, 3.0, 0),
      el('balloon', 72, 20, 1.7, 2), el('house', 16, 64, 1.4, 0, { open: true }),
      el('roundTree', 84, 58, 1.9, 4), el('sailboat', 58, 68, 1.2, 2),
      el('figure', 30, 68, 1.1, 0), el('dog', 36, 70, 0.9, 3),
      el('kite', 56, 16, 1.0, 1), el('cat', 46, 70, 0.95, 3),
      el('house', 68, 64, 1.25, 2, { open: true }), el('lamp', 22, 66, 1.15, 1, { glow: true }),
      el('barrel', 76, 69, 0.95, 4), el('goat', 90, 69, 0.95, 3, { flip: true }),
    ];
    scatter(r, L, 'cloud', 5, 8, 94, 6, 30, 1.0, 1.6, 4);
    scatter(r, L, 'bird', 5, 12, 90, 12, 32, 0.7, 1.05);
    scatter(r, L, 'wave', 4, 30, 92, 68, 73, 0.9, 1.3, 3);
    scatter(r, L, 'flower', 4, 8, 40, 69, 74, 0.6, 0.9);
    return L;
  },
  winter(r) {
    const L = [
      el('moon', 14, 12, 1.4, 3, { glow: true }), el('house', 30, 58, 1.9, 0, { open: true }),
      el('house', 68, 60, 1.7, 2), el('spire', 88, 44, 2.4, 4),
      el('snowman', 50, 66, 1.4, 3), el('lamp', 42, 62, 1.3, 1, { glow: true }),
      el('lamp', 78, 64, 1.2, 1, { glow: true }), el('figure', 58, 68, 1.05, 0),
      el('dog', 64, 70, 0.9, 3), el('cart', 16, 68, 1.2, 1),
    ];
    scatter(r, L, 'pine', 6, 6, 96, 54, 68, 1.2, 2.0, 5);
    scatter(r, L, 'star', 6, 20, 94, 5, 24, 0.5, 0.85);
    scatter(r, L, 'bird', 3, 30, 80, 12, 26, 0.7, 1.0);
    return L;
  },
  pier(r) {
    const L = [
      el('moon', 30, 16, 1.9, 3, { glow: true }), el('moon', 72, 12, 1.1, 3, { glow: true }),
      el('lighthouse', 90, 44, 2.2, 0, { glow: true }), el('pier', 44, 62, 3.0, 4),
      el('figure', 36, 56, 1.1, 0), el('figure', 48, 56, 1.05, 2, { flip: true }),
      el('lamp', 24, 54, 1.3, 1, { glow: true }), el('lamp', 62, 54, 1.3, 1, { glow: true }),
      el('sailboat', 14, 66, 1.2, 2), el('cat', 54, 58, 0.85, 3),
      el('barrel', 80, 68, 0.95, 1), el('dog', 68, 59, 0.9, 3),
      el('house', 8, 56, 1.15, 2, { open: true }), el('kite', 52, 18, 1.0, 0),
      el('figure', 30, 57, 1.0, 1), el('umbrella', 76, 57, 1.0, 0, { open: true }),
    ];
    scatter(r, L, 'star', 8, 6, 94, 5, 30, 0.5, 0.9);
    scatter(r, L, 'wave', 6, 4, 96, 64, 73, 0.9, 1.5, 3);
    scatter(r, L, 'bird', 3, 40, 86, 14, 28, 0.7, 1.0);
    return L;
  },
};

const TELL_LABEL = {
  vanished: (t) => `The ${t} was painted out`,
  appeared: (t) => `A ${t} appeared from nowhere`,
  recolored: (t) => `The ${t} wears the wrong pigment`,
  moved: (t) => `The ${t} shifted from its place`,
  grown: (t) => `The ${t} grew too grand`,
  shrunk: (t) => `The ${t} shrank shyly`,
  flipped: (t) => `The ${t} faces the wrong way`,
  opened: (t) => `The ${t} was opened wrongly`,
  restriped: (t) => `The ${t} was restriped`,
  signature: () => 'The signature is not his hand',
  shadow: (t) => `The ${t} casts a false shadow`,
  counted: (t) => `One ${t} too many`,
  tilted: (t) => `The ${t} leans off true`,
  relit: (t) => `The ${t} burns that should be dark`,
};

const PRETTY = {
  sun: 'sun', moon: 'moon', cloud: 'cloud', bird: 'bird', star: 'star', planet: 'planet',
  mountain: 'peak', mesa: 'mesa', pine: 'pine', roundTree: 'tree', blossomTree: 'blossom tree',
  house: 'house', tower: 'tower', spire: 'spire', lighthouse: 'lighthouse', ship: 'ship',
  galleon: 'galleon', sailboat: 'sailboat', wave: 'wave', figure: 'figure', sitter: 'sitter',
  hat: 'hat', horse: 'horse', goat: 'goat', vase: 'vase', fruitBowl: 'fruit bowl', fruit: 'fruit',
  flower: 'flower', bottle: 'bottle', book: 'book', candle: 'candle', bridge: 'bridge',
  windmill: 'windmill', balloon: 'balloon', kite: 'kite', cat: 'cat', dog: 'dog', lamp: 'lamp',
  fountain: 'fountain', statue: 'statue', column: 'column', curtain: 'curtain',
  chandelier: 'chandelier', table: 'table', window: 'window', umbrella: 'umbrella',
  cart: 'cart', barrel: 'barrel', haystack: 'haystack', waterfall: 'waterfall', cactus: 'cactus',
  palm: 'palm', island: 'island', river: 'river', tent: 'tent', stall: 'market stall',
  chimney: 'chimney', dome: 'observatory dome', telescope: 'telescope', snowman: 'snowman',
  pier: 'pier', ladder: 'ladder', globe: 'globe', paintingMini: 'little painting', violin: 'violin',
  signature: 'signature',
};

// Build one painting: original elements + registered tells + forgery.
export function buildPainting(p) {
  const r = rng(p.seed);
  const original = RECIPES[p.genre](r);
  // Seeded composition jitter so no two canvases share a layout.
  for (const e of original) {
    e.x += (r() - 0.5) * 3; e.y += (r() - 0.5) * 2;
    e.x = Math.max(4, Math.min(96, e.x)); e.y = Math.max(5, Math.min(72, e.y));
  }
  original.push(el('signature', 87, 68.5, 1.0, 4));

  const tellCount = 13 + (p.id % 4); // 13..16 tells per painting
  const order = original.map((_, i) => i);
  // Shuffle with the painting seed, signature always included.
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]];
  }
  const sigIdx = original.length - 1;
  // Stage the story tells first: heroes, figures and lit things are
  // picked before scatter (clouds, waves), so the rings a player
  // earns read as a forger's mistakes, not weather. The kind
  // multiset per painting is unchanged — kinds are only matched to
  // the elements they dramatise best (flipped flags, restriped sun,
  // a figure's false shadow), so every total stays exact.
  const HERO = new Set(['galleon', 'ship', 'sitter', 'lighthouse', 'windmill', 'balloon',
    'bridge', 'fountain', 'dome', 'mesa', 'mountain', 'tower', 'spire', 'stall', 'pier']);
  // Everything that is not weather/water scatter is a story element:
  // figures, animals, props and architecture carry the tells. Scatter
  // is penalised hard — a circled cloud tells no forger story, and
  // recipes now hold enough story elements that scatter is only ever
  // a last resort (birds/flowers least-bad: vanished/counted reads).
  const SCATTER_PENALTY = { cloud: 46, wave: 46, star: 42, flower: 30, fruit: 30, bird: 20 };
  const stageScore = (e) => (HERO.has(e.t) ? 34 : 22)
    + e.s * 6 - (SCATTER_PENALTY[e.t] || 0);
  const candidates = order.filter((i) => i !== sigIdx)
    .map((i) => ({ i, s: stageScore(original[i]) + r() * 5 }))
    .sort((a, b) => b.s - a.s).map((o) => o.i);
  const picked = [sigIdx, ...candidates].slice(0, tellCount);

  const forgery = original.map((e) => ({ ...e }));
  const NONSIG = KINDS.filter((k) => k.id !== 'signature').map((k) => k.id);
  const kindList = picked.map((idx, k) => (idx === sigIdx ? 'signature'
    : NONSIG[(p.id * 5 + k * 3) % NONSIG.length]));
  const PREF = {
    flipped: { galleon: 100, ship: 100, sailboat: 95, figure: 82, sitter: 80, tower: 72, tent: 72, cat: 62, dog: 62, horse: 62, bird: 45 },
    restriped: { sun: 100, moon: 96, lighthouse: 88, stall: 86, balloon: 84, galleon: 38, ship: 38, sailboat: 60, curtain: 66 },
    shadow: { figure: 96, sitter: 92, cat: 84, dog: 84, horse: 84, goat: 80, house: 68, pine: 62, roundTree: 62, cloud: -60, bird: -60, sun: -60, moon: -60, star: -60 },
    vanished: { sailboat: 90, cat: 86, figure: 84, bird: 78, dog: 80, kite: 76, cloud: 34, wave: 30 },
    appeared: { sailboat: 88, cat: 84, bird: 82, star: 78, kite: 78, figure: 76, cloud: 36, wave: 32 },
    recolored: { hat: 92, vase: 90, sitter: 86, figure: 84, flower: 80, fruit: 78, palm: 72, roundTree: 70, cloud: 18, wave: 22 },
    grown: { palm: 86, pine: 84, roundTree: 84, mountain: 82, galleon: 80, figure: 78, cloud: 30, wave: 28 },
    shrunk: { palm: 84, pine: 82, lighthouse: 84, figure: 78, ship: 78, cloud: 30, wave: 28 },
    moved: { sailboat: 92, cat: 88, figure: 86, ship: 84, island: 64, house: 60, cloud: 30, wave: 26 },
    opened: { house: 100, window: 98, book: 96, umbrella: 94, curtain: 88, table: 84, bottle: 82, tower: 80, tent: 80, stall: 78, cloud: -70, bird: -70, wave: -70, sun: -50 },
    relit: { lamp: 100, candle: 98, lighthouse: 96, chandelier: 92, window: 86, house: 84, sun: 8, moon: 8, bird: -70, cloud: -70, wave: -70 },
    counted: { bird: 90, flower: 86, fruit: 84, pine: 80, barrel: 80, star: 76, wave: 42, cloud: 46 },
    tilted: { lighthouse: 92, tower: 90, spire: 88, figure: 84, pine: 80, ship: 80, galleon: 80, bird: 34, cloud: 26 },
  };
  // Hard sense rules: a kind only lands where it visibly happens.
  // Opened needs a door/lid, relit needs a lamp, a shadow needs
  // ground, flipped needs an asymmetric subject (a flipped vase is
  // invisible), recolored needs a painter that uses the accent.
  // No more opened clouds, relit waves or tilted water.
  const KIND_OK = {
    opened: new Set(['window', 'book', 'house', 'umbrella', 'stall', 'dome', 'curtain', 'table', 'bottle', 'barrel', 'tower', 'windmill', 'tent']),
    relit: new Set(['lamp', 'candle', 'lighthouse', 'chandelier', 'window', 'house', 'tower', 'spire', 'windmill', 'dome', 'sun', 'moon']),
    shadow: new Set(['figure', 'sitter', 'cat', 'dog', 'horse', 'goat', 'house', 'pine', 'roundTree', 'blossomTree', 'statue', 'snowman', 'lighthouse', 'tower', 'windmill', 'vase', 'fruitBowl', 'table', 'column', 'fountain', 'barrel', 'cart', 'stall', 'umbrella', 'lamp', 'cactus', 'palm', 'haystack', 'tent']),
    restriped: new Set(['sun', 'moon', 'lighthouse', 'stall', 'balloon', 'galleon', 'ship', 'sailboat', 'curtain', 'umbrella', 'kite', 'hat', 'tent', 'figure', 'sitter', 'vase', 'bottle', 'book', 'table', 'barrel', 'cart', 'fruitBowl', 'globe']),
    flipped: new Set(['galleon', 'ship', 'sailboat', 'figure', 'sitter', 'cat', 'dog', 'horse', 'goat', 'bird', 'tower', 'tent', 'house', 'windmill', 'balloon', 'kite', 'umbrella', 'statue', 'telescope', 'ladder', 'cart', 'violin', 'hat', 'curtain', 'palm', 'island']),
    recolored: new Set(['hat', 'vase', 'sitter', 'figure', 'flower', 'fruit', 'palm', 'roundTree', 'blossomTree', 'pine', 'house', 'tower', 'spire', 'lighthouse', 'ship', 'galleon', 'sailboat', 'cat', 'dog', 'horse', 'goat', 'bird', 'balloon', 'kite', 'umbrella', 'fruitBowl', 'bottle', 'book', 'bridge', 'windmill', 'fountain', 'statue', 'column', 'curtain', 'table', 'window', 'stall', 'cart', 'barrel', 'haystack', 'chimney', 'dome', 'snowman', 'pier', 'globe', 'paintingMini', 'violin', 'tent', 'mountain', 'mesa', 'cactus', 'island', 'river', 'planet', 'ladder']),
    tilted: new Set(['lighthouse', 'tower', 'spire', 'figure', 'sitter', 'pine', 'roundTree', 'blossomTree', 'ship', 'galleon', 'sailboat', 'house', 'windmill', 'column', 'statue', 'chimney', 'ladder', 'telescope', 'umbrella', 'lamp', 'candle', 'vase', 'bottle', 'book', 'hat', 'cat', 'dog', 'horse', 'goat', 'snowman', 'balloon', 'kite', 'table', 'globe', 'violin', 'fruitBowl', 'barrel', 'cart', 'stall', 'fountain', 'dome', 'bridge', 'pier', 'mesa', 'mountain', 'palm', 'cactus', 'tent', 'curtain', 'window', 'paintingMini', 'chandelier', 'haystack']),
  };
  const assigned = new Map([[sigIdx, 'signature']]);
  const pairs = [];
  kindList.forEach((kind, k) => {
    if (kind === 'signature') return;
    picked.forEach((idx) => {
      if (idx === sigIdx) return;
      const e = original[idx];
      let score = ((PREF[kind] || {})[e.t] ?? 50) + e.s * 2;
      if (KIND_OK[kind] && !KIND_OK[kind].has(e.t)) score -= 220;
      if (SCATTER_PENALTY[e.t]) score -= SCATTER_PENALTY[e.t];
      pairs.push({ kind, k, idx, score });
    });
  });
  // Assign scarcest kinds first: a flipped slot with only four
  // asymmetric subjects must claim one before recolored/moved slots
  // (which fit almost anything) steal them all — plain score-greedy
  // left flipped vases and relit islands behind.
  const slotOptions = new Map();
  for (const pr of pairs) {
    if (!slotOptions.has(pr.k)) slotOptions.set(pr.k, []);
    slotOptions.get(pr.k).push(pr);
  }
  const slots = [...slotOptions.entries()].map(([k, opts]) => ({
    k,
    opts: opts.sort((a, b) => b.score - a.score),
    okCount: opts.filter((o) => o.score > -100).length,
  })).sort((a, b) => a.okCount - b.okCount);
  for (const slot of slots) {
    const pick = slot.opts.find((o) => !assigned.has(o.idx));
    if (pick) assigned.set(pick.idx, pick.kind);
  }
  const tells = picked.map((idx) => {
    const kind = assigned.get(idx);
    const e = forgery[idx];
    const base = original[idx];
    if (kind === 'vanished') e.hidden = true;
    else if (kind === 'appeared') { base.hidden = true; e.hidden = false; }
    else if (kind === 'recolored') e.c = (e.c + 2) % 5;
    else if (kind === 'moved') { e.x += e.x < 50 ? 7 : -7; e.y += e.y < 38 ? 3.5 : -3.5; }
    else if (kind === 'grown') e.s *= 1.45;
    else if (kind === 'shrunk') e.s *= 0.6;
    else if (kind === 'flipped') e.flip = !e.flip;
    else if (kind === 'opened') e.open = !e.open;
    else if (kind === 'restriped') e.stripe = !e.stripe;
    else if (kind === 'signature') e.stripe = true;
    else if (kind === 'shadow') e.shadowDx = 5;
    else if (kind === 'counted') forgery.push({ ...e, x: e.x + 6.5, y: e.y + 1.5, s: e.s * 0.9 });
    else if (kind === 'tilted') e.rot = 0.38;
    else if (kind === 'relit') e.glow = !e.glow;
    return {
      idx, kind, x: base.x, y: base.y,
      fx: e.x, fy: e.y,
      // ring sized to the subject, capped so neighbouring rings in a
      // busy corner stay separate circles, not one gold tangle
      rad: Math.round(Math.max(26, Math.min(54, 17 + base.s * 7.5))),
      label: kind === 'flipped' && ['galleon', 'ship', 'sailboat'].includes(base.t)
        ? 'The flags face the wrong way'
        : TELL_LABEL[kind](PRETTY[base.t] || base.t),
    };
  });

  return { ...p, original, forgery, tells, par: 55 + tellCount * 9, limit: 300 };
}

export const GALLERY = PAINTINGS.map(buildPainting);

export const COUNTS = {
  paintings: GALLERY.length,
  tells: GALLERY.reduce((n, p) => n + p.tells.length, 0),
  kinds: KINDS.length,
  tools: TOOLS.length,
  medals: MEDALS.length,
  wings: WINGS.length,
  perPainting: GALLERY.map((p) => p.tells.length),
  kindTotals: Object.fromEntries(KINDS.map((k) => [
    k.id, GALLERY.reduce((n, p) => n + p.tells.filter((t) => t.kind === k.id).length, 0),
  ])),
};
