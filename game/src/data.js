// TIDEPOOL — scene data. One pool, twelve tides.
// The left panel is the base scene. The right panel ("the twin") is the
// same entity list with the scene's registered differences applied, so
// every difference is exact, countable and clickable. Nothing is faked:
// counts shown in the game are computed from this file.

export const PANEL_W = 600;
export const PANEL_H = 540;

// Deterministic RNG so a scene always renders the same pool.
function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Anchor slots for every creature in the pool. [type, x, y, size, colours]
// The pool is the same beloved place in all twelve scenes; the tide, the
// light and the jitter change around it.
const SLOTS = [
  ['lighthouse', 502, 168, 1.0, ['#e8e3d5']],
  ['boat', 148, 212, 1.0, ['#f4ead2']],
  ['jelly', 428, 198, 0.9, ['#f2a7c3']],
  ['jelly', 262, 188, 0.7, ['#a7d8f2']],
  ['bird', 120, 74, 1.0, ['#33475e']],
  ['bird', 196, 52, 0.8, ['#33475e']],
  ['bird', 392, 64, 0.9, ['#33475e']],
  ['cloud', 150, 66, 1.1, ['#ffffff']],
  ['cloud', 420, 48, 0.9, ['#ffffff']],
  ['cloud', 300, 92, 0.7, ['#ffffff']],
  ['weed', 86, 438, 1.1, ['#2e8b6e']],
  ['weed', 532, 436, 1.2, ['#35a06f']],
  ['weed', 198, 486, 0.9, ['#57b06a']],
  ['weed', 402, 490, 1.0, ['#2e8b6e']],
  ['weed', 58, 386, 0.8, ['#57b06a']],
  ['weed', 548, 372, 0.85, ['#35a06f']],
  ['coral', 108, 408, 1.0, ['#ff8a7a']],
  ['coral', 506, 410, 1.1, ['#ff7a9e']],
  ['coral', 356, 508, 0.8, ['#ffb26b']],
  ['anemone', 222, 458, 1.0, ['#c77dff']],
  ['anemone', 364, 472, 1.1, ['#ff7ab6']],
  ['anemone', 152, 502, 0.85, ['#4cc9f0']],
  ['anemone', 478, 402, 0.9, ['#ffd166']],
  ['fish', 232, 412, 1.0, ['#ff9f43']],
  ['fish', 332, 396, 0.9, ['#54c8e8']],
  ['fish', 414, 424, 1.05, ['#ff6b81']],
  ['fish', 282, 442, 0.8, ['#ffd166']],
  ['fish', 372, 452, 0.75, ['#7ee08a']],
  ['seahorse', 266, 428, 0.95, ['#ffb26b']],
  ['seahorse', 438, 388, 0.85, ['#c77dff']],
  ['crab', 112, 332, 1.15, ['#e8553e']],
  ['crab', 468, 324, 1.0, ['#f0763a']],
  ['crab', 298, 508, 0.9, ['#d94f6a']],
  ['star', 182, 382, 1.05, ['#ff9f43']],
  ['star', 422, 434, 0.95, ['#c77dff']],
  ['star', 92, 454, 0.9, ['#ff6b81']],
  ['star', 522, 472, 1.0, ['#ffd166']],
  ['urchin', 172, 434, 0.9, ['#3b2d5c']],
  ['urchin', 456, 458, 1.0, ['#243b6b']],
  ['urchin', 322, 502, 0.8, ['#5c2d4e']],
  ['hermit', 142, 488, 1.0, ['#e8a87c']],
  ['hermit', 492, 502, 0.9, ['#a8d8a8']],
  ['shell', 252, 506, 1.0, ['#f7c8d8']],
  ['shell', 344, 510, 0.9, ['#c8e6f7']],
  ['shell', 122, 508, 0.85, ['#f7e3b0']],
  ['shell', 452, 506, 1.05, ['#d8c8f7']],
  ['shell', 300, 472, 0.8, ['#f7b0a0']],
];

