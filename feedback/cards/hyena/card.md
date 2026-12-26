# The hyena's neck bite (group: Moves, page "The hyena", `#moves-hyena`)
New key: `move-hyena-2`. His words: "get rid of the back and forth, just have the animation be a neck grab and bite down".
Now: it leaps, takes the enemy by the neck and holds still. The enemy's head goes up. Then one bite down, and the enemy sinks. No shaking. The wind-up he approved is kept. Last beside new, in a real fight, on five enemies, at both charges.

To put it in:
1. feedback/book-build/t4 = a copy of t3 (game and prototype5). Over it: `specials.ts` and `reach.ts` in t4/game/src/ui/, and `mutations.js` from `../saw-teeth/` in t4/prototype5/.
2. `hyena.js` and `arenas3.js` into feedback/book/. `book.patch` adds the page to moves.js.
Films, last above new: `film-*.png`.

For the game, after his yes: `for-game.patch` (specials.ts, reach.ts), made against today's game. It holds the hyena's wind-up as well. 754 of 754 tests, alone and together with r12/for-game and the new teeth.
