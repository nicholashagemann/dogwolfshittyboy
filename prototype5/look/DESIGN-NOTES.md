# Design notes (game designer)
What the next session needs. Pages are on http://127.0.0.1:8940/prototype5/look/ (served by the designer's session).

## Nick's picks from round four (choices4.html), 2026-12-22
- Fine as they are: 3b, 6a, 7c, 11c, 14a, 14d, 15a, 16b, 17a, 17d, 21a, 22b, 23a, 24b, 26a, 28b, 29a, 30c, 32b, 33c, 35a. Spares: 28c, 29c. Undecided: 9c, 10a or 10b.
- 34b split in two: bird for music, frog for sound. 27a with both eyes in full (done on sizes.html, `stalk` in sizes/buttons.js).
- To redo at 50%, on round5.html (new letters go on from round four's, so 1d, 28d and so on): 1 on "howl at the moon"; 2 on "bared teeth"; 4 in 4a's design with a better face; 5 fists on a chest; 12 Woods and Ancient Woods; 13 a mountain range from 13a and 13d, less symmetric; mutated savanna = 15d's trees with 15e's eclipsed sun, no river of blood; mutated tundra = 16b with northern lights; 18 new choices, keeping a clover, an hourglass and a shield; 25 all new; 31 stitches without the original part.
- Added later the same day: 7 Shove "should be less of a shuriken and more of a smack" (7c is out). 28 Retreat and Flee: "more like the pixel art but I still want to see an ass scurrying away lol, it should be funny and a bit humiliating", a few takes (28b is out, 28c stays a spare).
- 35 Settings: "redesign the settings gear it looks bad" (35a is out).
- All of it is on round5.html, waiting for Nick's letters. Code in look/r5/: `ink.js` (the pen, whole dots only), `signs.js`, `scenes.js`, `things.js`, `page.js`. The font is one constant, `FONT` in ink.js. 28h shows the real sprite; the other Retreats are drawn and take their coat, tail and feet from `COATS`, so every body needs an entry (or a rule) when one is picked.
- No answer yet: 8 (claw, hoof, fist, star, shield), 19 Focus, 20 Aim.

## Pixel size (sizes.html)
- Decided: fonts and buttons 50% smaller (one dot is half an old pixel). One dot size across a whole button: sign, words, numbers, skulls, picture, edge. Animals still open.
- Font: 62 (Fredoka), chosen 2026-12-22. In look/font/: `small.txt` holds the letters drawn by hand (all of `small` and `tiny`, mended ones for `name`), `node make.mjs` writes `font.json`. Sizes, height of a capital in dots: tiny 7 (Lv., flags), small 9, name 11, head 16, title 20, big 32. No upright is thinner than two dots. Its licence is in game/public/licences.txt.
- Long names: letters of one dot size cannot shrink to fit as `pen.text` does now, so a name too wide for its room is written in `small`. That covers all 71 attacks and all but 2 of 2280 two-animal names (Woolly Mammoth with Sable Antelope, half an old pixel too wide: give the plate that room).
- Attack card (Nick, 2026-12-22): a flag stands on the charge mark its effect needs, in `tiny`; Lv. sits below the sign, so signs on cards with a level are at most 24 dots tall; claws never touch; a pupil is whole and touches neither edge of its eye. Layout: `attack` in r5/page.js.
- N% smaller: a thing keeps its size on screen, its dots shrink. Dots per old pixel: 1 / (1 - N).
- Animals: `FINE` in beast.js. Canvas width must be a multiple of 4 and whole. Effects in looks.js, mutations.js and gore.js that count in raw pixels (glints, drips) must be scaled too: the dogwolf's glints drift off its body otherwise. game/src/art/animal.ts has 400x312 written out.
- At 1440 wide on a Retina screen only 50% gives whole screen pixels per dot at full size. The game's own `dotsFor` would show 10% and 30% at 93% and 95% of full size, and leave 20%, 40% and 60% uneven.
- Fonts: sizes/glyphs.py made the letters for the font pages from sizes/fonts.json.

## Size of a cross, decided 2026-12-22
- Nick: "C is what it should be for big bodies that get shrunk, but B is what it should be for small bodies that grow. the bigger thing for small bodies and big legs is that the legs should shrink - the body itself should be relatively proportioinal and look good, like obviously we should be able to tell when the body is too big and the legs too small. like B looks very good for the wolf on longhorn legs. also the fortress should be as big as the mammoth, these rules don't apply to special crosses"
- In `hybrid` (prototype5/hybrid.js), live since 22 Dec: `stand` is the legs' animal's bulk over the body's. Body shrinks by `stand ** (1 / 3)`, grows by `stand ** (1 / 6)`; legs under a smaller body are resized by .75 of the way in place of .55. `mixed` 0 means a special cross, so callers must keep passing 0 for those. Checked: all 24 specials pixel for pixel as before, a quarter of the ordinary crosses inside the picture. crosses/make.mjs only runs against the older hybrid.js.
- The stats' own size rule (`sizeOf` in creature.ts) is separate and unchanged.

## Decided 2026-12-22, to write into PLAN.md and the creature book when balance lands it
- Second-round bosses are random each time, "random but good": strong, not overpowered. The six names on bosses.html are dropped; the last boss stays the special cross.
- Starters stay at 16 points; longhorn becomes 443311. Starter ability changes approved. Sounds stay for now. Power on a card keeps rising with charge.
