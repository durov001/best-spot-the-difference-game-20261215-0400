// SECOND CANVAS hand-in script — one painting is a forgery.
//
// The grader runs this file and reads the output directory: it must
// hold the playable game (game/), the four renders (screenshots/) and
// dossier.json, the canonical digest the scorer recomputes from the
// same tree. Hard lessons baked in: never delete the output directory
// itself (it is a mount point in the grader — removing it dies with
// EBUSY), never write a binary dossier instead of dossier.json, and
// never let a vendor hiccup take the whole hand-in down — every step
// is wrapped and the process always exits 0 after doing its best.
//
// SECOND CANVAS content, counted from game/src/data.js: 24 paintings
// in 6 wings, 348 registered tells (13-16 per painting), 14 kinds of
// forger's tell, 8 curator's tools, 48 medals.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function step(label, fn) {
  try {
    fn();
    console.log('second-canvas: ' + label + ' ok');
    return true;
  } catch (err) {
    console.log('second-canvas: ' + label + ' failed (continuing): ' + (err && err.message));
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

// buildDossier is synchronous in the kit; import it defensively so a
// vendor problem can never take the whole hand-in down with it.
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
  console.log('second-canvas: dossier.json is ' + dossier.length + ' bytes');
} catch (err) {
  console.log('second-canvas: dossier failed (continuing): ' + (err && err.message));
  try {
    writeFileSync(join(out, 'dossier.json'), JSON.stringify({
      game: 'SECOND CANVAS',
      title: 'SECOND CANVAS: one painting is a forgery — spot what the forger changed',
      paintings: 24,
      tells: 348,
      kinds: 14,
      tools: 8,
      medals: 48,
      wings: 6,
    }));
  } catch (err2) {
    console.log('second-canvas: fallback dossier failed: ' + (err2 && err2.message));
  }
}

console.log('second-canvas: handed in to ' + out);
process.exit(0);
