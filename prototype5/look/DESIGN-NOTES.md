# Design notes (game designer)
What the next session needs. Pages are on http://127.0.0.1:8940/prototype5/look/ (served by the designer's session).

## Nick's picks from round four (choices4.html), 2026-12-22
- Fine as they are: 3b, 6a, 7c, 11c, 14a, 14d, 15a, 16b, 17a, 17d, 21a, 22b, 23a, 24b, 26a, 28b, 29a, 30c, 32b, 33c, 35a. Spares: 28c, 29c. Undecided: 9c, 10a or 10b.
- 34b split in two: bird for music, frog for sound. 27a with both eyes in full (done on sizes.html, `stalk` in sizes/buttons.js).
- To redo once a pixel size is picked: 1 on "howl at the moon"; 2 on "bared teeth"; 4 in 4a's design with a better face; 5 fists on a chest; 12 Woods and Ancient Woods; 13 a mountain range from 13a and 13d, less symmetric; mutated savanna = 15d's trees with 15e's eclipsed sun, no river of blood; mutated tundra = 16b with northern lights; 18 new choices, keeping a clover, an hourglass and a shield; 25 all new; 31 stitches without the original part.
- No answer yet: 8 (claw, hoof, fist, star, shield), 19 Focus, 20 Aim.

## Pixel size (sizes.html)
- N% smaller: a thing keeps its size on screen, its dots shrink. Dots per old pixel: 1 / (1 - N).
- Animals: `FINE` in beast.js. Canvas width must be a multiple of 4 and whole. Effects in looks.js, mutations.js and gore.js that count in raw pixels (glints, drips) must be scaled too: the dogwolf's glints drift off its body otherwise. game/src/art/animal.ts has 400x312 written out.
- At 1440 wide on a Retina screen only 50% gives whole screen pixels per dot at full size. The game's own `dotsFor` would show 10% and 30% at 93% and 95% of full size, and leave 20%, 40% and 60% uneven.
- Fonts: sizes/glyphs.py makes the letters from sizes/fonts.json; the picked font still needs its odd letters fixed by hand, and its licence in game/public/licences.txt.

## Size of a cross (crosses.html), waiting for Nick's letter
- Nick: "shouldn't the body get a bit smaller if we use a mammoth body and like rabbit legs?" A: as now, B: a bit, C: about the rules' size (`sizeOf` in creature.ts). My pick: C, and small bodies on big legs grow by the same rule.
- The change is one line in prototype5/hybrid.js, `let size = gb.size || 1;` becomes
  `let size = (gb.size || 1) * (legs === body ? 1 : (bulk(Bl) * (gl.size || 1) / (bulk(Bb) * (gb.size || 1))) ** (1 / 3));` (B: 1 / 6).
- Tried C on 967 of the 6768 crosses: none runs off the picture. Before it goes live, look at all 24 special crosses, the mutations and the giants once more, run the game's tests, and rebuild the creature book.

## Decided 2026-12-22, to write into PLAN.md and the creature book when balance lands it
- Second-round bosses are random each time, "random but good": strong, not overpowered. The six names on bosses.html are dropped; the last boss stays the special cross.
- Starters stay at 16 points; longhorn becomes 443311. Starter ability changes approved. Sounds stay for now. Power on a card keeps rising with charge.
