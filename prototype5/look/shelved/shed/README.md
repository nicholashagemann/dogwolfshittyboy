# Shed (off the shelf: Nick gave it to the moose, 22 December 2026)

Once a fight, an animal's antlers or horns break instead of another part. First drawn for the Irish elk, which kept Great antlers.

- `shed.patch`: the drawing (`prototype5/shed.js`) and its place in the game's screens. Made on commit 65b989b: `git apply -p1 prototype5/look/shelved/shed/shed.patch`. The rules are not in it.
- It needs one field from the rules: `fighter.shed`, true from the moment they fall until the fight ends. Balance has it, and the matching change to `test/letters.test.ts`, in the coming batch: apply this patch after that one. The bones of that rule: head, legs or tail is saved once, the blow still costs its health.
- Text: "once a fight, its antlers break instead of another part".
- Works on every horned head. A cross with the ability but a bare head grows two small forked antlers first (`crowned`). A special pair has an ability of its own and never sheds.
- To give it to another animal: change `'moose'` in `sheds` in `game/src/art/animal.ts`.
- Checked for the moose: 1492 drawings, none leaves the picture. In a copy with a stand-in rule every test of the game passed except the balance page's, which wants words for the new ability (`balance/words.ts`).
- The Grab (`../../signature/source/grab.patch`) changes three of the same files. Whichever lands second needs a small fit in `art/animal.ts`, `ui/duel.ts` and `ui/motion.ts`.
