# For the game builder: moving the playable game to the new art

The old art (`src/art/{beast,face,anatomy,looks,raster}.ts`, `src/ui/backdrop.ts`) is gone. New pieces are written but not joined up, and **none of the new UI code has been run yet**.
Kept outside the repo's lint rules on purpose: the sprite engine in `../prototype5/` stays plain JS, imported with the `.d.ts` files beside it. The game designer owns it.

## Written
- `src/places/`: 13 painted backdrops. `PlaceId` is `farm`, `wild <area>` or `mutated <area>`; `airOf`, `paintPlace`.
- `src/art/animal.ts`: `geneOf(creature, broken)` (special, mutations, wounds), `woundsOf(fighter)`, `reachOf(gene)` (how far it sticks out, and where each part is), `draw`, `feast`.
- `src/ui/camera.ts`: `standFor(fight)` (where both stand, how much room they need), `pullBack(need, dots)`, `toScreen`, `standAlone`, `lookOf`.
- `src/ui/beast.ts`: `paintBeast`. `src/ui/view.ts`: `Window`, which paints backdrop, drifting air and animals on its own canvas. `src/ui/meal.ts`: `startMeal`, `chew`, `paintMeal`.
- Changed to match: `widgets.ts`, `motion.ts`, `motions.ts`, `playback.ts`, `save.ts` (VERSION 6).

## To do
1. `src/ui/main.ts`, `src/ui/pages.ts`, `index.html`, `src/ui/style.css`: join it up.
   - A page returns `{place (header text), step, alt, widgets, beasts, scene: PlaceId, zoom}`.
   - A second canvas, `#scene`, sits under the controls: left 21.667%, width 78.333%, overflow hidden. The controls canvas becomes transparent and is cleared every frame. Shake moves the scene only.
   - `dots` = whole device pixels per art pixel. Fights: `standFor` + `pullBack(need, dots)`; Nick chose "the camera pulls back" for two giants.
   - Aim buttons sit on the real parts: `reach.spots` through `toScreen`.
   - Lab and map: animal centred in about 292 to 478 with `standAlone`. After a win: the whole field.
   - Lab, map and win use `farm`. Fights use `wild` or `mutated` by `roundOf(run)`, and the header shows the mutated name in round two.
   - Choosing Feast plays the meal (92 frames at 12 a second; the DNA it brought rises from frame 78, over the burp at 81) with a Skip button before the next fight.
   - Reduced motion turns off drifting air and shake.
2. `src/places/mutated.ts:8`: `ancientWoods` is one over the complexity limit. Simplify it, don't loosen the rule.
3. Hogzilla: keeps its place on the left and grows with each feast until mostly legs are left. It's a joke, so it should look like one. Check several sizes.
4. Tests: every species, mutation, special, unique and breakable part in the rules exists in the engine; every mutation has exactly one unique; every pair of species fits at zoom 1.66; every place paints with no holes; Hogzilla growth. Break each once to see it fail.
5. Look at it: lab, map, cat against mammoth, two giants, mutated areas, wounds, a feast, phone width. Check frame times and `vite build`.

Less text everywhere. The title is `dogwolfshittyboy`, lowercase, one colour. Buttons at least 44px tall. `npm run check` must end green.
