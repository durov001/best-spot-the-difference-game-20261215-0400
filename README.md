[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/durov001/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/durov001/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

# TWIN TOADSTOOLS: one village is lying — spot every overnight change before dawn. 360 changes, 36 villages, 14 kinds, 8 tools, 72 medals, 108 stars

**ONE VILLAGE IS LYING.** Every hunt hangs two mushroom villages side by
side: **YESTERDAY** on the left, **THIS MORNING** on the right. Overnight
an impostor rebuilt the village — the snail faces the wrong way, the well
was opened, a cap was restriped, a lantern leans like it is listening.
Click each change on **either** village: a numbered red ring marks it on
both twins, the **IMPOSTOR %** proof meter climbs beside the dawn clock,
and dawn keeps coming. Circle all 10 changes and the impostor is exposed.
Run out of dawn and it escapes.

## How to play

Open `game/index.html` in desktop Chrome (serve the folder, e.g.
`python3 -m http.server`). Click a difference on **either** village.
Keys `1`–`8` use the tools, `H` is the loupe, `C` opens the Codex,
`M` shows the campaign, `R` restarts the village, `N` moves to the next
village after an exposure, `Esc` returns. Stars and total score are
saved in `localStorage`.

1. **COMPARE THE TWINS** — yesterday on the left, this morning on the right.
2. **CLICK THE CHANGE** — numbered rings mark finds on both villages at once.
3. **BEAT THE DAWN** — wrong clicks cost 25 points and bring dawn 5s closer;
   the WHY panel tells you what you clicked and where to look instead.
4. **EXPOSE THE IMPOSTOR** — circle all 10 changes before sunrise.

## Content (all real, counted from `game/src/data.js`)

36 twin villages across 6 groves — Poppy Hollow, Ember Pond, Violet
Shade, Mint Brook, Rose Thicket and Moon Caps — hiding **360 registered
overnight changes** in total (10 per village, verified by
`test/smoke.test.js`: every change really alters the twin, untouched
props stay identical). The impostor betrays itself in **14 kinds** of
lie: vanished, appeared, recolored, moved, grown, shrunk, flipped,
opened, restriped, doubled, tilted, relit, shadowed and hatted — each
used 25–27 times across the campaign.

The tool tray holds **8 working tools**: the Loupe (rings one hidden
change), Fireflies (flashes the right quarter), Spore Dust (glows
repainted changes), the Moon Dial (winds dawn back 20s), Soft Step
(forgives wrong clicks), the Gold Cap (double score for 20s), the
Village List (names the kinds still hiding) and Dawn Freeze (freezes
dawn for 15s). Each village awards 2 of **72 medals** and up to 3 of
**108 stars**.

The impostor village is not a second drawing: it is the same village of
25 eyed props — giant mushroom houses, a snail, a frog, lanterns, a
well — with the village's registered changes applied, so every
difference is exact, countable and clickable with a fair tolerance
radius. All art is drawn live on canvas — pastel grove skies, bezier
caps, soft shadows, thick dark-brown outlines — no image assets beyond
the local Fredoka/Nunito fonts.

## Screenshots

1. Snail Crossing mid-hunt: twin villages fill the frame, 6/10 changes
   circled and numbered, **IMPOSTOR 60%** beside the dawn clock, WHY
   panel, icon tool tray.
2. All 10 found: IMPOSTOR EXPOSED, 3 stars, the itemised proof list.
3. The Codex: all 14 kinds of lie as yesterday → this-morning pairs,
   plus the 8 tools.
4. Campaign won: 36 villages in 6 groves, giant totals — 36 / 360 /
   108 / 72.
