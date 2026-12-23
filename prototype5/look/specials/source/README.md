# The first six specials, each with a motion of its own

Two patches, both against the builder's base-move copy (w40, 2026-12-22 evening). From the folder that holds `game/` and `prototype5/`:

- `patch -p1 < sprites-joined.patch`: the necks and all the new animals, with both versions of `beast.js` joined.
- `patch -p1 < specials.patch`: the six motions (`game/src/ui/specials.ts`), their tests, and a few lines in `motions.ts`, `reach.ts`, `grip.ts`, `blow.ts`, `duel.ts`, `reaction.ts` and `sound/voices.ts`.

With both in, `npm run check` passes (488 tests).

To rebuild the page: `specials.ts` goes in `game/demo/`, `specials.html` and `vite.demo.ts` in `game/`; run `npx vite build --config vite.demo.ts`; copy `out-demo/specials.html` to `index.html` and `out-demo/assets/` here.
