# The creature book's page

Shows the new sprites with the game's own fight code. No note boxes, no names, no addresses: it may be opened to anyone with the link.

To build, in a fresh folder outside the repo:
1. Copy `game/` and `prototype5/`, and today's `prototype5/*.js` to `today/`.
2. Apply `prototype5/look/specials/source/sprites-after-specials-2.patch`, then `prototype5/look/real-crosses/source/crosses.patch` (`patch -p1`). Skip once they are in the game; then drop `today.js` and the yellow line too.
3. Copy this folder to `book/`, with `rubik-*.woff2` and `OFL.txt` from `prototype5/look/font/`, and run `../game/node_modules/.bin/vite build` there.

Until stomp is gone from the rules, the copy also gives bull, bison, muskox, buffalo and daeodon the `chop` motion in `LEGS` (`game/src/ui/motions.ts`); elephant, mammoth, hippo and rhino keep the `stomp` motion as a heavy kick. The page calls both "Kick".

`finer.js` needs `prototype5/look/fine-pixels/low/{animals*.js,fine/}` copied to `finer/`; `engine.js` needs `prototype5/look/one-engine/one/` copied to `one/`.

Verdicts and notes are saved in the page's own storage, `verdicts/<id>`: `{ round, about, pick, note, at }`. The artifact declares `db` with rules that let only its owner read or write `verdicts` and `feedback` (the old book's notes). Keep those rules when the declaration changes.
