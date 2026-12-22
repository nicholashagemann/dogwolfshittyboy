import { act, options } from '../rules/game.ts';
import type { Action, Game } from '../rules/game.ts';
import { paintBeast } from './beast.ts';
import { INK, STAGE } from './brush.ts';
import type { Brush } from './brush.ts';
import { Buttons, place } from './buttons.ts';
import { deathOf, moodAt, paintDeath, paintDusk } from './death.ts';
import type { Death } from './death.ts';
import { deathPage } from './duel.ts';
import { paintEffect, paintNumber } from './effects.ts';
import type { Effect } from './effects.ts';
import { corners, paintHeader } from './header.ts';
import { chimeFor, paintNews, showOff, thumps } from './levelup.ts';
import { chew, laps, paintMeal, startMeal } from './meal.ts';
import type { Meal } from './meal.ts';
import { paintMood } from './moods.ts';
import { hurry, newsOf, SILENT, tell } from './news.ts';
import type { Ticker } from './news.ts';
import { afresh, aimAfter, picking, UNDECIDED } from './page.ts';
import type { Choice, Page, Showing } from './page.ts';
import { FIELD_BOX, mealPage, pageFor, whoPage } from './pages.ts';
import { FONTS, Pen } from './pen.ts';
import { enter, keep, readPlayers, savedOf, tidy, writePlayers } from './players.ts';
import type { Players } from './players.ts';
import { advance, changeEffects, effectsOf, fightIn, lastEffects, show } from './playback.ts';
import type { Playback } from './playback.ts';
import { isOutdated, load, NOTHING, restart } from './save.ts';
import type { Saved } from './save.ts';
import { recall, remember } from './store.ts';
import { paintTurn } from './touch.ts';
import { dotsFor } from './camera.ts';
import { Window } from './view.ts';
import { isLean, paint } from './widgets.ts';
import type { Deed, Hand, Lean, Press, Widget } from './widgets.ts';
import { Speaker } from '../sound/speaker.ts';
import { trackFor, tuneFor } from '../sound/tracks.ts';
import { cuesFor, pitchOf } from '../sound/voices.ts';
import type { VoiceName } from '../sound/voices.ts';

type App = { name: string | null; asking: boolean; typed: string; game: Game; saved: Saved; choice: Choice; playback: Playback | null; meal: Meal | null; death: Death | null; news: Ticker; effects: Effect[]; shake: number; hint: string; over: Press | null; held: boolean; tick: number; dots: number; scale: number };

const KEY = 'dogwolfshittyboy-players';
const MUTED = 'dogwolfshittyboy-muted';
const NAMELESS = 'dogwolfshittyboy-game'; // where the game was kept before there were names
const stage = document.querySelector<HTMLDivElement>('#stage');
const canvas = document.querySelector<HTMLCanvasElement>('#game');
const world = document.querySelector<HTMLCanvasElement>('#scene');
const turn = document.querySelector<HTMLCanvasElement>('#turn');
const form = document.querySelector<HTMLFormElement>('#who');
const input = document.querySelector<HTMLInputElement>('#who input');
if (stage === null || canvas === null || world === null || turn === null || form === null || input === null) throw new Error('the page is missing its stage');
const pen = new Pen(canvas, STAGE.w, STAGE.h);
const view = new Window(world);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const speaker = new Speaker(recall(MUTED) === 'yes', import.meta.env.BASE_URL);
const say = (...voices: readonly VoiceName[]): void => { speaker.play(voices.map((voice) => ({ voice, pitch: 1 }))); };

const fresh = (): Saved => ({ seed: Date.now() % 2147483647, before: NOTHING, picks: [] });
const players = (): Players => readPlayers(recall(KEY) ?? '');
const start = fresh();
const app: App = { name: null, asking: true, typed: '', game: load(start), saved: start, choice: UNDECIDED, playback: null, meal: null, death: null, news: SILENT, effects: [], shake: 0, hint: '', over: null, held: false, tick: 0, dots: 1, scale: 1 };

// Always starts from what is stored, so two open tabs cannot wipe out each other's players.
const store = (name: string): void => {
  remember(KEY, writePlayers(keep(enter(players(), name, ''), app.saved, app.game)));
};
const sitDown = (name: string): void => {
  const seated = enter(players(), name, recall(NAMELESS) ?? '');
  const saved = savedOf(seated) ?? fresh();
  const hint = isOutdated(seated[0]?.save ?? '') ? 'new rules, new run' : '';
  Object.assign(app, { name, saved, asking: false, typed: '', game: load(saved), choice: { ...UNDECIDED, leaf: 0 }, playback: null, meal: null, death: null, news: SILENT, effects: [], shake: 0, hint });
  input.value = '';
  store(name);
};

