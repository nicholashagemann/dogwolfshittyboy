import assert from 'node:assert/strict';
import { oddsOf } from '../src/rules/aim.ts';
import { RULES } from '../src/rules/balance.ts';
import { born, inflicts, movesOf, purebred, ripeOf } from '../src/rules/creature.ts';
import { takeTurn } from '../src/rules/fight.ts';
import type { Fight } from '../src/rules/fight.ts';
import { MOVES, MUTATION_IDS } from '../src/rules/moves.ts';
import { CARRIES } from '../src/rules/crossing.ts';
import { act, newGame } from '../src/rules/game.ts';
import { species, STARTERS, STATS, AREA_IDS, area } from '../src/rules/species.ts';
import { MEANS } from '../src/ui/chart.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import type { Choice } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { damageIn, effectsFor, hintFor, oddsIn } from '../src/ui/facts.ts';
import { DOT } from '../src/ui/dots.ts';
import { roleFor, wideIn } from '../src/ui/glyphs.ts';
import { CAPTION, linesIn, spoken } from '../src/ui/pen.ts';
import { effectsOf } from '../src/ui/playback.ts';
import type { Plan } from '../src/rules/fight.ts';
import { at, check, hunting } from './arena.ts';

const widthOf = (words: string): number => wideIn(roleFor(1), words) * DOT;
const STILL = { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' };
const ready = (prepare: (fight: Fight) => void = () => {}): Fight => {
  const { fight } = at(hunting(1, 'dog'), 'fight');
  Object.assign(fight.foe, { creature: born(purebred('hare')) });
  prepare(fight);
  return fight;
};
const said = (prepare: (fight: Fight) => void, focus = false): string => oddsIn(ready(prepare), { move: 'bite', aim: 'body', focus });
check('an attack begins with its real chance to hit, from the rules, and a call has none', () => {
  const fight = ready();
  const { hit } = oddsOf(fight, 'you', { move: 'bite', aim: 'body', focus: false }) ?? { hit: 0 };
  assert.ok(hit > 0.2 && hit < 1);
  assert.ok(said(() => {}).startsWith(`${Math.round(hit * 100)}% to hit, `));
  for (const move of ['call', 'guard'] as const) assert.equal(oddsIn(fight, { move, aim: 'body', focus: false }), '');
});
const brimming = (senses: number, dodge: number) => ({ you, foe }: Fight): void => {
  you.mods.senses = senses;
  foe.mods.dodge = dodge;
  you.charge.bite = RULES.full;
};
check('a full charge hits more often, also when focus fills it, and looking does not spend the focus', () => {
  assert.match(said(brimming(6, 0)), /^can't be dodged, /);
  assert.doesNotMatch(said(brimming(0, 6)), /^can't be dodged/);
  const fight = ready(({ you, foe }) => { you.mods.senses = 2; foe.mods.dodge = -1; you.charge.bite = RULES.full - 1; }); // close to even, so a bite is not certain without a full charge
  const before = structuredClone(fight);
  assert.match(oddsIn(fight, { move: 'bite', aim: 'body', focus: true }), /^can't be dodged, /);
  assert.doesNotMatch(oddsIn(fight, { move: 'bite', aim: 'body', focus: false }), /^can't be dodged/);
  assert.deepEqual(fight, before);
});
check('sharp senses show a chance of a critical hit, and blindness takes it away', () => {
  assert.match(said(({ you }) => { you.mods.senses = 6; }), /% critical, $/);
  assert.doesNotMatch(said(({ you }) => { Object.assign(you.mods, { senses: 6 }); you.status.blind = 1; }), /critical/);
});
check('the card of an attack says it, and it still fits', () => {
  const game = hunting(1, 'dog');
  const choice: Choice = { ...UNDECIDED };
  const cards = pageFor(game, choice, STILL).widgets.filter((widget) => widget.kind === 'card');
  assert.deepEqual(cards.map(({ move, hint }) => [move, /^(\d+% to hit|can't be dodged), /.test(hint)]), [['bite', true], ['leg', true], ['body', true], ['call', false], ['guard', false]]);
  const everyone = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.concat(area(id).boss))];
  for (const creature of everyone.flatMap((id) => [born(purebred(id)), born(purebred(id), 0, ['venom', 'shock', 'stinger']), born(purebred(id), 0, ['dread', 'glow'])])) {
    const fight = ready(({ you }) => { Object.assign(you, { creature }); you.mods.senses = 6; });
    for (const move of movesOf(creature)) {
      const hint = oddsIn(fight, { move, aim: 'body', focus: false }) + damageIn(fight, { move, aim: 'body', focus: false }) + hintFor(fight, move);
      for (const line of linesIn(hint, CAPTION, widthOf)) assert.ok(widthOf(line) <= CAPTION, `${Math.round(widthOf(line))} wide: ${line}`); // at full size, on two lines at most
    }
  }
});
// The number that comes up over the enemy, for every plain hit on these seeds.
const comesUp = (prepare: (fight: Fight) => void, plan: Plan): number[] => Array.from({ length: 400 }, (_, seed) => seed * 7919 + 1).flatMap((seed) => {
  const fight = ready(prepare);
  fight.intent = { move: 'call', shown: 'call', aim: 'body', focus: false };
  const before = structuredClone(fight);
  return takeTurn({ seed }, fight, plan).flatMap((event) => {
    if (event.kind !== 'move' || event.by !== 'you' || event.result !== 'hit' || event.critical) return [];
    return effectsOf(event, before).flatMap((effect) => (effect.kind === 'number' && effect.on === 'foe' ? [Number(effect.words)] : []));
  });
});
check('it says the least and the most damage a blow can do, and every number that comes up stays inside that', () => {
  const plan = { move: 'bite', aim: 'body', focus: false } as const;
  for (const [you, hp] of [['dog', 1], ['wolf', 1], ['cat', 1], ['wolf', 0.734], ['tiger', 0.5]] as const) {
    const prepare = (fight: Fight): void => { Object.assign(fight.you, { creature: born(purebred(you)) }); fight.foe.hp = hp; };
    const [least = 0, most = 0] = (/^(\d+)-(\d+) damage, $/.exec(damageIn(ready(prepare), plan)) ?? []).slice(1).map(Number);
    const seen = comesUp(prepare, plan);
    const [low, high] = [Math.min(...seen), Math.max(...seen)];
    assert.ok(least > 0 && least < most && seen.length > 100, `${you}: ${seen.length} hits`);
    assert.ok(low >= least && high <= most, `${you} at ${hp}: the card says ${least}-${most}, ${low} to ${high} came up`);
    assert.ok(low <= least + 1 && high >= most - 1, `${you} at ${hp}: the card says ${least}-${most}, only ${low} to ${high} came up`); // the very ends can be rare
  }
  assert.equal(damageIn(ready(), { ...plan, move: 'guard' }), '');
});
check('pointing at a name on the hexagon says what that number is for', () => {
  const begun = act(newGame(1), { do: 'born', genome: purebred('dog') });
  assert.equal(begun.scene.at, 'map');
  const { widgets } = pageFor(begun, UNDECIDED, STILL);
  const hints = widgets.flatMap((widget) => (widget.kind === 'spot' ? [[widget.label, widget.hint]] : []));
  assert.deepEqual(hints.map(([label]) => label), STATS.map((stat) => `${stat} ${species('dog').stats[stat]}`)); // the number is read out too
  assert.ok(new Set(hints.map(([, hint]) => hint)).size === 6 && hints.every(([, hint = '']) => hint.length > 5 && hint.length <= 90));
});
check('in the lab a part says which numbers it brings and a name on a hexagon what the number is for, in one line beside the buttons at the bottom', () => {
  const lab = { ...newGame(1), mixing: true };
  for (const parents of [['dog', 'dog'], ['dog', 'pig'], ['dog', 'cat']] as const) {
    const { widgets } = pageFor(lab, { ...UNDECIDED, lab: true, parents }, STILL);
    const parts = widgets.flatMap((widget) => (widget.kind === 'part' ? [widget] : []));
    assert.equal(parts.length, parents[0] === parents[1] ? 0 : 8);
    for (const { part, id, hint } of parts) assert.equal(hint, CARRIES[part].map((stat) => `${stat} ${species(id).stats[stat]}`).join(' and '));
    const names = widgets.flatMap((widget) => (widget.kind === 'spot' ? [widget] : []));
    assert.equal(names.length, parents[0] === parents[1] ? 6 : 18);
    for (const { label, hint } of names) assert.equal(hint, STATS.filter((stat) => label.startsWith(stat)).map((stat) => MEANS[stat]).join());
    for (const { label, hint } of [...parts, ...names]) {
      const right = Math.max(...widgets.flatMap((widget) => (widget.kind === 'chip' && widget.box[1] > 250 ? [widget.box[0] + widget.box[2]] : [])));
      const words = widgets.find((widget) => widget.kind === 'words');
      assert.ok(words !== undefined && words.x - widthOf(spoken(hint)) / 2 - 8 > right, `${label}: ${widthOf(spoken(hint))}`);
    }
  }
});
check('the hover of focus fits too', () => {
  const chips = pageFor(hunting(1, 'cat'), UNDECIDED, STILL).widgets.filter((widget) => widget.kind === 'chip');
  const focus = chips.find(({ title }) => title === 'focus');
  assert.ok(focus !== undefined && focus.hint.includes('a full charge hits more often') && focus.hint.length <= 90, String(focus?.hint.length));
});
check('a mutation that works earlier says so, in the hover and on the card', () => {
  const early = MUTATION_IDS.flatMap((id) => MOVES.flatMap((move) => {
    const creature = born(purebred('dog'), 0, [id]);
    return inflicts(creature, move).filter((status) => ripeOf(creature, move, status) < RULES.ripe[status]).map((status) => ({ creature, move, status }));
  }));
  assert.ok(early.length >= 3);
  for (const { creature, move, status } of early) {
    const fight = ready(({ you }) => { Object.assign(you, { creature }); });
    const needs = ripeOf(creature, move, status);
    assert.ok(hintFor(fight, move).includes(`at ${needs} charge`), `${creature.mutations.join()} ${move}`);
    assert.equal(effectsFor(fight, move).find((each) => each.status === status)?.needs, needs);
  }
});
const focusHint = (id: 'dog' | 'cat'): string => pageFor(hunting(1, id), UNDECIDED, STILL).widgets.flatMap((widget) => (widget.kind === 'chip' && widget.title === 'focus' ? [widget.hint] : [])).join('');
check('the hover of focus counts what it adds, and a dog gets more', () => {
  assert.ok(focusHint('cat').startsWith(`${RULES.focusCharge} more charge, ${RULES.focusGuard} on guard;`), focusHint('cat'));
  assert.ok(focusHint('dog').startsWith(`${RULES.focusCharge + 1} more charge, ${RULES.focusGuard} on guard;`), focusHint('dog'));
  assert.ok(focusHint('dog').length <= 90);
});
