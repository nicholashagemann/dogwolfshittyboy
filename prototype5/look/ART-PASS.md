# Art pass: two sets of animals

Nick, 22 Dec: "art pass: a way back to the first version, player can pick low or higher pixels for animals. default is low"

- **Low** is today's animals. Nothing in them changes, so the way back is always there. A new player gets Low.
- **Higher** is the art pass: dots half the size, then shading, fur and joins.

## How both live in the engine
- Low keeps its files: `prototype5/*.js`. Higher is a folder of its own, `prototype5/fine/`, with the same file names and the same exports: draw, hybrid, dress, mutate, maim, feast, remains, lick.
- Exactly twice as fine: the sheet is 800x624, the standing point (344, 592). One step of the world is two dots.
- Shared by both: which animals and mutations exist, and their proportions (`animals.js`, `animals-b.js`). Higher adds to them in its own files. A new animal then works in both at once; a new mutation has to be drawn twice. Higher is in `prototype5/fine/`; the giraffe's patches are its only marking of its own so far.
- The game chooses in one place, `game/src/art/animal.ts`: it switches the set and halves every measure (reach, spots, anchors), so camera, portraits and hit marks stay as they are. Only the window onto the fight needs twice the dots when Higher is on.

## What it costs
- Size: today's set is about 95 KB packed, 27 of it the shared proportions. Higher starts at about 70 KB more and will grow with the shading; only players who pick it load it.
- Speed, one drawing in a browser, Low then Higher: wolf 7.6 and 2.9 ms, elephant 14.8 and 8.6, elephant with hexagon hide 24.5 and 28.4. Hogzilla at 6x, four sheets (node): 159 and 113; with hexagon hide 377 and 438, with a broken leg 225 and 250. A game frame has 83 ms, so big mutated giants are too slow in both.
- The faster engine also draws Low (`FINE = 1`): of 957 drawings 21 differ, 20 of them only in the smoke of ghost saber, juggernaut, reaper and stink bomb, and one by a single dot. Hogzilla at 6x: 159 becomes 42 ms, with hexagon hide 377 becomes 135. Not in the game; needs a yes.
- Work: every later change to an animal's look is made twice, or Nick says Low stays as it is for good.

## Stages, each only in Higher. Nick's yes after 1, 2 and 3.
1. Small dots, nothing else, and fast enough. Frame times before and after, on the elephant and a giant.
2. Shading and fur: wolf, longhorn, elephant, cat, skunk, moose.
3. Necks and joins on about ten crosses, then hips, shoulders and tails.
4. Everything: all animals, mutations, special crosses, giants, wounds, feast.
5. Places in small dots.
