# The Grab, and how to add the other five

`grab.patch` puts the Grab in the game. From the repo's root: `git apply -p1 prototype5/look/signature/source/grab.patch`. It was made on commit c7df5a6 plus the eaten body work of 22 December.
`grab.ts` (goes in `game/demo/`), `grab.html` and `vite.demo.ts` (both in `game/`) build the page on top of it: `npx vite build --config vite.demo.ts`.

A signature move is two motions in `motions.ts`: one below full charge, and one in `AT_FULL` that plays only when a full charge lands. `them` holds what happens to the enemy meanwhile: `hold` 0 to 1 pulls it between the front paws, `lift` 0 to 1 raises it to them, `over` turns it upside down.
A boss shows its charge under its plate as soon as its move is in `AT_FULL`.