// One real step of the game: play it, save it, and say so if it earned something.
const play = (action: Action): void => {
  const { game: before, choice } = app;
  const index = options(before).findIndex((each) => JSON.stringify(each) === JSON.stringify(action));
  app.game = act(before, action);
  app.saved = { ...app.saved, picks: [...app.saved.picks, index] };
  app.choice = afresh({ ...choice, aim: aimAfter(before.scene, app.game.scene, choice.aim), focus: false, compare: false }, app.game.scene);
  app.playback = app.game.events.length > 0 ? { game: before, events: app.game.events, t: 0 } : null;
  if ((action.do === 'feast' || action.do === 'lick') && before.scene.at === 'spoils') app.meal = startMeal(before.scene, action.do, app.dots);
  if (app.name !== null) store(app.name);
  app.death = deathOf(before, app.game);
  app.news = hurry(app.news, newsOf(before, app.game));
};

const lean = (what: Lean, choice: Choice): Choice => {
  switch (what.kind) {
    case 'aim': return { ...choice, aim: what.part };
    case 'focus': return { ...choice, focus: !choice.focus };
    case 'compare': return { ...choice, compare: !choice.compare };
    case 'brag': return { ...choice, bragging: what.page };
    case 'parent': return picking(choice, what.id, app.game.mixing);
    case 'build': return { ...choice, build: what.index };
    case 'leaf': return { ...choice, leaf: what.page };
    case 'desk': return { ...choice, desk: what.to };
  }
};

// Starting over keeps every animal you beat and everything you earned.
const startOver = (): void => {
  const saved = restart(app.game, fresh().seed);
  Object.assign(app, { saved, game: load(saved), choice: { ...UNDECIDED, leaf: 0 }, playback: null, meal: null, death: null, news: SILENT, effects: [], shake: 0, hint: '' });
  if (app.name !== null) store(app.name);
};

const happen = (what: Deed): void => {
  switch (what.kind) {
    case 'act': { play(what.action); break; }
    case 'skip': { Object.assign(app, { meal: null, death: null }); break; }
    case 'sound': {
      speaker.mute(!speaker.muted);
      remember(MUTED, speaker.muted ? 'yes' : 'no');
      break;
    }
    case 'who': { app.asking = !app.asking; break; }
    case 'restart': { startOver(); break; }
    case 'enter': { if (app.typed !== '') sitDown(app.typed); break; }
    case 'player': { sitDown(what.name); }
  }
};

const press = (what: Press): void => {
  Object.assign(app, { hint: '', over: null });
  if (isLean(what)) app.choice = lean(what, app.choice);
  else happen(what);
  render();
};

const buttons = new Buttons(stage, { press, over: (button) => { Object.assign(app, { hint: button?.hint ?? '', over: button?.press ?? null }); } });

// Settings, or somebody else's turn: the game waits.
const away = (): boolean => app.asking || app.choice.desk !== 'shut';
const jolt = (shake: number): [number, number] => (shake === 0 ? [0, 0] : [shake % 2 === 1 ? 2 : -2, shake % 3 === 0 ? -1 : 1]);

const look = (): Page => {
  const { playback, meal, death, news, choice, tick, dots, game } = app;
  const still: Showing = { tick, dots, calm: calm.matches, doing: null, flash: null, caption: app.hint, over: app.over, player: app.name ?? '', muted: speaker.muted };
  if (app.asking) return whoPage({ ...app, names: players().map(({ name }) => name) }, app);
  if (away()) return pageFor(game, choice, still);
  if (playback !== null) return pageFor(playback.game, choice, { ...still, ...show(playback, tick) });
  if (death !== null) return deathPage(death, still);
  if (meal !== null) return { ...mealPage(meal.scene, meal.zoom), alt: meal.alt };
  return pageFor(game, choice, game.scene.at === 'spoils' ? { ...still, doing: { you: showOff(news), foe: { kind: 'waiting' } } } : still);
};

// Everything that lives in the place itself: animals, what hangs around them, blows and dinner.
const paintInside = (inside: Brush, page: Page): void => {
  if (isDead()) paintDusk(inside, moodAt(app.death?.frame ?? 0, calm.matches).dark);
  for (const beast of page.beasts) {
    const around = paintBeast(inside, beast, page.zoom);
    for (const status of beast.moods) paintMood(inside, status, around, calm.matches ? 8 : app.tick);
  }
  if (away()) return;
  for (const effect of app.effects) paintEffect(inside, effect);
  if (app.meal !== null) paintMeal(inside, app.meal);
};
const isDead = (): boolean => app.death !== null && app.playback === null && !away();
const paintOver = (zoom: number): void => {
  if (away()) return;
  for (const effect of app.effects) paintNumber(pen, effect, zoom);
  if (app.playback !== null) return;
  if (app.death !== null) paintDeath(pen, moodAt(app.death.frame, calm.matches));
  else if (app.meal === null) paintNews(pen, app.news, { x: 424, y: 82 });
};

