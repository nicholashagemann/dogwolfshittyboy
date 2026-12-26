# After Nick's notes of 26 December: five crosses, the giant sloth, signature moves, the delta arena
Put in with `put-in.sh` (once), then `feedback/book-build/build.sh`. Every page shows the last one beside the new one.

| Card | Page | Key | Now |
|---|---|---|---|
| Fortress | `#patterns-crosses-fortress` | `redrawn3-fortress` | Two tusks, the ones before the last drawing. Front tusk, trunk, back tusk. |
| Zen | `#patterns-crosses-zen` | `redrawn3-zen` | Today's drawing with its short neck, and the head moved right, clear of the humps. The camel's tail and capybara feet from the last one are kept, so more than the head differs from today's. |
| Nine tails | `#patterns-crosses-ninetails` | `redrawn3-ninetails` | A neck halfway between today's and the last one. Nothing else. |
| Rude awakening | `#patterns-crosses-awakening` | `redrawn3-awakening` | Today's horns. Nothing else. |
| Blur | `#patterns-crosses-blur` | `redrawn3-blur` | Back legs flow into the feet, spots down to the toes. Claws stay. |
| Giant sloth | `#patterns-feet` | `newest2-megatherium--<animal>` | Fur runs on over the feet. The Reaper has the same legs. |
| Signature moves | `#moves-signature` | `move-signature--<animal>` | One start and one tell for each, charged or not. Six animals. |
| Delta arena | `#arena` | `arena-delta-2` | Claw marks stay on the cliff, no eyes in the cave. A button shows the last drawing. |

Big ego is today's drawing again and is not asked. Minotaur, Dogwolf and Juggernaut are unchanged.

A low charge takes a little longer than before, because it now has the whole wind-up: up to a third of a second.

**For the game, only after his yes, and never the whole folder.** `prototype5/look/r14/` is the book's set. It also holds drawings he has not judged (Juggernaut, elephant, ears), so copying it into the game would let those in. For each card he approves, the game designer cuts a patch against the game's own drawings. The moves have theirs already: `for-game-moves.patch` (motions and a test). `arena.ts` waits with the tundra arena. It type-checks, but the game's lint finds ten style faults in it (length, nesting); the game designer tidies those before it goes in.

Checked: from the first waiting frame until the animal goes for the enemy, a low and a full charge are the same picture dot for dot, for all six. Before, they differed from the first frame.

The Great antlers in the book are the new ones, still waiting for him. The patch for the game changes the ones that are in the game today.
