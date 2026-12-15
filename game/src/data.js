// TWIN TOADSTOOLS data — every count in the game is counted from here.
// One village is lying: the impostor rebuilt it overnight. 36 twin
// villages, 10 overnight changes hidden in each, 14 kinds of change.
(function (root) {
  'use strict';
  function rng(seed) { let a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  const GROVES = [
    { name: 'POPPY HOLLOW', sky: '#bfe8f2', hill: '#8fd07a', ground: '#6fbf5e', accent: '#e85d4f' },
    { name: 'EMBER POND', sky: '#fde3b8', hill: '#a8d97c', ground: '#7cc464', accent: '#f08a2e' },
    { name: 'VIOLET SHADE', sky: '#d9d2f7', hill: '#8fc98a', ground: '#68b877', accent: '#8b5fc7' },
    { name: 'MINT BROOK', sky: '#c2f0e4', hill: '#93d68f', ground: '#6ec06a', accent: '#2ea8a0' },
    { name: 'ROSE THICKET', sky: '#fbd9e2', hill: '#9ed184', ground: '#74bd62', accent: '#e04f7e' },
    { name: 'MOON CAPS', sky: '#c9d4f5', hill: '#7fb98d', ground: '#5fae72', accent: '#4f6fd8' },
  ];
  const SCENE_NAMES = [
    'Poppy Lane', 'The Big Cap', 'Snail Crossing', 'Frog Door', 'Lantern Row', 'First Dew',
    'Ember Well', 'Pond Steps', 'Barrel Yard', 'Warm Windows', 'The Long Fence', 'Dusk Market',
    'Violet Roof', 'Shy Mushrooms', 'The Signpost', 'Acorn Alley', 'Butterfly Gate', 'Deep Shade',
    'Mint Bridge', 'Brook Stones', 'Lily Corner', 'The Round Door', 'Fern Steps', 'Cool Morning',
    'Rose Arch', 'Thicket Path', 'Berry Barrels', 'The Twin Oaks', 'Petal Yard', 'High Caps',
    'Moon Lanterns', 'Sleepy Snail', 'Star Windows', 'The Night Well', 'Last Firefly', 'Dawn Gate',
  ];
  const KINDS = [
    { id: 'vanished', label: 'VANISHED', blurb: 'It was there yesterday. Gone.' },
    { id: 'appeared', label: 'APPEARED', blurb: 'Nobody planted that overnight.' },
    { id: 'recolored', label: 'RECOLORED', blurb: 'Same cap, wrong paint.' },
    { id: 'moved', label: 'MOVED', blurb: 'It shuffled three steps over.' },
    { id: 'grown', label: 'GROWN', blurb: 'It grew a whole size overnight.' },
    { id: 'shrunk', label: 'SHRUNK', blurb: 'It shrank in the wash.' },
    { id: 'flipped', label: 'FLIPPED', blurb: 'Facing the wrong way round.' },
    { id: 'opened', label: 'OPENED', blurb: 'That door was shut at dusk.' },
    { id: 'restriped', label: 'RESTRIPED', blurb: 'The spots were repainted.' },
    { id: 'doubled', label: 'DOUBLED', blurb: 'Now there are two of it.' },
    { id: 'tilted', label: 'TILTED', blurb: 'Leaning like it is listening.' },
    { id: 'relit', label: 'RELIT', blurb: 'The lamp changed its mind.' },
    { id: 'shadowed', label: 'SHADOWED', blurb: 'A shadow with no owner.' },
    { id: 'hatted', label: 'HATTED', blurb: 'Someone left it a party hat.' },
  ];
  // which element types each kind can visibly change
  const COMPAT = {
    vanished: ['flower', 'stone', 'barrel', 'lantern', 'mushroom', 'butterfly', 'bird', 'acorn', 'sign'],
    appeared: ['flower', 'mushroom', 'stone', 'barrel', 'butterfly', 'acorn', 'lantern'],
    recolored: ['house', 'mushroom', 'snail', 'frog', 'flower', 'tree', 'barrel', 'sign'],
    moved: ['snail', 'frog', 'barrel', 'sign', 'lantern', 'stone', 'mushroom', 'flower'],
    grown: ['mushroom', 'flower', 'tree', 'snail', 'frog', 'stone', 'acorn'],
    shrunk: ['house', 'tree', 'mushroom', 'snail', 'frog', 'barrel'],
    flipped: ['snail', 'frog', 'bird', 'sign', 'butterfly'],
    opened: ['house', 'well', 'barrel'],
    restriped: ['house', 'mushroom', 'snail'],
    doubled: ['flower', 'mushroom', 'stone', 'butterfly', 'acorn', 'lantern'],
    tilted: ['sign', 'lantern', 'tree', 'house', 'mushroom', 'barrel'],
    relit: ['lantern', 'house', 'sun'],
    shadowed: ['snail', 'frog', 'well', 'sign', 'barrel'],
    hatted: ['snail', 'frog', 'mushroom', 'stone', 'house', 'tree'],
  };
  const TOOLS = [
    { id: 'loupe', label: 'LOUPE', icon: '◎', charges: 3, blurb: 'Rings one hidden change' },
    { id: 'fireflies', label: 'FIREFLIES', icon: '✦', charges: 2, blurb: 'Flashes the right quarter' },
    { id: 'spore', label: 'SPORE DUST', icon: '✿', charges: 2, blurb: 'Glows repainted changes' },
    { id: 'moon', label: 'MOON DIAL', icon: '☾', charges: 2, blurb: 'Winds dawn back 20s' },
    { id: 'soft', label: 'SOFT STEP', icon: '♥', charges: 2, blurb: 'Forgives wrong clicks' },
    { id: 'goldcap', label: 'GOLD CAP', icon: '★', charges: 1, blurb: 'Double score for 20s' },
    { id: 'list', label: 'VILLAGE LIST', icon: '☰', charges: 2, blurb: 'Names the kinds left' },
    { id: 'freeze', label: 'DAWN FREEZE', icon: '❄', charges: 1, blurb: 'Freezes dawn for 15s' },
  ];
  const CAP_COLORS = ['#e85d4f', '#f08a2e', '#8b5fc7', '#2ea8a0', '#e04f7e', '#4f6fd8', '#e8b93e', '#5fae72'];
  const ALT = { '#e85d4f': '#4f6fd8', '#f08a2e': '#8b5fc7', '#8b5fc7': '#e8b93e', '#2ea8a0': '#e04f7e', '#e04f7e': '#2ea8a0', '#4f6fd8': '#f08a2e', '#e8b93e': '#e85d4f', '#5fae72': '#e04f7e' };

  // Fixed, hand-composed village layout (panel coords 404x540).
  // Giant eyed subjects front and centre; small props fill the frame.
  function layout(seed, grove) {
    const r = rng(seed);
    const cap = () => CAP_COLORS[Math.floor(r() * CAP_COLORS.length)];
    const E = (id, type, x, y, s, color) => ({ id, type, x, y, s, color: color || cap(), flip: 1, rot: 0, open: false, lit: true, spots: Math.floor(r() * 3), visible: true, shadow: false, hat: false, doubled: false });
    return [
      E('sun', 'sun', 348, 62, 1, '#ffd94d'),
      E('cloud1', 'cloud', 78, 58, 1, '#ffffff'),
      E('cloud2', 'cloud', 232, 42, 0.75, '#ffffff'),
      E('bird', 'bird', 168, 92, 1, grove.accent),
      E('treeL', 'tree', 44, 218, 1.05, '#4e9e52'),
      E('treeR', 'tree', 364, 210, 0.95, '#5fae5a'),
      E('houseBack', 'house', 202, 196, 0.62),
      E('houseL', 'house', 104, 318, 1.28),
      E('houseR', 'house', 302, 308, 1.18),
      E('well', 'well', 202, 352, 1, '#9a7b5f'),
      E('lanternL', 'lantern', 28, 356, 1, '#ffb84d'),
      E('lanternR', 'lantern', 378, 348, 1, '#ffb84d'),
      E('sign', 'sign', 202, 420, 0.92, '#c98d54'),
      E('fence', 'fence', 96, 408, 0.85, '#c98d54'),
      E('barrel', 'barrel', 356, 402, 0.88, '#b07a45'),
      E('snail', 'snail', 92, 488, 1.25),
      E('frog', 'frog', 322, 492, 1.15, '#69c24f'),
      E('mush1', 'mushroom', 178, 492, 0.9),
      E('mush2', 'mushroom', 238, 500, 0.7),
      E('flower1', 'flower', 36, 452, 1, '#e04f7e'),
      E('flower2', 'flower', 368, 458, 1, '#8b5fc7'),
      E('flower3', 'flower', 150, 448, 0.85, '#e8b93e'),
      E('stone', 'stone', 262, 452, 1, '#b9c4c9'),
      E('butterfly', 'butterfly', 262, 150, 1, '#e04f7e'),
      E('acorn', 'acorn', 52, 508, 1, '#c98d54'),
    ];
  }

  function applyKind(el, kind) {
    const e = Object.assign({}, el);
    switch (kind) {
      case 'vanished': e.visible = false; break;
      case 'appeared': e.visible = true; break; // left side starts hidden (see buildScene)
      case 'recolored': e.color = ALT[e.color] || '#4f6fd8'; break;
      case 'moved': e.x += e.x < 202 ? 38 : -38; break;
      case 'grown': e.s = +(e.s * 1.5).toFixed(3); break;
      case 'shrunk': e.s = +(e.s * 0.55).toFixed(3); break;
      case 'flipped': e.flip = -1; break;
      case 'opened': e.open = true; break;
      case 'restriped': e.spots = (e.spots + 1) % 3; break;
      case 'doubled': e.doubled = true; break;
      case 'tilted': e.rot = 0.3; break;
      case 'relit': e.lit = !e.lit; break;
      case 'shadowed': e.shadow = true; break;
      case 'hatted': e.hat = true; break;
    }
    return e;
  }

  function buildScene(idx) {
    const grove = GROVES[Math.floor(idx / 6)];
    const seed = 1000 + idx * 7919;
    const r = rng(seed ^ 0x9e37);
    const left = layout(seed, grove);
    const right = left.map(e => Object.assign({}, e));
    // 10 changes: kinds rotate through all 14 so every kind is well used
    const kindIds = [];
    for (let i = 0; i < 10; i++) kindIds.push(KINDS[(idx * 3 + i) % KINDS.length].id);
    const used = new Set();
    const diffs = [];
    for (const kind of kindIds) {
      const pool = left.filter(e => COMPAT[kind].includes(e.type) && !used.has(e.id));
      if (!pool.length) continue;
      const el = pool[Math.floor(r() * pool.length)];
      used.add(el.id);
      const ri = right.findIndex(e => e.id === el.id);
      if (kind === 'appeared') left[left.findIndex(e => e.id === el.id)].visible = false;
      right[ri] = applyKind(right[ri], kind);
      const L = left.find(e => e.id === el.id), R = right[ri];
      diffs.push({
        n: diffs.length + 1, kind, elementId: el.id, type: el.type,
        x: (L.x + R.x) / 2, y: (L.y + R.y) / 2,
        radius: Math.max(34, 44 * Math.max(L.s, R.s)),
        label: KINDS.find(k => k.id === kind).label + ': the ' + el.type,
      });
    }
    return { idx, name: SCENE_NAMES[idx], grove, par: 150, left, right, diffs };
  }

  const SCENES = SCENE_NAMES.map((_, i) => buildScene(i));
  const COUNTS = {
    scenes: SCENES.length,
    diffs: SCENES.reduce((a, s) => a + s.diffs.length, 0),
    kinds: KINDS.length,
    tools: TOOLS.length,
    medals: SCENES.length * 2,
    stars: SCENES.length * 3,
    groves: GROVES.length,
    props: SCENES.reduce((a, s) => a + s.left.length, 0),
  };
  const api = { GROVES, SCENE_NAMES, KINDS, COMPAT, TOOLS, SCENES, COUNTS, buildScene, applyKind };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.TwinData = api;
})(typeof window !== 'undefined' ? window : globalThis);
