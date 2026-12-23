# evergreen (only looks.js changed)
- Trees: helper `trees` redrawn. One piece of wood per tree, forks that part slowly and taper, coat colour at the skull turning to bark (new RAMP `bark`, no more brick red). Grain runs along each branch and moves with it.
- Leaves: new helper `foliage`; seven masses per tree, five sizes, some behind the branches and some in front. The two trees differ. About 40% taller than the draft, about as wide (new `treeSize` keeps them the same size on both heads); `treetops` updated for the eye mutation.
- Mane: new helper `leafMane` reads the outline of the back from the drawing itself in every pose, so it sits on it: small bushes on the crest, locks sweeping back and down.
- Body: hip, middle and chest halfway between Irish elk and moose, slight shoulder hump, a moose's bell under the chin, legs paler downwards (new MARKS `paleLeg`), dark throat.
- Falling leaves are drawn only over open air, so no stray specks on the coat.
Drawn in ten poses for the cross and its full swap (final code), and for moose.irishelk.moose.irishelk (one round earlier): trees inside the picture in all of them.
Still weak: the bell under the chin is a plain lump; the falling leaves are 3 px, near specks; the biggest near crown is a bit smooth; the two trees still have the same branch plan, mirrored; grain on the body itself still uses the engine's `strands`. Not seen: lying dead, turned round, the finer pixel setting, real motion between poses.
