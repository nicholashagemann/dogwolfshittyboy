# The six signature moves

`signature.patch` puts all six in the game: animations, sounds and the charge marks under a boss's health. No rules are in it. From the repo's root: `git apply -p1 prototype5/look/signature/source/signature.patch`.
It was made on balance's test copy of 22 December (step21, 18:34), before their batch landed. It needs their `full` on the move event. It will need fitting to what landed, and to Shed, which changes `art/animal.ts`, `ui/duel.ts` and `ui/motion.ts` too.
`moves.ts` (goes in `game/demo/`), `moves.html` and `vite.demo.ts` (both in `game/`) build the page on top of it: `npx vite build --config vite.demo.ts`.

| Move | Below 6 | At 6 | What 6 adds |
|---|---|---|---|
| Grab | `grab` | `grabbed` | ignores dodge |
| Saber stab | `stab` | `stabbed` | bleeds |
| Great antlers | `rake` | `raked` | blinds |
| Tusk charge | `tusks` | `tusked` | hurts the legs too |
| Bone crusher | `crush` | `crushed` | breaks parts twice as fast |
| Giant claws | `cleave` | `cleaved` | goes through a guard |

## How one is made

- Two motions in `ui/motions.ts`, joined in `AT_FULL`. Nobody else may use them: `test/signature-motions.test.ts` says so.
- `them` holds what happens to the enemy meanwhile. It stands still until the move reaches it (Nick: "it should pick up the animal not have the animal jump up"). `shut` closes its eyes.
- `hold: 1` puts it between the front paws from that frame on (`ui/grip.ts`). The attacker walks up until its paws are around the enemy, and the spot they hold then goes where they go. `over` turns it upside down.
- The first pose is the wind-up. Below 6 it is the small one, at 6 the big one, in a bluff too. A feint keeps the false stance and the glint in the eye, then snaps into the big wind-up.
- The big one plays only when the blow lands. A full Giant claws that goes through a guard counts as landing.
- A boss shows its charge as soon as its move is in `AT_FULL`.
- Round-two bosses borrow heads and legs, so every move must also look right without antlers, sabers, tusks or claws.

## Known

- A hell pig with a giraffe's head bites above a small enemy.
- Not looked at yet: calm mode, many status labels at once, a half-grown hogzilla, drawing time.
