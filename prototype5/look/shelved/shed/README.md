# Shed (shelved 22 December 2026)

Once a fight, an animal's antlers or horns break instead of another part. Drawn for the Irish elk; Nick liked it, but the elk kept Great antlers. It may go to another animal.

- `shed.patch`: the drawing (`prototype5/shed.js`) and its place in the game's screens. Made on commit c49a241; the rules are not in it.
- It needs one field from the rules: `fighter.shed`, true from the moment they fall until the fight ends. The bones of that rule: head, legs or tail is saved once, the blow still costs its health.
- Text: "once a fight, its antlers break instead of another part".
- Works on every horned head. A cross with the ability but a bare head grows two small forked antlers first (`crowned`).
- To give it to another animal: change `'irishelk'` in `sheds` in `game/src/art/animal.ts`.
- Checked: 1636 drawings, none leaves the picture; the game's 373 tests pass with it.
