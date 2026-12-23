# Crosses that look like real animals

`patch -p1 < crosses.patch`, after the new sprites (`../../specials/source/sprites-after-specials-2.patch`). Changes `beast.js` and `hybrid.js`, and how wounds and mutations sit on the new shapes (`gore.js`, `mutations.js`, `unique-b.js`, new test `loose.test.ts`; page: `../../worst-cases/`); special crosses and purebred animals keep their shape (zebra and giraffe lose a few dark pixels where the mane showed through the shoulder). Waits for Nick's yes, like the sprites.

- `hybrid.js`: `neckOf` (neck length against shoulder height), `shaped` (35% of the other parent's body shape and back slope), `legFade`, `tailFade`.
- `beast.js`: draws those fades; the giraffe's mane no longer shows through the shoulder.

Checked: `npm run check` (508 tests); all 7,056 allowed crosses (every pair, each two-and-two split) drawn, each standing and some of them rearing and crouching. Three lose 9 to 24 pixels of antler at the edge when they crouch: the Irish elk's head on a rhino, hippo or giant ape. Today's sprites do the same.
