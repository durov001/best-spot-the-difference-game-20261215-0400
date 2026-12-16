// TWINHARBOUR data — six sets of twin toy towns.
// Every count shown in the game is counted from this file: 6 sets,
// 18 towns, and the registered differences each town hides.

export const KINDS = [
  { id: 'plain',   name: 'IN PLAIN SIGHT', blurb: 'look at what you take for granted' },
  { id: 'many',    name: 'AMONG MANY',     blurb: 'one of a crowd is not like the rest' },
  { id: 'pattern', name: 'IN THE PATTERN', blurb: 'the stripes and checks lie once' },
  { id: 'pair',    name: 'BY ITS PAIR',    blurb: 'its twin beside it gives it away' },
  { id: 'behind',  name: 'HALF BEHIND',    blurb: 'only part of it is even showing' },
  { id: 'shadow',  name: 'IN ITS SHADOW',  blurb: 'the shade hides a small change' },
  { id: 'move',    name: 'ON THE MOVE',    blurb: 'it shifted while you blinked' },
  { id: 'glass',   name: 'BEHIND GLASS',   blurb: 'seen through panes, changed anyway' },
];

// Each set hides its differences in one more way than the set before.
export const SETS = [
  { name: 'Market Morning', theme: 'market',   kinds: 3,
    towns: ['Baker’s Row', 'Market Square', 'Village Green'] },
  { name: 'Waterside',      theme: 'harbour',  kinds: 4,
    towns: ['Harbour Quay', 'Windmill Canal', 'Beach Huts'] },
  { name: 'Harvest Home',   theme: 'harvest',  kinds: 5,
    towns: ['Apple Orchard', 'Farmyard', 'Harvest Fair'] },
  { name: 'Winter Fair',    theme: 'winter',   kinds: 6,
    towns: ['Skating Pond', 'Snowy Station', 'Sledge Hill'] },
  { name: 'Carnival',       theme: 'carnival', kinds: 7,
    towns: ['Carousel Square', 'Big Wheel', 'Circus Ring'] },
  { name: 'Glass Gardens',  theme: 'glass',    kinds: 8,
    towns: ['Palm House', 'Aquarium', 'Toy Shop'] },
];

// Differences per town climb set by set: 16–18, 19–21, … 31–33.
export const TOWNS = [];
SETS.forEach((set, si) => {
  set.towns.forEach((name, ti) => {
    TOWNS.push({
      id: si * 3 + ti, set: si, slot: ti, name,
      theme: set.theme, diffs: 16 + si * 3 + ti,
      seed: 1234 + si * 977 + ti * 131,
    });
  });
});
export const TOTAL_DIFFS = TOWNS.reduce((a, t) => a + t.diffs, 0); // 441
export const TOTAL_STARS = TOWNS.length * 3;                        // 54

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];

const ROOFS = ['#2f6fb2', '#d84a35', '#2e9e5b', '#e8862e', '#7a4fa3', '#d84a7a'];
const WALLS = ['#f7e3b8', '#f6d7c3', '#e8f0d8', '#fdeec9', '#f3e2ee', '#dceef5'];
const SHIRTS = ['#e2483d', '#2f7fc4', '#f2b01e', '#35a05a', '#e87ab0', '#7a4fa3', '#2bb3a3', '#f2762e'];
const SKIN = ['#f6c79b', '#e8a87c', '#c47b4a', '#8a5a34', '#f9d7b0'];
const HATS = ['cap', 'straw', 'bobble', 'chef', 'bowler', 'sun'];

// v4 palette: softer pastel grounds, pale cyan water and a thin
// pastel board edge — the reference diorama is light, not saturated.
const THEMES = {
  market:   { ground: '#f9e7c0', ground2: '#f2d9a4', water: null,      landmark: 'stall',     side: '#dcb083', sky: '#e8f2f5' },
  harbour:  { ground: '#fbeac2', ground2: '#f4dcab', water: '#8fd8e8', landmark: 'lighthouse', side: '#a9d6de', sky: '#e4f2f6' },
  harvest:  { ground: '#cdeba6', ground2: '#b5dd8c', water: null,      landmark: 'windmill',  side: '#9ccb7e', sky: '#f0f6e0' },
  winter:   { ground: '#eef6fb', ground2: '#d3e6f2', water: '#a8dcf2', landmark: 'pine',      side: '#8fb8d4', sky: '#e7f2f8', pond: true },
  carnival: { ground: '#fbdcea', ground2: '#f6c9dc', water: null,      landmark: 'carousel',  side: '#e3a4c2', sky: '#fdeef4' },
  glass:    { ground: '#d8f2ce', ground2: '#bde6b2', water: '#97dde8', landmark: 'greenhouse', side: '#8ac49e', sky: '#e9f6e6' },
};

