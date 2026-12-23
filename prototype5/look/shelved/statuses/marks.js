// Five status effects Nick shelved on 22 December 2026 (more moves should cause the old six instead). The marks are kept: abilities.html in commit e3076d1 shows how to paint them.
export const STATUSES = [
  { id: 'winded', name: 'Winded', rule: 'Its next attack does half damage.', out: 'Get rid of it with a cheap attack. Waiting does not help.', from: 'elephant', on: 'cat' },
  { id: 'dizzy', name: 'Dizzy', rule: 'Goes last for two turns.', out: 'Guard: that still goes first.', from: 'giraffe', on: 'wombat' },
  { id: 'exposed', name: 'Exposed', rule: 'Half its defense for two turns.', out: 'Guard until it is over.', from: 'grizzly', on: 'pig' },
  { id: 'sore', name: 'Sore spot', rule: 'The next hit on it is critical. Gone after two turns.', out: 'Guard: a stopped hit uses it up.', from: 'sable', on: 'dog' },
  { id: 'pinned', name: 'Pinned', rule: 'Cannot dodge this turn or the next.', out: 'Guard.', from: 'spidermonkey', on: 'wolf' },
];

// The marks, drawn the way the game draws bleeding and stun: specks with a dark edge. [x, y, size, colour], from the head, the body or the ground under it.
const each = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const MARKS = {
  winded: { on: 'mouth', colours: ['#a9bdd6', '#ffffff'], motes: tick => [0, 8].flatMap(late => { const t = (tick + late) % 16; return t > 13 ? [] : [[0, 0, 5], [3, -3, 5], [4, 2, 4]].map(([x, y, n], i) => [6 + t * 1.5 + x, 2 - t * .4 + y, t < 2 ? n - 2 : t > 11 ? n - 3 : n, i === 2 || t > 9 ? 0 : 1]); }) },
  dizzy: { on: 'head', colours: ['#c64fb0', '#ffc4ee'], motes: tick => each(34, i => { const a = i * .36 - tick * .4, r = 1 + i * .42; return [Math.cos(a) * r - 4, -32 + Math.sin(a) * r * .6, 2, i > 25 ? 1 : 0]; }) },
  exposed: { on: 'body', colours: ['#c8641e', '#ffdca8'], motes: tick => each(33, i => { const row = i / 11 | 0, u = i % 11; return [-14 + row * 9 + u * .8, -11 + u * 1.9, u < 2 || u > 8 ? 1 : 3, u > 2 && u < 8 && (tick + row * 4) % 20 < 5 ? 1 : 0]; }) },
  sore: { on: 'body', colours: ['#e0305c', '#ffe0e6'], motes: tick => { const p = tick % 14, r = p < 4 ? 6 + p * 1.2 : 10.8 - (p - 4) * .5; return [...each(36, i => [Math.cos(i * Math.PI / 18) * r, Math.sin(i * Math.PI / 18) * r, 2, 0]), [0, 0, p < 4 ? 6 : 4, p < 4 ? 1 : 0]]; } },
  pinned: { on: 'floor', colours: ['#8a5f38', '#f0cf96'], motes: tick => each(68, i => { const ring = i / 34 | 0, a = (i % 34) * Math.PI / 17, tug = tick % 24 < 4 ? (tick % 2) * 2 - 1 : 0; return [Math.cos(a) * 14 + tug, -7 - ring * 6 + Math.sin(a) * 3.5, 2, (i % 34) % 6 < 3 ? 1 : 0, Math.sin(a) < -.1]; }) },
};