// Difference recipes. op kinds: move / color / vanish / appear / open /
// flip / grow / shrink / stripes. `nth` picks the n-th entity of a type.
const D = {
  move: (type, nth, dx, dy, label) => ({ op: 'move', type, nth, dx, dy, label }),
  color: (type, nth, to, label) => ({ op: 'color', type, nth, to, label }),
  vanish: (type, nth, label) => ({ op: 'vanish', type, nth, label }),
  appear: (type, x, y, s, to, label) => ({ op: 'appear', type, x, y, s, to, label }),
  open: (nth, label) => ({ op: 'open', type: 'shell', nth, label }),
  flip: (type, nth, label) => ({ op: 'flip', type, nth, label }),
  grow: (type, nth, f, label) => ({ op: 'grow', type, nth, f, label }),
  shrink: (type, nth, f, label) => ({ op: 'shrink', type, nth, f, label }),
  stripes: (to, label) => ({ op: 'stripes', type: 'lighthouse', nth: 0, to, label }),
};

export const SCENES = [
  {
    name: 'Dawn Pool', hour: '6 AM · FIRST LIGHT', seed: 1101,
    sky: ['#ffd9a0', '#fff3d6'], sea: '#7fd4c1', pool: '#5ec8b4', deep: '#2a9d8f',
    sand: '#f2dfae', rock: '#8a7a68', rockDark: '#66584a', sun: [96, 84, 34, '#ffb703'],
    mood: 'rays', diffs: [
      D.move('crab', 0, 74, -30, 'The crab climbed a new rock'),
      D.color('star', 0, '#4cc9f0', 'The starfish turned blue'),
      D.open(0, 'The clam opened its shell'),
      D.vanish('fish', 2, 'A pink fish slipped away'),
      D.color('boat', 0, '#ff6b81', 'The paper boat turned pink'),
      D.grow('anemone', 1, 1.55, 'The anemone bloomed bigger'),
      D.vanish('bird', 1, 'A gull flew off'),
    ],
  },
  {
    name: 'Morning Kelp', hour: '8 AM · KELP SWAY', seed: 2202,
    sky: ['#aee3f5', '#e8f9ff'], sea: '#4fb8d9', pool: '#3fb6c9', deep: '#1d7a9e',
    sand: '#f5e6b8', rock: '#7d7468', rockDark: '#5a5248', sun: [520, 70, 30, '#ffd93d'],
    mood: 'rays', diffs: [
      D.move('hermit', 0, 66, 6, 'The hermit crab moved house'),
      D.color('anemone', 0, '#ffd166', 'The anemone turned gold'),
      D.vanish('urchin', 1, 'A sea urchin rolled away'),
      D.flip('boat', 0, 'The paper boat turned around'),
      D.color('fish', 0, '#c77dff', 'The orange fish turned purple'),
      D.appear('star', 300, 352, 0.9, '#ff6b81', 'A new starfish arrived'),
      D.shrink('weed', 1, 0.55, 'The kelp shrank in the sun'),
    ],
  },
  {
    name: 'Noon Reef', hour: '12 PM · BRIGHT AND BUSY', seed: 3303,
    sky: ['#6ec6f0', '#d6f2ff'], sea: '#2ea8d8', pool: '#25b2c4', deep: '#12708e',
    sand: '#f8ecc0', rock: '#8d8578', rockDark: '#665e52', sun: [300, 58, 36, '#fff3b0'],
    mood: 'rays', diffs: [
      D.move('crab', 1, -80, 22, 'The crab sidled down the rock'),
      D.color('coral', 0, '#4cc9f0', 'The coral turned blue'),
      D.open(3, 'The purple clam opened'),
      D.vanish('seahorse', 1, 'A seahorse drifted off'),
      D.grow('star', 3, 1.5, 'The yellow starfish grew'),
      D.color('jelly', 0, '#7ee08a', 'The jellyfish turned green'),
      D.move('fish', 4, -70, -34, 'A little fish darted away'),
      D.vanish('cloud', 2, 'A cloud melted away'),
    ],
  },
  {
    name: 'Coral Nursery', hour: '2 PM · BABY CORALS', seed: 4404,
    sky: ['#9adcf2', '#e6fbff'], sea: '#3fc1c9', pool: '#2fb3a8', deep: '#177e74',
    sand: '#f3e2b0', rock: '#7a6f63', rockDark: '#574e44', sun: [470, 66, 30, '#ffe66d'],
    mood: 'bubbles', diffs: [
      D.appear('anemone', 300, 420, 0.95, '#ff9f43', 'A baby anemone appeared'),
      D.color('star', 1, '#7ee08a', 'The starfish turned green'),
      D.move('crab', 2, 84, -14, 'The pink crab wandered off'),
      D.open(1, 'The blue clam opened'),
      D.vanish('fish', 1, 'A blue fish hid in the coral'),
      D.flip('hermit', 1, 'The hermit crab turned around'),
      D.grow('coral', 1, 1.5, 'The pink coral sprouted'),
      D.color('shell', 2, '#7ee08a', 'A shell turned sea-green'),
    ],
  },
  {
    name: 'Golden Hour', hour: '6 PM · HONEY LIGHT', seed: 5505,
    sky: ['#ffb26b', '#ffe8c8'], sea: '#e8906f', pool: '#d98a68', deep: '#9e5a44',
    sand: '#f0d49a', rock: '#7d6353', rockDark: '#5a463a', sun: [110, 150, 40, '#ff8c42'],
    mood: 'rays', diffs: [
      D.stripes('#2a9d8f', 'The lighthouse stripes turned teal'),
      D.move('star', 2, 62, -40, 'The starfish climbed the rock'),
      D.vanish('boat', 0, 'The paper boat sailed away'),
      D.color('crab', 0, '#4cc9f0', 'The big crab turned blue'),
      D.open(2, 'The sandy clam opened'),
      D.grow('jelly', 1, 1.6, 'A jellyfish swelled up'),
      D.vanish('weed', 4, 'A kelp frond washed away'),
      D.color('fish', 3, '#ff6b81', 'The yellow fish turned pink'),
    ],
  },
  {
    name: 'Lighthouse Cove', hour: '7 PM · LAMP LIT', seed: 6606,
    sky: ['#7a6fb0', '#f2c4a0'], sea: '#4a6fa5', pool: '#3d7a9e', deep: '#274b6b',
    sand: '#e8d2a0', rock: '#6b5f63', rockDark: '#4a4048', sun: [88, 128, 30, '#ff9e6b'],
    mood: 'lamp', diffs: [
      D.color('boat', 0, '#ffd166', 'The paper boat turned gold'),
      D.move('urchin', 0, 70, 30, 'The urchin rolled downhill'),
      D.color('anemone', 3, '#ff6b81', 'The anemone turned pink'),
      D.vanish('crab', 1, 'A crab hid under the rock'),
      D.appear('fish', 252, 356, 0.95, '#ffd166', 'A gold fish swam in'),
      D.open(4, 'The little clam opened'),
      D.shrink('star', 0, 0.55, 'The starfish shrank'),
      D.flip('seahorse', 0, 'The seahorse turned around'),
      D.vanish('bird', 0, 'A gull headed home'),
    ],
  },
  {
    name: 'Storm Surge', hour: '4 PM · WILD WEATHER', seed: 7707,
    sky: ['#5a6b84', '#9fb2c4'], sea: '#3d5a73', pool: '#2f6b7a', deep: '#1d4250',
    sand: '#d9c69a', rock: '#5f5a55', rockDark: '#403c38', sun: [500, 64, 26, '#cfd8dc'],
    mood: 'rain', diffs: [
      D.move('boat', 0, 92, 16, 'The storm pushed the boat'),
      D.color('star', 3, '#e8553e', 'The starfish turned red'),
      D.vanish('jelly', 0, 'A jellyfish sank from sight'),
      D.grow('weed', 0, 1.5, 'The kelp reared up'),
      D.open(0, 'The clam snapped open'),
      D.move('hermit', 1, -76, -20, 'The hermit crab fled the rain'),
      D.color('coral', 2, '#c77dff', 'The coral turned purple'),
      D.vanish('cloud', 0, 'A storm cloud broke apart'),
      D.flip('crab', 2, 'The pink crab turned around'),
    ],
  },
  {
    name: 'Hermit Highway', hour: '10 AM · SHELL TRAFFIC', seed: 8808,
    sky: ['#8fd8e8', '#e2f7f2'], sea: '#35b5a8', pool: '#2aa198', deep: '#166b66',
    sand: '#f6e7ba', rock: '#857463', rockDark: '#5f5142', sun: [140, 66, 32, '#ffd93d'],
    mood: 'bubbles', diffs: [
      D.move('hermit', 0, 88, -26, 'A hermit crab took the highway'),
      D.move('hermit', 1, -84, 8, 'The other hermit went west'),
      D.color('shell', 0, '#4cc9f0', 'A shell turned sky blue'),
      D.vanish('star', 3, 'A starfish wandered off'),
      D.appear('shell', 386, 492, 0.95, '#ff9f43', 'A new shell washed in'),
      D.grow('anemone', 0, 1.55, 'The purple anemone bloomed'),
      D.color('fish', 2, '#ffd166', 'The pink fish turned gold'),
      D.open(3, 'The purple clam opened'),
      D.shrink('urchin', 2, 0.5, 'The urchin shrank shyly'),
    ],
  },
  {
    name: 'Pearl Hollow', hour: '11 AM · PEARL LIGHT', seed: 9909,
    sky: ['#b8e6f2', '#f2fbf2'], sea: '#5cc8b8', pool: '#45b8a8', deep: '#237a6e',
    sand: '#f8eed0', rock: '#8a7d6e', rockDark: '#63584a', sun: [430, 60, 30, '#fff3b0'],
    mood: 'bubbles', diffs: [
      D.open(0, 'A pearl gleamed in the clam'),
      D.open(1, 'Another clam opened too'),
      D.color('star', 0, '#f7c8d8', 'The starfish turned pearl pink'),
      D.move('crab', 0, 66, 34, 'The crab slid down to the sand'),
      D.vanish('anemone', 1, 'An anemone closed and hid'),
      D.appear('jelly', 340, 176, 0.8, '#ffd166', 'A gold jellyfish drifted in'),
      D.flip('boat', 0, 'The paper boat turned around'),
      D.grow('shell', 3, 1.5, 'A shell grew grander'),
      D.color('seahorse', 1, '#ffd166', 'The seahorse turned gold'),
      D.move('fish', 0, 78, 30, 'A fish darted to the shallows'),
    ],
  },
  {
    name: 'Volcano Vent', hour: '1 PM · WARM SPRINGS', seed: 10110,
    sky: ['#f2b8a0', '#ffe8d6'], sea: '#c97a5e', pool: '#b86a52', deep: '#7a4030',
    sand: '#e8cfa0', rock: '#5c4a42', rockDark: '#3e302a', sun: [300, 56, 34, '#ffb26b'],
    mood: 'bubbles', diffs: [
      D.color('coral', 0, '#ffd166', 'The coral turned gold'),
      D.color('coral', 1, '#4cc9f0', 'The pink coral turned blue'),
      D.move('urchin', 1, -72, -34, 'The urchin rolled uphill'),
      D.vanish('weed', 2, 'A kelp frond wilted away'),
      D.grow('anemone', 0, 1.6, 'The anemone loved the warmth'),
      D.open(2, 'The sandy clam opened'),
      D.color('crab', 1, '#7ee08a', 'A crab turned green'),
      D.appear('star', 246, 356, 0.9, '#4cc9f0', 'A blue starfish arrived'),
      D.shrink('fish', 2, 0.55, 'A fish shrank in the heat'),
      D.stripes('#4cc9f0', 'The lighthouse stripes turned blue'),
    ],
  },
  {
    name: 'Moonlit Lagoon', hour: '9 PM · MOONRISE', seed: 11111,
    sky: ['#2b3a67', '#6b7fb8'], sea: '#2e4a73', pool: '#2a5a7a', deep: '#173550',
    sand: '#cbb98f', rock: '#4e4a5e', rockDark: '#353240', sun: [492, 72, 30, '#f4f1de'],
    mood: 'stars', diffs: [
      D.color('jelly', 0, '#ffd166', 'A jellyfish glowed gold'),
      D.color('jelly', 1, '#ff7ab6', 'The other jelly glowed pink'),
      D.vanish('bird', 2, 'A gull went to roost'),
      D.move('boat', 0, -84, 10, 'The boat drifted west'),
      D.open(4, 'The little clam opened'),
      D.grow('star', 1, 1.5, 'A starfish grew in moonlight'),
      D.color('anemone', 3, '#ff6b81', 'An anemone turned rose'),
      D.vanish('fish', 4, 'A little fish went to sleep'),
      D.flip('hermit', 0, 'The hermit crab turned around'),
      D.appear('crab', 356, 330, 0.95, '#c77dff', 'A purple crab crept in'),
    ],
  },
  {
    name: 'Midnight Tide', hour: '12 AM · HIGH TIDE', seed: 12112,
    sky: ['#141b3d', '#33406e'], sea: '#1d3355', pool: '#1d4a63', deep: '#0f2c40',
    sand: '#b8a67e', rock: '#3e3a4e', rockDark: '#2a2738', sun: [104, 70, 28, '#eef2ff'],
    mood: 'stars', diffs: [
      D.stripes('#ffd166', 'The lighthouse stripes turned gold'),
      D.move('crab', 1, -88, -18, 'A crab climbed in the dark'),
      D.color('star', 2, '#4cc9f0', 'A starfish glowed blue'),
      D.vanish('seahorse', 0, 'A seahorse vanished'),
      D.open(1, 'The blue clam opened'),
      D.grow('jelly', 0, 1.55, 'A jellyfish swelled with light'),
      D.color('boat', 0, '#c77dff', 'The paper boat turned purple'),
      D.move('star', 0, 70, 36, 'A starfish slid to the pool'),
      D.shrink('weed', 5, 0.5, 'The kelp sank down'),
      D.appear('anemone', 306, 446, 1.0, '#7ee08a', 'A green anemone bloomed'),
    ],
  },
];