// One skeleton of slots, dressed per theme. u/v are board coordinates;
// the renderer projects them isometrically. v5 layout (syahrul's
// correction: the board was too crowded and sat too high): positions
// were solved from panel targets so the three houses stand side by
// side with each roof reading on its own, ten townsfolk and four
// animals (fourteen characters, like the reference) spread along an
// open quay, and the water in front stays empty but for two boats.
// Small props sit in quiet rhythms (a bollard row along the shore,
// crates by the houses) instead of a central pile.
const ROOF_SETS = {
  market:   ['#d84a35', '#2e9e5b', '#2f6fb2'],
  harbour:  ['#2f6fb2', '#d84a35', '#2e9e5b'],
  harvest:  ['#e8862e', '#d84a35', '#7a4fa3'],
  winter:   ['#2f6fb2', '#d84a35', '#2e9e5b'],
  carnival: ['#d84a7a', '#7a4fa3', '#2f6fb2'],
  glass:    ['#2e9e5b', '#2f6fb2', '#e8862e'],
};

function skeleton(theme, r) {
  if (theme === 'winter') return winterSkeleton(r);
  const o = [];
  const add = (type, u, v, s, extra = {}) =>
    o.push({ type, u, v, s, flip: 1, ...extra });

  // Three big houses along the back, staggered down-left like the
  // reference: centres ~94 px apart, roofs overlapping only at the
  // eaves, every wall and door visible. Height ~158 px in a 492 px
  // panel — dominant, never cropped by the frame.
  const roofs = ROOF_SETS[theme];
  add('house', 1.22, 6.67, 1.12, { roof: roofs[0], wall: '#fdeec9', awning: theme === 'market' || theme === 'harbour', name: 'blue-roof house' });
  add('house', 2.21, 4.42, 1.16, { roof: roofs[1], wall: '#f7e3b8', awning: false, name: 'red-roof house' });
  add('house', 3.25, 2.22, 1.10, { roof: roofs[2], wall: '#e8f0d8', awning: theme === 'carnival', name: 'green-roof house' });

  // The landmark anchors the right side, clear of the houses.
  const lm = THEMES[theme].landmark;
  add(lm, 7.27, 0.31, 0.94, { c1: '#d84a35', c2: '#2e9e5b', name: 'landmark' });

  // Hanging sign in the open gap between houses and landmark —
  // the classic swap, readable at thumbnail size.
  add('sign', 6.23, 1.88, 1.0, { icon: 'fish', name: theme === 'harbour' ? 'harbour sign' : theme + ' sign' });
  add('bunting', 5.6, 1.9, 1.0, { name: 'bunting' });

  // Quiet mid-ground: one cart, one lamp, one tree — spaced wide.
  const cartType = theme === 'carnival' ? 'cart' : theme === 'harvest' ? 'barrow' : 'cart';
  add(cartType, 3.0, 9.9, 0.92, { c1: '#e87ab0', name: cartType === 'cart' ? 'ice cart' : 'barrow' });
  add('lamp', 3.0, 6.48, 0.95, { c1: '#2f5f8a', name: 'lamp' });
  const treeType = theme === 'harvest' ? 'appleTree' : 'tree';
  add(treeType, 1.17, 9.37, 0.8, { c1: '#35a05a', name: 'tree' });

  // Ten townsfolk spread along the quay with air between them —
  // no wall of faces. All above the shoreline; the water stays open.
  const peoplePos = [
    [2.93, 9.17], [3.63, 7.63], [4.49, 6.14], [5.5, 4.6], [7.13, 3.71],
    [8.86, 2.93], [4.25, 9.12], [6.14, 6.28], [8.63, 4.42], [3.13, 10.4],
  ];
  peoplePos.forEach(([u, v], i) => add('person', u, v, 0.96 + (i % 3) * 0.05, {
    shirt: SHIRTS[(i * 3 + Math.floor(r() * 3)) % SHIRTS.length],
    skin: pick(r, SKIN), hat: HATS[i % HATS.length],
    hatColor: pick(r, SHIRTS), name: 'townsperson',
  }));

  // Four animals: two on the water/shore, two on the quay.
  const animals = theme === 'harbour' ? ['seal', 'crab', 'duck', 'cat']
    : theme === 'glass' ? ['turtle', 'crab', 'duck', 'cat']
    : ['dog', 'cat', 'duck', 'dog'];
  [[9.61, 4.81], [10.35, 2.6], [4.56, 10.28], [9.2, 1.55]].forEach(([u, v], i) =>
    add(animals[i], u, v, 0.98, { c1: { cat: '#e8862e', crab: '#e2483d', duck: '#f7d54b' }[animals[i]] || pick(r, SHIRTS), name: animals[i] }));

  // Two boats on open water (or carts/barrows on dry themes).
  const veh = (theme === 'harbour' || theme === 'glass') ? 'boat'
    : theme === 'carnival' ? 'cart' : 'barrow';
  add(veh, 7.12, 9.57, 1.05, { c1: '#2f7fc4', c2: '#ffffff', name: veh });
  add(veh, 9.67, 7.81, 0.98, { c1: '#d84a35', c2: '#f2b01e', cabin: veh === 'boat', name: veh });

  // Dressing in ones and twos, never a pile: crates by the houses,
  // a lifebuoy at the shore, a bucket at the board's left corner.
  add('crate', 2.47, 6.47, 0.92, { c1: '#c98a4b', name: 'crate' });
  add('barrel', 3.9, 4.1, 0.92, { c1: '#b07a42', name: 'barrel' });
  add('barrel', 2.2, 10.9, 0.9, { c1: '#2f7fc4', name: 'barrel' });
  add(theme === 'harbour' || theme === 'glass' ? 'lifebuoy' : 'flower',
    9.64, 4.26, 0.92, { c1: '#e2483d', name: theme === 'harbour' ? 'lifebuoy' : 'flowers' });

  // The bollard row along the shore — the reference's quiet rhythm,
  // and honest hiding places spread across the whole board.
  [[3.99, 9.37], [5.24, 8.13], [6.48, 6.89], [7.72, 5.65], [8.96, 4.41], [9.94, 3.43]]
    .forEach(([u, v]) => add('bollard', u, v, 0.88, { c1: '#e2483d', name: 'bollard' }));

  return o;
}

