# Crosses that look like real animals

`patch -p1 < crosses.patch`, after the new sprites (`../../specials/source/sprites-after-specials-2.patch`). Second round, after Nick's notes of 2026-12-22 (`../../answers.txt`). Changes `beast.js`, `hybrid.js`, `animals.js`, `animals-b.js`, and how wounds and mutations sit on the new shapes (`gore.js`, `mutations.js`, `unique-b.js`, new test `loose.test.ts`; page: `../../worst-cases/`). Waits for Nick's yes, like the sprites. `../first/` is round one, `../new/` this one.

Purebred animals that change: moose (no prong on the brow), zebra (banded tail), giraffe (leg spots shrink downwards), hippo and rhino (fewer folds at the top of the legs).

- `hybrid.js`: `neckOf` (neck length against shoulder height), `shaped` (35% of the other parent's body shape and back slope), `legFade`, `tailFade`.
- `beast.js`: draws those fades; the giraffe's mane no longer shows through the shoulder.

- Round two: legs keep their own coat to the top and their pattern climbs the haunch and shoulder (`climbs`); furry heads run into the neck in tufts (`tufted`); patterns shrink where coats meet (`thinned`); a raised round foot turns with its leg; longer tail fades.

Checked: all 7,056 allowed crosses draw, standing, rearing and crouching; 14,124 drawings with wounds and mutations, nothing cut at the edge. `npm run check` with these sprites: 511 of 513. The two red tests are about the new sprites' heights, not this round (round one fails the elephant test too), and need the builder when the sprites go in:
- `peekaboo.test.ts`, monkey legs: a capybara jumps to 259, limit 252. Looks fine.
- `duck.test.ts`, elephant: the new horse stands 147 high (was 131), so `grip.ts` turns it over early and the elephant lifts it 7 pixels instead of 23.
