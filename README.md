[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/durov001/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/durov001/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

# TWINHARBOUR: two toy towns, built to be the same — in the twin, 16 to 33 things are not. 6 sets, 18 towns, 441 differences, 8 ways to hide, 54 stars

**TWO TOY TOWNS, BUILT TO BE THE SAME.** Every town stands twice on its
diorama board — MASTER on the left, TWIN on the right — a harbour quay,
a skating pond, a carousel square, all painted in cream, brick red and
brown. In the twin, things are quietly not the same: the harbour sign
swapped its fish for an anchor, a roof changed colour, a penguin
vanished. Click what differs in **either** picture: a gold ring marks
the find on both boards at once, the LAST FIND panel shows the master
and twin crops side by side and says what changed, and the clock runs
against you. A wrong click costs 5 seconds. A hint **narrows, never
points** — a dashed circle shrinks the search without giving the answer
away. Find them all and the town is stamped **ALL PROVEN FINDABLE**,
with a crop of every single difference as proof.

## How to play

Open `game/index.html` in desktop Chrome (serve the folder, e.g.
`python3 -m http.server`). Click a difference on **either** board.
`H` uses a hint (three per town), `L` is the lens, `P` pauses,
`M` opens the campaign map, `R` restarts the town. Stars and progress
are saved in `localStorage`.

1. **COMPARE THE TWINS** — master left, twin right, same toy town.
2. **CLICK THE DIFFERENCE** — gold rings mark finds on both boards.
3. **BEAT THE CLOCK** — first ten finds pay 100, past ten pay 200,
   streaks pay more; a wrong click costs 5 s.
4. **PROVE IT** — clear a town for up to 3 stars: the twin matches,
   ten in a row, a minute left.

## Content (all real, counted from `game/src/data.js`)

**6 sets, each hides harder** — Market Morning, Waterside, Harvest
Home, Winter Fair, Carnival and Glass Gardens — **18 towns** in all,
from Baker's Row to the Toy Shop, hiding **441 registered differences**
(16–33 per town, climbing set by set). Every set hides them in one more
way, **8 ways to hide** in total: in plain sight, among many, in the
pattern, by its pair, half behind, in its shadow, on the move, and
behind glass. Differences come in six kinds — colour, gone, turned,
moved, size and swap — and every one is registered in code, ringed on
both boards when found, explained in the LAST FIND panel, and shown as
a split master/twin crop on the payoff screen. **54 stars** to earn.

## Screenshots

1. Harbour Quay mid-hunt — FOUND 9, LEFT 10, the sign swap explained.
2. Skating Pond — a hint narrows, never points.
3. The campaign — 6 sets, each hides harder, 16 to 31 to find.
4. Carousel Square cleared — TWIN MATCHES, all 28 proven findable.