// Winter Fair gets its own sparse composition, after the reference
// hint shot: a big empty ice pond in the middle, a snow house each
// side, the Christmas pine centre-back, a snowman clear on the
// right, eight skaters around the pond's rim (the middle stays
// empty), three penguins and a reindeer kept to the edges.
function winterSkeleton(r) {
  const o = [];
  const add = (type, u, v, s, extra = {}) =>
    o.push({ type, u, v, s, flip: 1, ...extra });

  add('house', 1.31, 6.69, 1.12, { roof: '#2f6fb2', wall: '#f6d7c3', awning: true, snow: true, name: 'snow house' });
  add('house', 6.44, 1.13, 1.08, { roof: '#d84a35', wall: '#fdeec9', awning: false, snow: true, name: 'yellow snow house' });
  add('pine', 3.73, 3.42, 1.0, { c1: '#35a05a', c2: '#f2b01e', name: 'christmas pine' });
  add('sign', 2.62, 6.79, 0.72, { icon: 'star', name: 'winter sign' });
  add('snowman', 9.62, 2.07, 1.05, { c1: '#e2483d', name: 'snowman' });
  add('bench', 6.69, 3.52, 0.95, { c1: '#e2483d', name: 'bench' });
  add('lamp', 9.19, 3.81, 0.95, { c1: '#2f5f8a', name: 'lamp' });
  add('lamp', 9.17, 0.83, 0.92, { c1: '#2f5f8a', name: 'lamp' });
  add('candy', 6.06, 10.4, 0.98, { c1: '#e2483d', name: 'candy cane' });
  add('sled', 9.6, 8.5, 1.0, { c1: '#e2483d', name: 'sled' });
  add('pineSmall', 3.45, 11.38, 0.88, { c1: '#35a05a', name: 'small pine' });
  add('crate', 5.33, 3.3, 0.9, { c1: '#c98a4b', name: 'gift crate' });
  add('crate', 7.5, 8.81, 0.9, { c1: '#d84a7a', name: 'gift crate' });

  // Eight skaters around the pond rim — nobody in the middle.
  const peoplePos = [
    [3.82, 8.44], [3.65, 6.13], [4.47, 4.67], [6.24, 3.55],
    [8.85, 3.4], [8.95, 5.9], [7.7, 8.43], [5.68, 9.16],
  ];
  peoplePos.forEach(([u, v], i) => add('person', u, v, 0.96 + (i % 3) * 0.05, {
    shirt: SHIRTS[(i * 3 + 1) % SHIRTS.length],
    skin: pick(r, SKIN), hat: i % 2 ? 'bobble' : HATS[i % HATS.length],
    hatColor: pick(r, SHIRTS), name: 'skater',
  }));

  // Penguins and friends, kept few and to the edges.
  [[2.72, 9.75], [4.15, 10.15]].forEach(([u, v]) =>
    add('penguin', u, v, 0.95, { c1: '#33414f', name: 'penguin' }));
  add('bollard', 4.86, 11.28, 0.88, { c1: '#2f6fb2', name: 'bollard' });
  add('bollard', 10.34, 3.64, 0.88, { c1: '#2f6fb2', name: 'bollard' });
  add('reindeer', 7.87, 9.39, 0.95, { c1: '#b57e4e', name: 'reindeer' });
  add('dog', 10.48, 4.9, 0.95, { c1: '#c98a5b', name: 'dog' });

  return o;
}

