import assert from 'node:assert/strict';
import { recall, remember } from '../src/ui/store.ts';
import { check } from './arena.ts';

// Stands in for the browser's storage: `open` works, `full` can only be read, `blocked` throws at a touch.
const withStorage = (state: 'open' | 'full' | 'blocked', kept: Map<string, string>): void => {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get: () => {
    if (state === 'blocked') throw new Error('not allowed');
    return { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => {
      if (state === 'full') throw new Error('full');
      kept.set(key, value);
    } };
  } });
};
check('saves are kept in the browser, or in memory when it will not have them', () => {
  const kept = new Map([['old', 'here']]);
  withStorage('blocked', kept);
  assert.equal(recall('a'), null);
  remember('a', '1');
  assert.equal(recall('a'), '1');
  withStorage('full', kept);
  assert.equal(recall('old'), 'here');
  remember('old', 'newer');
  assert.equal(recall('old'), 'newer');
  withStorage('open', kept);
  remember('old', 'newest');
  assert.equal(recall('old'), 'newest');
  assert.equal(kept.get('old'), 'newest');
});
