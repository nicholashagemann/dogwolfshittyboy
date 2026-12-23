// The animals themselves, their shapes and their colours, are the same in both sets. Only what this set draws differently is written here.
import * as first from '../animals.js';
export const { COATS, BODIES, EYES, HEADS, ANIMALS } = first;
export const MARKS = {
  ...first.MARKS,
  skunkTailFine: (x, y, v, t) => v >= 4 || t > .93 || (v === 3 && t > .2 + (((x >> 1) * 7) % 11) * .035) ? 4 + (v >> 2) : Math.min(v, 2), // white where the light falls and at the tip; the fur does the fraying
};
// These stripes and spots are plain sums of where a dot is, so small dots can draw them with smooth edges.
for (const n of ['tiger', 'tigerLeg', 'tigerThigh', 'socks', 'tabby', 'cheetah', 'dots', 'smudges', 'flecks']) MARKS[n].sharp = true;