// Which button the pointer or the keyboard is on.
const handOn = (widget: Widget): Hand => {
  const over = app.over !== null && 'press' in widget && widget.press !== null && JSON.stringify(widget.press) === JSON.stringify(app.over);
  return { over, down: over && app.held };
};

const render = (): void => {
  const page = look();
  const quake = !calm.matches && page.beasts.some(({ stage: { quake: force } }) => force >= 0.5) ? 1 + (app.tick % 6) : 0;
  view.paint({ place: page.scene, zoom: page.zoom, tick: app.tick, jolt: jolt(Math.max(app.shake, quake)), calm: calm.matches || isDead() }, (inside) => { paintInside(inside, page); });
  pen.clear();
  pen.rect(0, STAGE.menu, STAGE.w, STAGE.h - STAGE.menu, INK);
  paintHeader(pen, { place: page.place, step: page.step, muted: speaker.muted, settings: !app.asking });
  for (const widget of page.widgets) paint(pen, widget, handOn(widget));
  paintOver(page.zoom);
  canvas.setAttribute('aria-label', page.alt);
  buttons.show([...page.widgets, ...(isDead() ? [] : corners(app.asking ? null : away(), speaker.muted))].filter((widget) => 'press' in widget), app.scale);
  if (form.hidden === app.asking) {
    form.hidden = !app.asking;
    if (app.asking) input.focus();
  }
};

const stepFight = (playing: Playback): void => {
  const { playback, landed } = advance(playing);
  const { scene } = playing.game;
  app.playback = playback;
  if (landed !== null) {
    if (scene.at === 'fight') {
      app.effects.push(...effectsOf(landed, scene.fight), ...changeEffects(playing.events, fightIn(app.game)));
      speaker.play(cuesFor(landed, scene.fight));
    }
    if (landed.kind === 'move' && landed.damage > 0 && !calm.matches) app.shake = 4;
  }
  if (playback !== null) return;
  app.effects = lastEffects(app.game);
  if (app.effects.length > 0) say('fear');
  if (app.death !== null) say('toll');
};
const stepNews = (): void => {
  const [news] = app.news.list;
  const chime = chimeFor(app.news);
  if (news?.kind === 'words') app.hint = news.words;
  if (chime !== null) say(chime);
  if (thumps(app.news) && !calm.matches) app.shake = 4;
  app.news = tell(app.news);
};

const stepMeal = (meal: Meal): void => {
  app.meal = chew(meal);
  if (laps(app.meal)) speaker.play([{ voice: 'lick', pitch: pitchOf(meal.scene.self.creature) }]);
};

const stepShow = (): void => {
  if (app.playback !== null) stepFight(app.playback);
  else if (app.death !== null) app.death = { ...app.death, frame: app.death.frame + 1 };
  else if (app.meal !== null) stepMeal(app.meal);
  else stepNews();
};

const step = (): void => {
  app.tick += 1;
  if (!away()) {
    app.shake = Math.max(0, app.shake - 1);
    app.effects = app.effects.map((effect) => ({ ...effect, life: effect.life - 1 })).filter((effect) => effect.life > 0);
    stepShow();
  }
  const track = app.asking ? null : trackFor((app.playback?.game ?? app.game).scene);
  speaker.music(track === null ? null : tuneFor(track));
  render();
};

const resize = (): void => {
  const sharp = devicePixelRatio;
  app.dots = dotsFor(innerWidth * sharp, innerHeight * sharp);
  const scale = app.dots / sharp;
  app.scale = scale;
  stage.style.width = `${STAGE.w * scale}px`;
  stage.style.height = `${STAGE.h * scale}px`;
  pen.fit(scale * sharp);
};

paintTurn(turn);
place(input, FIELD_BOX);
input.addEventListener('input', () => { app.typed = tidy(input.value); });
form.addEventListener('submit', (event) => {
  event.preventDefault();
  press({ kind: 'enter' });
});
const [last] = players();
if (last !== undefined) sitDown(last.name);
addEventListener('resize', resize);
for (const name of ['pointerdown', 'pointerup', 'pointercancel']) addEventListener(name, () => { app.held = name === 'pointerdown'; });
for (const name of ['pointerdown', 'keydown']) addEventListener(name, () => { speaker.wake(); }); // browsers allow no sound before this
addEventListener('keydown', (event) => {
  if (event.target === input || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return; // a 1 in a name is not the first card
  if (isDead()) {
    event.preventDefault();
    press({ kind: 'skip' });
    return;
  }
  const does = buttons.cardAt(Number(event.key) - 1);
  if (does !== null) press(does);
});
resize();
render();
void Promise.all(FONTS.map((font) => document.fonts.load(font))).then(render); // the first picture may come before the letters do
setInterval(step, 1000 / 12);
