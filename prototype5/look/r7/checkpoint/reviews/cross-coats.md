# coats: looks.js (4 entries + one block right above `export const LOOKS`), beast.js (4 small lines)
Changed
- Phantom: stripes redrawn. They lean back over the rump and forward at the shoulder, taper to points, and now cover the hips and shoulders. The blue blob on the cheek is replaced by thin curved strokes, hair texture on the face, long white whiskers (the tiger's `feelers`) with a dark shadow, leg hair grown down over the hoof tops, zebra tail tuft purple.
- Juggernaut: one cracked-plate skin (`craggy`) on body, neck, legs, head and ear. Ear redrawn as soft shading, no pale rim, no line at the front. Lava cracks kept, now tapered with a dark edge.
- Loudmouth: one skin (`thinHair`: short hairs, few folds) on body, neck and all four legs; the head has the matching `bristle` grain and the jaw is no longer flat. Shape and hippo hind legs untouched.
- High horse: patches run over the cheek and shrink towards the nose, tail is giraffe root into loose horse hair, the ring-shaped banding on the long legs is gone, mane no longer breaks into single spikes in the own move.
- beast.js, all opt-in: `o.fine` in tube, `B.fine` in leg, `g.crestFine` for the mane, `COATED.craggy`. No other animal sets them.
Merge: the new block redefines glowBody, glowNeck, glowLeg and dappleTail; the older versions higher up in looks.js are now dead.
Checked: all four in ten poses, and each one swapped, in ten poses (high horse swapped was drawn before the mane change).
Still weak
- Juggernaut: the trunk has rings, not plates, so it is the one part with another texture. Belly is too dark to show plates.
- Phantom: the hoof shape is still the shared one, a little wider than the ankle. One wide pale wedge stays on the back near the shoulder.
- Loudmouth: head is a bit smoother than the body. High horse: lower legs are plain, the patches stop at the knee.
