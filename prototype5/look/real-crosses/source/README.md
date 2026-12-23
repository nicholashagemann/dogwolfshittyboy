# Crosses that look like real animals

`patch -p1 < crosses.patch`, after the new sprites (`../../specials/source/sprites-after-specials-2.patch`). Second round, after Nick's notes of 2026-12-22 (`../../answers.txt`). Changes `beast.js`, `hybrid.js`, `animals.js`, `animals-b.js`, and how wounds and mutations sit on the new shapes (`gore.js`, `mutations.js`, `unique-b.js`, new test `loose.test.ts`; page: `../../worst-cases/`). Waits for Nick's yes, like the sprites. `../first/` is round one, `../new/` this one.

Purebred animals that change: moose (no prong on the brow), zebra (banded tail), giraffe (leg spots shrink downwards), hippo and rhino (fewer folds at the top of the legs).

- `hybrid.js`: `neckOf` (neck length against shoulder height), `shaped` (35% of the other parent's body shape and back slope), `legFade`, `tailFade`.
- `beast.js`: draws those fades; the giraffe's mane no longer shows through the shoulder.

- Round two: legs keep their own coat to the top and their pattern climbs the haunch and shoulder (`climbs`); furry heads run into the neck in tufts (`tufted`); patterns shrink where coats meet (`thinned`); a raised round foot turns with its leg; longer tail fades.

Checked: all 7,056 allowed crosses draw, standing, rearing and crouching; 14,124 drawings with wounds and mutations, nothing cut at the edge. With both patches on today's game (builder, 22 Dec, late): 522 tests pass, one is red.
- `peekaboo.test.ts`, monkey legs: the drawings are fine. The rule behind the test is off in today's game too, and the builder is fixing it.
- The elephant and the taller horse: solved, already live in `grip.ts`.

`heights.patch` in this folder: do not apply. Its elephant half is live, its capybara half was wrong.
