# The 14 specials, each with a motion of its own

Step 1 is in the game. Step 2 is cut against the live tree with step 1 in it (commit 388993e, 2026-12-22). From the folder that holds `game/` and `prototype5/`, in this order:

1. `patch -p1 < specials.patch`: the first six (longhorn, boar, bighorn, bison, snow leopard, rhino). No sprites.
2. `patch -p1 < specials-2.patch`: the other eight (armadillo, lion, hyena, giraffe, polar bear, arctic fox, hippo, elephant). It also teaches `beast.js` three things: rolling into a ball, aiming a trunk, swelling a mane. No animal looks any different when it doesn't use them.
3. The necks and new animals, waiting for Nick's yes: `sprites-after-specials-2.patch`. If they go in before step 2, use `sprites-joined.patch` instead, and ask for step 2 to be cut again.

`npm run check` passes after step 1 (500 tests), after step 2 (509), and after step 3 (506, run before the new cries were added to `test/finds.test.ts`).

New files in step 2: `ui/placing.ts` (where each of the two stands in a frame, moved out of `duel.ts`) and `ui/burrow.ts` (the hippo's water, the fox's snow).

To rebuild the page: `specials.ts` goes in `game/demo/`, `specials.html` and `vite.demo.ts` in `game/`; run `npx vite build --config vite.demo.ts`; copy `out-demo/specials.html` to `index.html` and `out-demo/assets/` here.
