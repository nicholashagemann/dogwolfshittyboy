# The first six specials, each with a motion of its own

Two patches, both checked against the live tree at commit 0c29ae7 (2026-12-22). They don't need each other, and go in either order. From the folder that holds `game/` and `prototype5/`:

- `patch -p1 < specials.patch`: the six motions (`game/src/ui/specials.ts`), their tests, and some changes elsewhere in `game/src/ui` and in `sound/voices.ts`. No sprites.
- `patch -p1 < sprites-joined.patch`: the necks and all the new animals, with both versions of `beast.js` joined. Waits for Nick's yes.

`npm run check` passes (500 tests) with the motions alone.

To rebuild the page: `specials.ts` goes in `game/demo/`, `specials.html` and `vite.demo.ts` in `game/`; run `npx vite build --config vite.demo.ts`; copy `out-demo/specials.html` to `index.html` and `out-demo/assets/` here.
