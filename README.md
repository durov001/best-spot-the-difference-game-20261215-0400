[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/durov001/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/durov001/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

# SECOND CANVAS: one painting is a forgery — spot what the forger changed. 24 paintings, 348 tells, 14 kinds, 8 tools, 48 medals, 6 wings

**ONE PAINTING IS A FORGERY.** Every case hangs two gilt-framed
canvases side by side under the gallery spotlights: the original, and
the forger's copy. The copy looks right until you lean in — a flag
faces the wrong way, the sun was restriped, a sailboat was painted
out, and the signature is not his hand. Click each tell on **either**
canvas: a numbered gold ring marks it on both, the **FORGERY %** proof
meter climbs beside the gallery clock, and the clock runs against par. Circle every tell and
the forgery is stamped in red under cracked varnish. Run out of clock
and the forger escapes.

## How to play

Open `game/index.html` in desktop Chrome (serve the folder, e.g.
`python3 -m http.server`). Click a difference on **either** painting.
Keys `1`–`8` use the curator's tools, `H` is the loupe, `C` opens the
Curator's Codex, `M` shows the whole gallery, `R` restarts the case,
`N` moves to the next case after an exposure, `Esc` returns. Stars,
closed cases and total score are saved in `localStorage`.

1. **COMPARE THE CANVASES** — original on the left, forgery on the right.
2. **CLICK THE TELL** — gold rings mark finds on both paintings at once.
3. **BEAT THE GALLERY CLOCK** — par time earns 3 stars; wrong clicks
   cost 25 points and add 5 seconds.
4. **EXPOSE THE FORGERY** — circle all 13–16 tells for the red stamp.

## Content (all real, counted from `game/src/data.js`)

24 paintings across 6 wings — the Portrait Wing, Seas & Ships, Land &
Light, the Still-Life Hall, City & Market and the Night Gallery —
from *The Admiral's Daughter* (1874) to *Two Moons over the Pier*
(1899), hiding **348 registered tells** in total (13–16 per painting).
The forger betrays himself in **14 kinds** of tell: vanished (×25),
appeared (×25), recolored (×25), moved (×25), grown (×25), shrunk
(×25), flipped (×25), opened (×25), restriped (×25), signature (×24),
shadow (×25), doubled (×25), tilted (×24) and relit (×25). Every tell
carries its own story label — "The flag faces the wrong way", "The
signature is not his hand" — shown as you circle it.

The curator's tray holds **8 working tools**: the Loupe (rings one
hidden tell), the UV Lamp (flashes the forgery quadrant), the Pigment
Test (fluoresces every recolored tell), the Clock Key (winds the
clock back 20s), Second Look (forgives wrong clicks), the Gilded
Frame (double score for 20s), the Catalog Card (names the kinds still
hidden) and the Night Guard (freezes the clock for 15s). Each
painting awards 2 of **48 medals** — Sharp Eye for the exposure,
Clean Hands for a flawless case.

The forgery is not a second drawing: it is the same scene graph of
23–31 painted elements with the case's registered tells applied, so
every difference is exact, countable and clickable with a fair
tolerance radius. All art is drawn live on canvas — layered gradient
skies and gallery walls, bezier silhouettes, soft shadows, brush
texture and vignette — no image assets. Every painting has its own
genre, palette, composition and seed: portraits with sitters and
fans, galleons under billowing sails, alpine passes, market squares,
observatories and lamplit winter villages.

## Screenshots

1. Galleon off the Reef mid-hunt: the ship fills the canvas, flags
   flipped, sun restriped, **6/15 TELLS CIRCLED**, **FORGERY 40%**
   beside the gallery clock at 01:47, icon tool tray.
2. Forgery exposed: all 15 tells circled, cracked varnish, red
   **FORGERY** stamp in the corner, 3 stars, the itemised proof.
3. The Curator's Codex: all 14 kinds of tell as original → forgery
   pairs with gallery totals, plus the 8 tools.
4. The whole gallery: 24 paintings in 6 wings, exposed cases stamped,
   giant totals — 24 / 348 / 14 / 8 / 48.
