import { born, moveOf, purebred } from '../src/rules/creature.ts';
import type { Creature, Genome } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import type { Fight, FightEvent, Fighter } from '../src/rules/fight.ts';
import { newGame } from '../src/rules/game.ts';
import type { Game, Run } from '../src/rules/game.ts';
import { species } from '../src/rules/species.ts';
import type { AreaId, SpeciesId } from '../src/rules/species.ts';
import { paintBeast } from '../src/ui/beast.ts';
import { STAGE } from '../src/ui/brush.ts';
import { dotsFor, jolt } from '../src/ui/camera.ts';
import { fightPage } from '../src/ui/duel.ts';
import { paintEffect, paintLetters } from '../src/ui/effects.ts';
import type { Effect } from '../src/ui/effects.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import { Pen } from '../src/ui/pen.ts';
import { advance, show } from '../src/ui/playback.ts';
import type { Playback } from '../src/ui/playback.ts';
import { appearing } from '../src/ui/stack.ts';
import { Window } from '../src/ui/view.ts';
import { paint } from '../src/ui/widgets.ts';

type End = 'full' | 'half' | 'guarded' | 'dodged' | 'kills';
const $ = (id: string): HTMLElement => { const e = document.getElementById(id); if (e === null) throw new Error(id); return e; };
const canvas = $('game') as HTMLCanvasElement, world = $('scene') as HTMLCanvasElement;
const cross = (head: SpeciesId, body: SpeciesId, legs: SpeciesId, tail: SpeciesId): Genome => ({ head, body, legs, tail, senses: tail, special: body });
const mix = (own: SpeciesId, other: SpeciesId): Genome => { const { special } = species(own), part = special.kind === 'move' ? special.move.part : 'head'; return { ...(part === 'head' ? cross(own, other, other, own) : part === 'legs' ? cross(other, other, own, own) : cross(other, own, other, own)), special: own }; };
type Entry = { readonly name: string; readonly line: string; readonly area: AreaId; readonly who: readonly (readonly [string, Genome])[] };
const entry = (name: string, line: string, area: AreaId, id: SpeciesId, others: readonly SpeciesId[]): Entry => ({ name, line, area, who: [['Itself', purebred(id)], ...others.map((other): [string, Genome] => ['Crossed with ' + species(other).name.toLowerCase(), mix(id, other)])] });
const MOVES: Record<string, Entry> = {
  longhorn: entry('Longhorn', 'Hook ’em: scrapes a hoof, sweeps its horns up, then rages. Full charge: sweeps twice.', 'woods', 'bull', ['pig', 'giraffe']),
  boar: entry('Boar', 'Tusk rip: scuttles in, gets its snout under them and jerks up. Full charge: a third jerk throws them.', 'woods', 'boar', ['cat', 'elephant']),
  bighorn: entry('Bighorn ram', 'Skull ram: backs off, rears up and drops on them; both see stars. Full charge: their legs wobble.', 'mountains', 'bighorn', ['skunk', 'camel']),
  bison: entry('Bison', 'In its prime: runs through them, out of the picture, and back in behind itself. Full charge: hits them again on the way.', 'mountains', 'bison', ['hare', 'horse']),
  snowleopard: entry('Snow leopard', 'Cliff pounce: lands on their back and jumps home off it. Full charge: out of the top of the picture, and down on them.', 'tundra', 'snowleopard', ['wombat', 'moose']),
  armadillo: entry('Armadillo', 'Roll up: bounces into them as a ball, and stays one because it is guarding. Full charge: three bounces.', 'jungle', 'armadillo', ['moose', 'cat']),
  lion: entry('Lion', 'Mighty roar: one deep breath, and the enemy is blown back. Full charge: the whole picture shakes.', 'savanna', 'lion', ['hare', 'elephant']),
  hyena: entry('Hyena', 'Easy pickings: gets its teeth in and shakes. Full charge: shakes until something cracks.', 'savanna', 'hyena', ['cat', 'giraffe']),
  giraffe: entry('Giraffe', 'Neck swing: the neck comes over like a hammer. Full charge: once round first.', 'savanna', 'giraffe', ['pig', 'hippo']),
  polarbear: entry('Polar bear', 'Ice breaker: rears up and drops its whole weight on them. Full charge: the ground cracks wide open.', 'tundra', 'polarbear', ['goat', 'moose']),
  arcticfox: entry('Arctic fox', 'Snow dive: listens, dives in nose first and comes up under them. Full charge: higher and longer.', 'tundra', 'arcticfox', ['pig', 'horse']),
  hippo: entry('Hippo', 'River jaws: only its eyes look out, until it bursts out with its mouth open. Full charge: does not let go.', 'delta', 'hippo', ['cat', 'giraffe']),
  elephant: entry('Elephant', 'Trunk throw: picks them up and drops them. Full charge: throws them out of the picture, and waits.', 'delta', 'elephant', ['dog', 'zebra']),
  rhino: entry('Rhino', 'Horn charge: starts slowly and does not stop when it hits. Full charge: drives them to the edge and tosses them.', 'delta', 'rhino', ['goat', 'giraffe']),
};
const chosen = (): Entry => MOVES[pick.move] ?? MOVES['longhorn']!;
const pick: { move: string; who: number; them: SpeciesId; end: End; side: 'you' | 'foe'; odd?: Genome } = { move: 'longhorn', who: 0, them: 'wolf', end: 'full', side: 'you' };
const pen = new Pen(canvas, STAGE.w, STAGE.h), view = new Window(world), calm = matchMedia('(prefers-reduced-motion: reduce)');
const run: Run = { dna: 0, beaten: { woods: 0, mountains: 0, jungle: 0, savanna: 0, tundra: 0, delta: 0 }, trophies: [], bosses: [], offer: [], eaten: {} } as Run;
let fight: Fight, tick = 0, wait = 0, playback: Playback | null = null, effects: Effect[] = [], shake = 0, dots = 3, slow = false, beat = 0;
const gameWith = (now: Fight): Game => ({ ...newGame(1), scene: { at: 'fight', run, hunt: { area: chosen().area, step: 3, foes: [now.foe, now.foe, now.foe, now.foe] }, fight: now } });
const make = (creature: Creature, rank: Fighter['rank'], hp: number): Fighter => ({ ...fighter(creature, rank), hp });
const start = (): void => {
  const special = pick.end === 'half' ? 2 : 4, low = pick.end === 'kills', them = pick.side === 'foe' ? 'you' : 'foe';
  const doer = born(pick.odd ?? (chosen().who[pick.who] ?? chosen().who[0]!)[1]), victim = born(purebred(pick.them)), rank = (side: 'you' | 'foe'): Fighter['rank'] => (side === 'you' ? 'player' : 'prey');
  const made = { [pick.side]: make(doer, rank(pick.side), 0.8), [them]: make(victim, rank(them), low ? 0.2 : 0.9) } as Record<'you' | 'foe', Fighter>;
  Object.assign(made[pick.side].charge, { special }); made[them].last = 0;
  fight = { ...made, intent: { move: 'bite', shown: 'guard', aim: 'body', focus: false }, turn: 3, first: pick.side, blow: 'bite' };
  playback = null; effects = []; wait = 14; beat = 0;
};
const step = (): void => {
  const goal = pick.end === 'half' ? 3 : 6, by = pick.side, them = by === 'foe' ? 'you' : 'foe';
  if (wait-- > 0) return;
  if (beat > 0) { start(); return; }
  if (fight[by].charge.special < goal) { fight = structuredClone(fight); fight[by].charge.special = goal; if (by === 'foe') fight.intent = { move: 'special', shown: 'special', aim: 'body', focus: false }; wait = by === 'foe' ? 26 : 2; return; }
  const result = pick.end === 'guarded' || pick.end === 'dodged' ? pick.end : 'hit', damage = result === 'hit' ? (goal === 6 ? 0.3 : 0.16) : 0, after = structuredClone(fight);
  after[them].hp = pick.end === 'kills' ? 0 : after[them].hp - damage; after[by].charge.special = 1; after.intent = { move: 'bite', shown: 'guard', aim: 'body', focus: false };
  const plain = moveOf(after[by].creature, 'special')!, move = goal === 6 ? { ...plain, ...plain.peak } : plain;
  const blow: FightEvent = { kind: 'move', by, id: 'special', move, aim: 'body', result, damage, critical: false, full: goal === 6, after };
  after[by].stance = move.stance;
  const answer = structuredClone(after), bite = moveOf(after[them].creature, 'bite')!; // whoever guards as it strikes shows what that is good for
  playback = { game: gameWith(fight), events: move.stance === 'rolled' && pick.end !== 'kills' ? [blow, { kind: 'move', by: them, id: 'bite', move: bite, aim: 'head', result: 'guarded', damage: 0, critical: false, full: false, after: answer }] : [blow], t: 0 };
};
const frame = (): void => {
  tick += 1; effects = effects.map((each) => ({ ...each, life: each.life - 1 })).filter(({ life }) => life > 0); shake = Math.max(0, shake - 1);
  if (playback === null) step(); else {
    const playing = playback, last = playing.events.at(-1)!.after, { playback: next, landed } = advance(playing);
    effects = appearing(effects, { playing, playback: next, landed, game: gameWith(playing.events[0]!.after), dots });
    if (landed?.kind === 'move' && landed.damage > 0 && !calm.matches) shake = 4;
    playback = next; if (next === null) { fight = structuredClone(last); fight[pick.side].stance = 'open'; wait = pick.end === 'kills' ? 6 : 22; beat = 1; }
  }
  render();
};
const render = (): void => {
  const now = playback?.game ?? gameWith(fight), { scene } = now; if (scene.at !== 'fight') return;
  const still = { tick, dots, doing: null, flash: null, caption: '', calm: calm.matches };
  const page = fightPage(now, scene, { ...UNDECIDED }, playback === null ? still : { ...still, ...show(playback, tick) });
  const quakes = !calm.matches && page.beasts.some(({ stage }) => stage.quake >= 0.5);
  view.paint({ place: page.scene, zoom: page.zoom, tick, jolt: jolt(shake, quakes, tick), calm: calm.matches }, (inside) => { for (const beast of page.beasts) paintBeast(inside, { ...beast, mark: null }, page.zoom); for (const effect of effects) paintEffect(inside, effect); });
  pen.clear();
  for (const widget of page.widgets) if (widget.kind === 'plate' || widget.kind === 'brew') paint(pen, widget);
  for (const effect of effects) paintLetters(pen, effect, page.zoom);
};
const fit = (): void => { const box = $('stage').getBoundingClientRect(), ratio = devicePixelRatio; dots = dotsFor(box.width * 480 / 376 * ratio, box.width * 480 / 376 * 0.5625 * ratio); const k = box.width / 376; canvas.style.cssText = `width:${480 * k}px;height:${270 * k}px;left:${-104 * k}px;top:0`; pen.fit(k * ratio); };
const press = (group: HTMLElement, value: string): void => { for (const each of group.querySelectorAll('button')) each.setAttribute('aria-pressed', String(each.value === value)); };
const doers = (): void => { $('who').replaceChildren(...chosen().who.map(([name], i) => Object.assign(document.createElement('button'), { value: String(i), textContent: name }))); press($('who'), '0'); $('line').textContent = chosen().line; };
$('move').replaceChildren(...Object.entries(MOVES).map(([value, { name }]) => Object.assign(document.createElement('button'), { value, textContent: name })));
const choose = (key: string, value: string): void => { if (key === 'speed') { slow = value === 'slow'; return; } Object.assign(pick, { [key]: key === 'who' ? Number(value) : value }); if (key === 'move') { pick.who = 0; doers(); dispatchEvent(new CustomEvent('picked', { detail: value })); } start(); };
for (const group of document.querySelectorAll<HTMLElement>('[data-of]')) group.addEventListener('click', ({ target }) => { if (!(target instanceof HTMLButtonElement)) return; choose(group.dataset['of']!, target.value); press(group, target.value); });
if (MOVES[location.hash.slice(1)] !== undefined) pick.move = location.hash.slice(1);
doers(); press($('move'), pick.move); dispatchEvent(new CustomEvent('picked', { detail: pick.move }));
Object.assign(window, { demo: { doers, frame, render, pick, start, at: () => playback?.t ?? -1, charge: () => fight[pick.side].charge.special, halt: () => { halted = true; } } }); let halted = false;
fit(); addEventListener('resize', fit); start(); document.body.dataset['ready'] = '1';
let last = 0; const loop = (t: number): void => { if (!halted && t - last >= (slow ? 250 : 83)) { last = t; frame(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
