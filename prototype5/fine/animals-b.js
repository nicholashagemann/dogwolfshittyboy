// As animals.js: shared with the first set, with this set's own markings on top.
import * as first from '../animals-b.js';
export const { COATS_B, BODIES_B, EYES_B, HEADS_B, ANIMALS_B, PAWS_B, quills, shell, humps } = first;

const noise = (u, w) => { const k = Math.sin(u * 127.1 + w * 311.7) * 43758.5; return k - Math.floor(k); };
// Patches on a loose grid: distance to the nearest centre against the next one leaves pale lines between them.
const apart = (x, y, cell, gap) => {
  const u = Math.floor(x / cell), w = Math.floor(y / cell); let a = 1e9, b = 1e9;
  for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) { const d = Math.hypot(x - (u + i + .2 + noise(u + i, w + k) * .6) * cell, y - (w + k + .2 + noise(w + k + 9, u + i) * .6) * cell); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
  return b - a > gap;
};
const KNOWN = new Map(); // the same patches at every drawing, so each is worked out once
const patch = (x, y, cell, gap) => {
  if (x < 0 || y < 0 || x > 1023 || y > 1023) return apart(x, y, cell, gap);
  let table = KNOWN.get(cell); if (!table) KNOWN.set(cell, table = new Uint8Array(1024 * 1024)); // one gap for each size of cell
  return (table[y * 1024 + x] ||= apart(x, y, cell, gap) ? 2 : 1) === 2;
};
export const MARKS_B = {
  ...first.MARKS_B,
  giraffe: (x, y, v, t, n) => n < .78 && patch(x, y, 9.5, 1.9) ? (v > 2 ? 2 : 1) : Math.max(v, 3),
  giraffeLeg: (x, y, v, t, n) => t < .62 && patch(x, y, 7.5, 1.9) ? (v > 2 ? 2 : 1) : Math.max(v, 3),
};
