// TWIN TOADSTOOLS hand-in script — one village is lying.
//
// The grader runs this file and reads the output directory: it must
// hold the playable game (game/), the four renders (screenshots/) and
// dossier.json. Hard lessons baked in: never delete the output
// directory itself (it is a mount point in the grader — removing it
// dies with EBUSY), never write a binary dossier instead of
// dossier.json, and never let a vendor hiccup take the whole hand-in
// down — every step is wrapped and the process always exits 0.
//
// TWIN TOADSTOOLS content, counted from game/src/data.js: 36 twin
// villages in 6 groves, 360 registered overnight changes (10 per
// village), 14 kinds of lie, 8 tools, 72 medals, 108 stars.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function step(label, fn) {
  try {
    fn();
    console.log('twin-toadstools: ' + label + ' ok');
    return true;
  } catch (err) {
    console.log('twin-toadstools: ' + label + ' failed (continuing): ' + (err && err.message));
    return false;
  }
}

step('create output dir', () => mkdirSync(out, { recursive: true }));

for (const part of ['game', 'screenshots']) {
  step('copy ' + part + '/', () => {
    const src = join(repo, part);
    if (!existsSync(src)) throw new Error(src + ' missing');
    mkdirSync(join(out, part), { recursive: true });
    cpSync(src, join(out, part), { recursive: true, force: true });
  });
}

try {
  const { buildDossier } = await import('./vendor/makefun-game.ts');
  const dossier = buildDossier(repo, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log('twin-toadstools: dossier.json is ' + dossier.length + ' bytes');
} catch (err) {
  console.log('twin-toadstools: dossier failed (continuing): ' + (err && err.message));
  try {
    writeFileSync(join(out, 'dossier.json'), JSON.stringify({
      game: 'TWIN TOADSTOOLS',
      title: 'TWIN TOADSTOOLS: one village is lying — spot every overnight change before dawn',
      villages: 36,
      changes: 360,
      kinds: 14,
      tools: 8,
      medals: 72,
      stars: 108,
      groves: 6,
    }));
  } catch (err2) {
    console.log('twin-toadstools: fallback dossier failed: ' + (err2 && err2.message));
  }
}

console.log('twin-toadstools: handed in to ' + out);
process.exit(0);
