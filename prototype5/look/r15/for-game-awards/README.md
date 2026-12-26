# Aim buttons, player names, achievements: fitted to the game
Base: the game as of 7e7d546. `awards.patch` applies with `patch -p1` (or `git apply`) from `dogwolfshittyboy/`; the same files stand whole in `game/`. Pictures of the result in `pictures/`. `dots.json` is one line, so if something was baked since, take the six pictures `plain part head|body|legs|tail` and `plain cup won|lost` from `prototype5/look/r6/plain.json` instead.

1. **Aim buttons** (btn-aim-3). A colour for each part, gold when picked. Broken is grey but can still be pressed. When nothing can be aimed (blinded, dazzled) they are stone, like every button that cannot be pressed.
2. **Player names** (btn-names-3). The area and the animal's face: alive, else the last body, else the best run (my choice, he has not seen it), else a paw print. Three in a row, so 15 fit instead of 32 (he has not been told); anyone else can still type their name. The name button in the settings has it too.
3. **Achievements page** (btn-brags). Plaques with cups. Only an earned one can be pressed.
4. **Achievement card** (btn-award-2). A press anywhere or Escape closes it, and the keyboard returns to its plaque.
5. **When you earn one** (btn-toast). It waits until the blows, the meal or an ending are over, then stays about five seconds. It lies over what is there: the mutation buttons at home (where most achievements are earned), Focus, Flee, Head and Body in a fight. So it is a button itself: the first press puts it away, the next one reaches what is under it. He has not seen that. See `pictures/toast-at-home.png`. Two at once come one after the other. It replaces the words "achievement: ..." in the news. It has no sound yet.

One painter serves all 45 (`award.ts`, lines in `LINES`). He has judged three of them; the other 42 lines and pictures are in `feedback/cards/awards/`. A changed line is one line in `LINES`.

Changed since the pictures he judged: only one sun behind the animal on the card, every animal in the same pixel size, and very tall ones are framed by the head. "My eyes are up here" has a new line, because the moose has its extra eyes on the antlers.

New files: `award.ts`, `toast.ts`, `seated.ts` (paints a name), `seating.ts` (who is where), `pressable.ts` (what can be pressed), `inside.ts` (moved out of `main.ts`, which was too long; nothing in it changed). The old settings picture `plain player` is gone from `dots.json`, since nothing uses it; a new bake may bring it back.

Existing tests changed, because the look changed: `plain` (aimless is now stone), `desk` and `covers` (the name button has an animal, not a picture), `recorder`. The contrast checks in `clear` and `glyphs` now cover the new colours too.
Checks: 777 of 777 tests, tsc, oxlint, knip, build. 31 faults put in on purpose, each caught by a test. Played in a browser: made a dogwolf at 1280x800, and at 1280x800 and 844x390 broke an elephant's jaw, saw the pop-up, opened a card by keyboard, closed it with Escape and with a press.
