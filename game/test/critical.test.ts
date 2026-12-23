import assert from 'node:assert/strict';
import { cuesFor } from '../src/sound/voices.ts';
import { lettersFor } from '../src/ui/letters.ts';
import { check, landed, setPicksAside } from './arena.ts';

setPicksAside();

check('a critical hit is said over whoever takes it, and only then', () => {
  const { yours, fight } = landed({ you: 'wolf', foe: 'moose', move: 'bite', foeMove: 'guard' });
  const said = (critical: boolean): string[] => lettersFor({ ...yours, critical }, fight, null).filter(({ words }) => words === 'critical!').map(({ on }) => on);
  assert.deepEqual([said(true), said(false)], [['foe'], []]);
});
check('a critical hit sounds deeper than the same blow without luck, and nothing else changes', () => {
  const { yours, fight } = landed({ you: 'wolf', foe: 'moose', move: 'bite', foeMove: 'call' });
  assert.equal(yours.result, 'hit');
  const [plain, lucky] = [false, true].map((critical) => cuesFor({ ...yours, critical }, fight));
  assert.ok(plain !== undefined && lucky !== undefined);
  const deeper = lucky.filter(({ pitch }, i) => pitch < (plain[i]?.pitch ?? 0));
  assert.deepEqual([lucky.map(({ voice }) => voice), deeper.map(({ voice }) => voice)], [plain.map(({ voice }) => voice), ['hit']]);
});