const MUTATIONS = ['COLOUR', 'GONE', 'TURNED', 'MOVED', 'SIZE', 'SWAP'];
const SENTENCE = {
  COLOUR: n => `The ${n} changed its colour.`,
  GONE:   n => `The ${n} vanished from the twin.`,
  TURNED: n => `The ${n} turned the other way.`,
  MOVED:  n => `The ${n} shifted along the quay.`,
  SIZE:   n => `The ${n} grew in the twin.`,
  SWAP:   n => n.includes('harbour') ? `The ${n} swapped its fish for an anchor.` : `The ${n} swapped its picture.`,
};

// Build a town: objects + registered differences. Deterministic per seed.
export function buildTown(town) {
  const r = rng(town.seed);
  const objects = skeleton(town.theme, r);
  // Candidates big enough to read at thumbnail size — tiny buckets
  // and flower pots are dressing, never a registered difference.
  const cand = objects.map((o, i) => i)
    .filter(i => !['bunting', 'bucket', 'flower'].includes(objects[i].type));
  // Spread picks across the board so rings never pile up.
  cand.sort((a, b) => (objects[a].u + objects[a].v) - (objects[b].u + objects[b].v));
  const diffs = [];
  const step = cand.length / town.diffs;
  const kindsAvail = SETS[town.set].kinds;
  const used = new Set();
  for (let k = 0; k < town.diffs; k++) {
    let ci = Math.floor(k * step + step / 2) % cand.length;
    while (used.has(cand[ci]) && used.size < cand.length) ci = (ci + 1) % cand.length;
    used.add(cand[ci]);
    const oi = cand[ci];
    const obj = objects[oi];
    let mut = MUTATIONS[k % MUTATIONS.length];
    if (obj.type === 'sign') mut = 'SWAP';
    else if (mut === 'SWAP') mut = 'COLOUR';
    if (obj.type === 'house' || obj.type === 'lighthouse' || obj.type === 'pine' ||
        obj.type === 'carousel' || obj.type === 'windmill' || obj.type === 'greenhouse') {
      if (mut === 'GONE' || mut === 'MOVED') mut = 'COLOUR';
    }
    if ((obj.type === 'snowman' || obj.type === 'person') && mut === 'SIZE') mut = 'COLOUR';
    diffs.push({
      obj: oi, mut,
      kind: KINDS[k % kindsAvail].id,
      sentence: SENTENCE[mut](obj.name),
    });
  }
  // The sign swap is always a registered difference (the last-find star).
  const signIdx = objects.findIndex(o => o.type === 'sign');
  if (!diffs.some(d => d.obj === signIdx)) {
    diffs[diffs.length - 1] = { obj: signIdx, mut: 'SWAP', kind: 'plain', sentence: SENTENCE.SWAP(objects[signIdx].name) };
  }
  return { town, theme: THEMES[town.theme], objects, diffs };
}

// Apply a difference to an object copy for the twin picture.
export function twinObject(obj, diff) {
  if (!diff) return obj;
  const o = { ...obj };
  switch (diff.mut) {
    case 'GONE': o.gone = true; break;
    case 'TURNED': o.flip = -1; break;
    case 'MOVED': o.u += 0.85; o.v -= 0.35; break;
    case 'SIZE': o.s *= 1.3; break;
    case 'SWAP': o.icon = o.icon === 'star' ? 'bell' : 'anchor'; break;
    case 'COLOUR': {
      const CONTRAST = { '#35a05a': '#e8862e', '#2e8b57': '#d84a7a', '#57b96e': '#7a4fa3',
        '#e2483d': '#2f7fc4', '#2f7fc4': '#e2483d', '#f2b01e': '#7a4fa3', '#e87ab0': '#2bb3a3',
        '#7a4fa3': '#f2b01e', '#2bb3a3': '#e2483d', '#f2762e': '#2f6fb2', '#2f6fb2': '#e8862e',
        '#d84a35': '#2e9e5b', '#2e9e5b': '#d84a35', '#e8862e': '#2f6fb2', '#d84a7a': '#2e9e5b',
        '#f7d54b': '#2f7fc4' };
      const swap = c => CONTRAST[c] || '#7a4fa3';
      if (o.roof) o.roof = swap(o.roof);
      else if (o.shirt) { o.shirt = swap(o.shirt); o.hatColor = swap(o.hatColor); }
      else if (o.c1) o.c1 = swap(o.c1);
      if (o.type === 'lighthouse') o.c2 = '#d84a35';
      if (o.type === 'pine') o.c2 = '#d84a35';
      break;
    }
  }
  return o;
}
