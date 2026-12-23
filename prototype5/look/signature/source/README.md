# The Grab, and how to add the other five

`grab.patch` puts the Grab in the game. From the repo's root: `git apply -p1 prototype5/look/signature/source/grab.patch`. It was made on commit c7df5a6 plus the eaten body work of 22 December.
`grab.ts` (goes in `game/demo/`), `grab.html` and `vite.demo.ts` (both in `game/`) build the page on top of it: `npx vite build --config vite.demo.ts`.

A signature move is two motions in `motions.ts`: one below full charge, and one in `AT_FULL` that plays only when a full charge lands. `them` holds what happens to the enemy meanwhile: `hold` 0 to 1 pulls it between the front paws, `lift` 0 to 1 raises it to them, `over` turns it upside down.
A boss shows its charge under its plate as soon as its move is in `AT_FULL`.

## Agreed with balance, 22 December

- `full` on the move event comes with balance's big batch. Once that is in, leave that file out: `git apply -p1 --exclude=game/src/rules/fight.ts prototype5/look/signature/source/grab.patch`.
- The `special` part of every round-two boss and every last boss is the extinct animal, so it picks the right animation.
- Whether an animal may use the move is a separate mark, `signature: true`, that only bosses get. Always ask `moveOf(creature, 'special')` first: it is `null` for a Minotaur the player bred.
- Nick, later that day: a boss may use its move at any charge (the extra only at 6), and may bluff with it or feint into it.
  Below 6 the wind-up is small (one paw out), at 6 it is the big one (reared, both arms out), and both show in a bluff too. A feint into the move keeps the false stance and the glint in the eye, then snaps up into the big wind-up when it strikes.
