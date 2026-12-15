[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/durov001/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/durov001/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

# TIDEPOOL: the tide moved things while you blinked. Find every change before high tide. 12 scenes, 105 differences, 47 creatures, 9 tide tricks, 3 hints

**THE TIDE MOVED THINGS WHILE YOU BLINKED.** One beloved rock pool,
twelve tides. The left panel is the pool before the tide; the right
panel is the same pool after — except the water has been busy. A crab
climbed a new rock. A starfish turned blue. A clam opened on a pearl.
A pink fish slipped away. Click each change on either panel: a gold
ring marks it on both, the counter drops, and the tide itself rises a
little higher in the pool. Find them all and high tide rolls in with
stars. Splash wrong and the clock gains five seconds.

## How to play

Open `game/index.html` in desktop Chrome (serve the folder, e.g.
`python3 -m http.server`). Click a difference on **either** panel.
`H` spends one of 3 hints, `R` restarts the scene, `C` opens the Pool
Codex, `M` mutes, `N` goes to the next tide after a clear, `Esc`
returns from the map or codex. Progress, stars and unlocked scenes are
saved in `localStorage`.

1. **COMPARE THE TWINS** — before the tide on the left, after on the right.
2. **CLICK THE CHANGE** — gold rings mark finds on both panels at once.
3. **RIDE THE TIDE METER** — every find raises the water in the pool.
4. **BEAT HIGH TIDE** — clear all 7–10 changes for up to 3 stars.

## Content (all real, counted from `game/src/data.js`)

12 scenes across one day at the pool — Dawn Pool, Morning Kelp, Noon
Reef, Coral Nursery, Golden Hour, Lighthouse Cove, Storm Surge,
Hermit Highway, Pearl Hollow, Volcano Vent, Moonlit Lagoon and
Midnight Tide — with 105 registered differences in total (7 in the
first scene, 10 in the last four). Every pool holds 47 creatures and
props: 3 crabs, 4 starfish, 4 anemones, 5 shells, 5 fish, 6 kelp
fronds, 3 urchins, 2 hermit crabs, 2 seahorses, 3 corals, 2
jellyfish, a paper boat, a lighthouse, 3 gulls and 3 clouds. The tide
cheats in 9 ways: things move house (×17), change colour (×26),
vanish (×18), arrive new (×8), open up (×12), turn around (×6), grow
bigger (×10), shrink shyly (×5) and the lighthouse gets restriped
(×3). Each difference carries its own story label — "The crab climbed
a new rock", "A pearl gleamed in the clam" — shown as you find it.

The twin panel is not a second drawing: it is the same entity list with
the scene's registered differences applied, so every difference is
exact, countable and clickable with a fair tolerance radius. All art
is drawn live on canvas from bezier silhouettes, gradients and soft
shadows — no image assets. Scoring rewards streaks (+20 per link),
hints cost 50 points, wrong clicks cost 25 points and +5 seconds, and
stars depend on time against par and how much you splashed.

## Screenshots

1. Dawn Pool mid-hunt: 4 gold rings found, **3 LEFT**, tide at 57%.
2. Golden Hour cleared: **HIGH TIDE!** with 3 stars and the score card.
3. The Pool Codex: all 12 scenes, the 9 tide tricks, the real totals.
4. Twelve Tides campaign map: cleared scenes, stars, locks and totals.
