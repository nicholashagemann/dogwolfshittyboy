# Five approved buttons, fitted to the game (base: 6d36d68, same game/ as HEAD)
`buttons.patch` applies with `patch -p1` from the repo's `dogwolfshittyboy/`; the same files stand whole beside it. Pictures of the result in `pictures/`.
1. Broken part (btn-crack-2): cracks under the words, the "Broken" paper tag, and the lower power in red. New `cracks.ts`. The number only drops when the part is at 0, to what `injury` in `rules/force.ts` leaves (half; the juggernaut keeps 75%). `injury` is now exported: that file belongs to the balance session, nothing else in it changed.
2. Skip: the older rabbit he chose. `r6/plain.js` and `plain.json` hold it again, so a new bake gives the right one. `bake-low.js` bakes the low buttons.
3. Close (btn-close-2) on How to play.
4. A mutation from your old body (btn-inherit-2): the normal mutation buttons along the bottom. There can be up to six: more than three use the full width, five and six get a second row. Number keys pick them. He has only seen the row of up to three; the second row is mine.
5. The five low buttons of the lab (btn-lab-low): Unholy Union, Begin, Brags, Record, How to play. The caption moved 15 to the right to make room.
Checks: 760 of 760 tests (5 new, each seen red with its part broken), tsc, oxlint, knip, build. Played in a browser before the tag was added: new game, How to play closed, a fight won, Skip pressed. The broken, old-body and lab buttons were only seen on rendered pages, not in that game.
Does not touch any file of `r12/for-game/`.