function baseEntities(scene) {
  const rand = rng(scene.seed);
  const counts = {};
  return SLOTS.map(([type, x, y, s, colours], i) => {
    const nth = counts[type] || 0;
    counts[type] = nth + 1;
    const still = type === 'lighthouse' || type === 'cloud';
    const jx = still ? 0 : (rand() - 0.5) * 22;
    const jy = still ? 0 : (rand() - 0.5) * 14;
    return {
      id: type + '-' + nth, type, nth,
      x: x + jx, y: y + jy, s: s * (0.94 + rand() * 0.12),
      rot: (rand() - 0.5) * 0.35, flip: rand() < 0.5 ? 1 : -1,
      color: colours[0], open: false, stripes: '#e8553e', seed: scene.seed + i * 37,
    };
  });
}

// Build one scene: base entities, twin entities, resolved differences
// with click points on both panels.
export function buildScene(index) {
  const scene = SCENES[index];
  const base = baseEntities(scene);
  const twin = base.map((e) => ({ ...e }));
  const byKey = {};
  twin.forEach((e) => { byKey[e.id] = e; });
  const baseByKey = {};
  base.forEach((e) => { baseByKey[e.id] = e; });

  const diffs = scene.diffs.map((d, i) => {
    let left = null, right = null;
    if (d.op === 'appear') {
      const e = {
        id: 'extra-' + i, type: d.type, nth: 99, x: d.x, y: d.y, s: d.s,
        rot: 0.1, flip: 1, color: d.to, open: false, stripes: '#e8553e',
        seed: scene.seed + 900 + i,
      };
      twin.push(e);
      left = { x: d.x, y: d.y }; right = { x: d.x, y: d.y };
    } else {
      const t = byKey[d.type + '-' + d.nth];
      const b = baseByKey[d.type + '-' + d.nth];
      left = { x: b.x, y: b.y };
      if (d.op === 'move') { t.x += d.dx; t.y += d.dy; }
      if (d.op === 'color') t.color = d.to;
      if (d.op === 'open') t.open = true;
      if (d.op === 'flip') t.flip = -t.flip;
      if (d.op === 'grow' || d.op === 'shrink') t.s *= d.f;
      if (d.op === 'stripes') t.stripes = d.to;
      if (d.op === 'vanish') t.gone = true;
      right = { x: t.x, y: t.y };
    }
    return { id: i, op: d.op, label: d.label, left, right, r: 44 };
  });

  return { index, scene, base, twin: twin.filter((e) => !e.gone), diffs };
}

export const TOTAL_SCENES = SCENES.length;
export const TOTAL_DIFFS = SCENES.reduce((n, s) => n + s.diffs.length, 0);
export const CREATURES_PER_POOL = SLOTS.length;
export const DIFF_KINDS = [...new Set(SCENES.flatMap((s) => s.diffs.map((d) => d.op)))];
