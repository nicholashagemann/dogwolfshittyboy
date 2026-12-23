# fortress
Changed (diff against base: looks.js, mutations.js only)
- looks.js: helper `fortTusk` and the flat MARKS `scales`/`hexes` are gone. New helper `armour` paints overlapping scales on the curved skin of each part (rim, shadow, light from above): large on the back, smaller on legs, face, jaw, tail. New imports: `trunkOf` (beast.js); `cellOf, litAt, skin, sunOf, toneOf` (mutations.js).
- Entry: belly hair gone; the grey stub was the far tusk, now behind the jaw; shorter tusks rooted under the lip. Body and legs are always the mammoth's, so every mix is mammoth-sized. Rolled up: a scaled ball.
- mutations.js: those five helpers are exported; `mutate` skips the usual plates on an animal with `scaled: 1`, whose own scales turn into hexagons.
Pictures: out/last/a-01.png, b-01.png. Rows: Fortress; Fortress with plates; mammoth head + armadillo rest with plates. (../lookmut.sh, a `+` before an id adds plates.)
Checked: inside the 400 px picture in all ten poses; the game's animal.ts dresses first and mutates second, as the hexagons need.
Still weak
- Scales on the far legs, tail tip and underside of the snout are so small they read as grain.
- Where the back meets the neck by the ear, one or two scales are stretched or cut; seen most with hexagons.
- Ears are bare skin. The rolled ball is smaller than the standing animal and has no head, only a shut eye.
- The body no longer shows which parent gave it: an armadillo body or legs draws as the mammoth's.
- `fine/` has its own looks.js and mutations.js; untouched, so no new Fortress there.
- Not run: the game itself, other mutations on top, any test suite.
