# Peekaboo, the spider monkey's move

`peekaboo.patch` holds the drawing: animation, sound, tests. No rules. It goes on top of `../../signature/source/signature.patch` (`patch -p1` from the repo's root), with or without `necks.patch`.

- Two motions in `ui/motions.ts`: `slap` below the charge that blinds, `peekaboo` from there on. `eyes: [7, 19]` are the frames its hands lie over the enemy's eyes.
- `fitEyes` in `ui/grip.ts` puts the hands on the eyes: it walks up, lowers its hands for a small enemy, and jumps up and holds on with its feet for a tall one. Only the head of a grown hogzilla is out of reach.
- With the body as the target, the hit shows on the face; the damage is the body's.

**Still to do when it goes in:** the big one plays at full charge only, because `atFull` looks at `full` (6). It should play from the charge that blinds: for the wind-up in `mannerOf` (`ui/duel.ts`) use `ripeOf(creature, 'special', 'blind')`; for the blow in `motionIn` (`ui/playback.ts`) look for the `status` event with `blind` that follows the move.

`peekaboo.ts` (goes in `game/demo/`), `peekaboo.html` and `vite.demo.ts` (both in `game/`) build the page.
