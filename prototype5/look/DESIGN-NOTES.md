# Design notes (game designer)
What the next session needs. Pages are on http://127.0.0.1:8940/prototype5/look/ (served by the designer's session).

## Every pick, as of 2026-12-22 (r5/round5.html; the list the game is baked from is `PICKED` in r5/bake.js)
| What | Pick |
|---|---|
| Font | 62, with hand-drawn small letters |
| Attack card | 11c layout, coloured chance to hit (10b), no skulls at level 6, gold plate at level 6 |
| Signs | Howl `howlA`, Growl `growlA`, Glare `slit`, Roar `roarA`, bite `fangs`, Shove `smackJ` ("only the rhino with the lines above it showing speed"), Chest beat 5f `beatD`, every special 8e `star`, Guard 8f `shield` with the scales 29a behind it |
| Aim | 20b, marks touched up (`AIM_MARKS` in open.js) |
| Wild areas | Woods 12f, Mountains 13f, Jungle 14a, Savanna 15a, Tundra 16b, Delta 17a |
| Mutated areas | Ancient Woods 12j, Broken Peaks 13h, Fever Jungle 14d, Blood Savanna 15f, Howling Tundra 16f, Drowned Delta 17d |
| Menus | Begin 21a, Unholy Union 22b, Brags 23a, Record 24b, Back 32b |
| After a fight | Lick wounds 25i, Feast 26a, Stalk 27a, Retreat and Flee 28i |
| Small | Heal 30c, Mend 31d, Compare 33c, Last Stand 18q (heart), music 34d (bird), sound 34e (frog), Settings 35d (gear) |

Three letters on the page differ from the drawing's name in the code. Page 12k = `12j` (web, spider, crows, mist), page 17f = `17d` (its fish removed), page 28i = `28d` and `flightLayers()` (tidied). What is baked is right.

Made without a pick, to show Nick: Play and How to play (r5/menus.js).

### Still open
- Leg attacks. Kick: "no second animal. in fact just draw a hoof leg in the act of kicking". Punch: "looks better but the fist still looks off"; it comes from the left with an impact sign. Claws 8d: no answer.
- Attack backgrounds 9: the same for every animal, not dependent on it. Now: "add the scales as a background though [Guard], and consider what background we can add to the other attacks".
- Focus 19: "19d is good give me some more variants"; 19d to 19i are on the page.
- Mutation buttons 36: the fade is liked in principle; "36l right looks off".
- Mutation sprites: spring tendons "should connect to the foot at the bottom, wind up, then reconnect towards the top, so smaller at top and bottom"; shock pads "less flat"; flash organs "I liked having the line along the spine", and a new name.
- Places: 38, where extinct animals start (scenes.html). Den's cave entrance "too scratchy"; the lab's picture must show something; the jungle's waterfall needs a source; Drowned Delta, Broken Peaks (volcano), Ancient Woods (spooky, no faces) and Fever Jungle (redo) need mutated things. The rest is good.
- Extinct screen: "make the extinct letters more pixelated and just show that". Whether a bone also lies in the fight: being asked.

### Out
7c, 28b, 28h, the first 28d (before it was tidied into 28i), 29c, 34b, 35a, 9c, fonts other than 62. Spare: 28c.

## Pixel size (sizes.html)
- Decided: fonts and buttons 50% smaller (one dot is half an old pixel). One dot size across a whole button: sign, words, numbers, skulls, picture, edge. Animals get the same dots, in the art pass: 1 small dots at today's speed, 2 shading and fur on six animals, 3 necks and joins, 4 everything, 5 places. Nick says yes after 1, 2 and 3.
- Font: 62 (Fredoka), chosen 2026-12-22. In look/font/: `small.txt` holds the letters drawn by hand (all of `small` and `tiny`, mended ones for `name`), `node make.mjs` writes `font.json`. Sizes, height of a capital in dots: tiny 7 (Lv., flags), small 9, name 11, head 16, title 20, big 32, and huge 49 with only the letters of Extinct and Apex (`huge.py`). No upright is thinner than two dots. Its licence is OFL.txt here and goes into game/public/licences.txt with the button patch.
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
