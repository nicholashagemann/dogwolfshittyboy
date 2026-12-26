import { act, options } from '../rules/game.ts';
import type { Action, Game } from '../rules/game.ts';
import { paintBeast } from './beast.ts';
import { STAGE } from './brush.ts';
import type { Brush } from './brush.ts';
import { Buttons, place } from './buttons.ts';
import { endingOf, endingPage, isShowing, noiseOfEnding, older, paintBehind, paintEnding, resumed, skipped, slams } from './ending.ts';
import type { Ending } from './ending.ts';
import { recordPage } from './record.ts';
import { paintEffect, paintLetters } from './effects.ts';
import type { Effect } from './effects.ts';
import { canvas, form, input, stage, turn, world } from './elements.ts';
import { corners, dnaOn, paintHeader } from './header.ts';
import { showCredits } from './credits.ts';
import { flip, recallQuiet } from './hush.ts';
import { brewed, lastMade } from './lab.ts';
import { lean } from './lean.ts';
import { chimeFor, paintNews, showOff, thumps } from './levelup.ts';
import { chew, mealAfter, noiseOf, paintMeal, saysOf } from './meal.ts';
import type { Meal } from './meal.ts';
import { fearAfter, paintMood } from './moods.ts';
import { hurry, newsOf, SILENT, tell } from './news.ts';
import type { Ticker } from './news.ts';
import { afresh, aimAfter, FIELD_BOX, UNDECIDED } from './page.ts';
import type { Choice, Page, Showing } from './page.ts';
import { mealPage, pageFor, whoPage } from './pages.ts';
import { aloud, Pen } from './pen.ts';
import { tidy } from './players.ts';
import { hear } from './heard.ts';
import { advance, show } from './playback.ts';
import type { Playback } from './playback.ts';
import { homeOf } from './home.ts';
import { paintRemains } from './remains.ts';
import { tally } from './records.ts';
import type { Records } from './records.ts';
import { poolAfter, relive, restart } from './save.ts';
import type { Saved } from './save.ts';
import { fresh, names, reseat, seat, store, unseat } from './seats.ts';
import { appearing } from './stack.ts';
import { paintTurn } from './touch.ts';
import { dotsFor, jolt, spareIn, type Spare } from './camera.ts';
import { inOneFrame, Window } from './view.ts';
import { isLean, isSeat, paint } from './widgets.ts';
import type { Deed, Press, SeatDeed } from './widgets.ts';
import { Speaker } from '../sound/speaker.ts';
import { tuneOn } from './tunes.ts';
import type { VoiceName } from '../sound/voices.ts';

type App = { name: string | null; asking: boolean; typed: string; game: Game; records: Records; pool: ReturnType<typeof poolAfter>; saved: Saved; choice: Choice; playback: Playback | null; meal: Meal | null; ending: Ending | null; news: Ticker; effects: Effect[]; shake: number; hint: string; over: Press | null; tick: number; brew: number; dots: number; scale: number; spare: Spare };

const pen = new Pen(canvas, STAGE.w, STAGE.h);
const view = new Window(world);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const speaker = new Speaker(recallQuiet(), import.meta.env.BASE_URL);
const say = (...voices: readonly VoiceName[]): void => { speaker.play(voices.map((voice) => ({ voice, pitch: 1 }))); };

const start = fresh();
const app: App = { name: null, asking: true, typed: '', ...relive(start), saved: start, choice: UNDECIDED, playback: null, meal: null, ending: null, news: SILENT, effects: [], shake: 0, hint: '', over: null, tick: 0, brew: 0, dots: 1, scale: 1, spare: { x: 0, y: 0 } };

const type = (words: string): void => { app.typed = input.value = words; };
// Whatever was going on makes room for this game.
const open = (saved: Saved, name: string | null): void => {
  Object.assign(app, { name, saved, ...relive(saved), asking: name === null, playback: null, meal: null, ending: null, news: SILENT, effects: [], shake: 0, hint: '' });
  app.ending = resumed(app.game, homeOf(app.game, app.choice));
};
const sitDown = (name: string): void => {
  if (name === '') return;
  const { saved, outdated, isNew } = seat(name);
  open(saved, name);
  if (outdated) app.hint = 'new rules, new run';
  type('');
  app.choice = afresh({ ...UNDECIDED, ...lastMade(app.game), desk: isNew ? 'howto' : 'shut' }, app.game.scene);
  store(name, app);
};

// One real step of the game: play it, save it, and say so if it earned something.
const play = (action: Action): void => {
  const { game: before, choice } = app;
  const index = options(before).findIndex((each) => JSON.stringify(each) === JSON.stringify(action));
  app.game = act(before, action);
  Object.assign(app, { records: tally(app.records, before, app.game), pool: poolAfter(app.pool, app.game) });
  app.saved = { ...app.saved, picks: [...app.saved.picks, index] };
  app.choice = afresh({ ...choice, aim: aimAfter(before.scene, app.game.scene, choice.aim), focus: false, compare: false }, app.game.scene);
  app.playback = app.game.events.length > 0 ? { game: before, events: app.game.events, t: 0, focused: action.do === 'turn' && action.plan.focus } : null;
  app.effects = []; // whatever the last turn still had to say
  app.meal = mealAfter(before, app.game, action, app.dots);
  if (action.do === 'mutate') say('mutate');
  if (app.name !== null) store(app.name, app);
  app.ending = endingOf(before, app.game, calm.matches);
  app.news = hurry(app.news, newsOf(before, app.game));
};

// Starting over keeps every animal you beat and everything you earned.
const startOver = (): void => {
  open(restart(app.game, fresh().seed, app.records), app.name);
  app.choice = afresh({ ...app.choice, desk: 'shut', bragging: 0 }, app.game.scene);
  if (app.name !== null) store(app.name, app);
};

const takeName = (from: string | null, to: string): void => {
  if (from === null || to === '' || names().includes(to)) return;
  reseat(from, to);
  Object.assign(app, { name: to, choice: { ...app.choice, desk: 'open' } });
};
// Who plays, and starting over.
const manage = (what: SeatDeed): void => {
  switch (what.kind) {
    case 'who': { app.asking = !app.asking; type(''); break; }
    case 'restart': { startOver(); break; }
    case 'enter': { sitDown(app.typed); break; }
    case 'player': { sitDown(what.name); break; }
    case 'forget': {
      unseat(app.name ?? '');
      open(fresh(), null);
      app.choice = UNDECIDED;
      break;
    }
    case 'rename': { takeName(app.name, app.typed); }
  }
};

const happen = (what: Exclude<Deed, SeatDeed>): void => {
  switch (what.kind) {
    case 'act': { play(what.action); break; }
    case 'skip': { Object.assign(app, { meal: null, effects: [], ending: skipped(app.ending) }); break; }
    case 'credits': { void showCredits(); break; }
    case 'sound': case 'music': { flip(speaker, what.kind); }
  }
};

const press = (what: Press): void => {
  Object.assign(app, { hint: '', over: null });
  if (isLean(what)) app.choice = lean(what, app.choice);
  else if (isSeat(what)) manage(what);
  else happen(what);
  if (what.kind === 'unite') { app.brew = brewed({ ...app, brew: 0 }, calm.matches); say('mutate'); } // at once, so that a still picture never goes blank
  if (what.kind === 'desk' && what.to === 'rename') type(app.name ?? '');
  render();
};

const buttons = new Buttons(stage, { press, over: (button) => { Object.assign(app, { hint: button?.hint ?? '', over: button?.press ?? null }); }, stir: inOneFrame(() => { render(); }) }); // a button answers the pointer at once, not at the next step

// Settings, the record, or somebody else's turn: the game waits.
const away = (): boolean => app.asking || app.choice.desk !== 'shut';
const isTyping = (): boolean => app.asking || app.choice.desk === 'rename';

const look = (): Page => {
  const { playback, meal, ending, news, choice, tick, dots, game } = app;
  const still: Showing = { tick, dots, calm: calm.matches, doing: null, flash: null, caption: app.hint, over: app.over, brew: app.brew, home: homeOf(game, choice), player: app.name ?? '', quiet: speaker.quiet, typed: app.typed, names: names() };
  if (app.asking) return whoPage({ ...app, names: still.names ?? [] }, still);
  if (choice.desk === 'record') return recordPage(app.records, still);
  if (away()) return pageFor(game, choice, still);
  if (playback !== null) return pageFor(playback.game, choice, { ...still, ...show(playback, tick) });
  if (ending !== null) return endingPage(ending, still);
  if (meal !== null) return { ...mealPage(meal.scene, meal.zoom), alt: meal.alt };
  return pageFor(game, choice, game.scene.at === 'spoils' ? { ...still, doing: { you: showOff(news), foe: { kind: 'waiting' } } } : still);
};

// Everything that lives in the place itself: animals, what hangs around them, blows and dinner.
const paintInside = (inside: Brush, page: Page): void => {
  paintRemains(inside, page.remains, app.tick, calm.matches);
  if (app.ending !== null && app.playback === null && !away()) paintBehind(inside, app.ending, calm.matches);
  for (const beast of page.beasts) {
    const around = paintBeast(inside, beast, { zoom: page.zoom, spare: app.spare });
    for (const status of beast.moods) paintMood(inside, status, around, calm.matches ? 8 : app.tick);
  }
  if (away()) return;
  for (const effect of app.effects) paintEffect(inside, effect);
  if (app.meal !== null) paintMeal(inside, app.meal);
};
const isEnding = (): boolean => isShowing(app.ending) && app.playback === null && !away();
const paintOver = (zoom: number): void => {
  if (away()) return;
  for (const effect of app.effects) paintLetters(pen, effect, zoom);
  if (app.playback !== null) return;
  if (app.ending !== null) paintEnding(pen, app.ending, calm.matches);
  if (!isEnding() && app.meal === null) paintNews(pen, app.news, { x: 424, y: 82 });
};

const render = (): void => {
  const [page, dna] = [look(), dnaOn(app)];
  const quakes = !calm.matches && page.beasts.some(({ stage: { quake } }) => quake >= 0.5);
  view.paint({ place: page.scene, zoom: page.zoom, tick: app.tick, jolt: jolt(app.shake, quakes, app.tick), calm: calm.matches || isEnding(), spare: app.spare }, (inside) => { paintInside(inside, page); });
  pen.clear();
  paintHeader(pen, { place: page.place, step: page.step, dna, quiet: speaker.quiet, settings: !app.asking });
  for (const widget of page.widgets) paint(pen, widget, buttons.touch(widget));
  paintOver(page.zoom);
  canvas.setAttribute('aria-label', aloud(page.alt));
  buttons.show([...page.widgets, ...(isEnding() || app.choice.desk.endsWith('howto') ? [] : corners(app.asking ? null : away(), speaker.quiet, app.spare.y, dna))].filter((widget) => 'press' in widget), app.scale);
  if (form.hidden === isTyping()) {
    form.hidden = !isTyping();
    if (isTyping()) input.focus();
  }
};

const stepFight = (playing: Playback): void => {
  const { playback, landed, shake } = advance(playing);
  const { scene } = playing.game;
  app.playback = playback;
  app.effects = appearing(app.effects, { playing, playback, landed, game: app.game, dots: app.dots });
  if (landed !== null) {
    if (scene.at === 'fight') hear(speaker, landed, scene.fight);
    if (!calm.matches) app.shake = Math.max(app.shake, shake);
  }
  if (playback === null && fearAfter(app.game).length > 0) say('fear');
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
  app.effects.push(...saysOf(app.meal));
  speaker.play(noiseOf(app.meal));
};

const stepEnding = (): void => {
  speaker.play(noiseOfEnding(app.ending));
  if (slams(app.ending)) app.shake = 4;
  app.ending = older(app.ending);
  if (!isShowing(app.ending)) stepNews();
};

const stepShow = (): void => {
  if (app.playback !== null) stepFight(app.playback);
  else if (app.ending !== null) stepEnding();
  else if (app.meal !== null) stepMeal(app.meal);
  else stepNews();
};

const step = (): void => {
  Object.assign(app, { tick: app.tick + 1, brew: brewed(app, calm.matches) });
  if (!away()) {
    app.shake = Math.max(0, app.shake - 1);
    app.effects = app.effects.map((effect) => ({ ...effect, life: effect.life - 1 })).filter((effect) => effect.life > 0);
    stepShow();
  }
  const { scene, mixing } = app.playback?.game ?? app.game;
  speaker.music(tuneOn({ scene, meal: app.meal, home: homeOf({ scene, mixing }, app.choice), ending: app.ending, asking: app.asking }));
  render();
};

const resize = (): void => {
  const [w, h] = [innerWidth * devicePixelRatio, innerHeight * devicePixelRatio];
  app.dots = dotsFor(w, h);
  app.spare = spareIn(w, h, app.dots);
  app.scale = app.dots / devicePixelRatio;
  stage.style.width = `${STAGE.w * app.scale}px`;
  stage.style.height = `${STAGE.h * app.scale}px`;
  pen.cover(app.dots, app.spare);
};

paintTurn(turn);
place(input, FIELD_BOX);
input.addEventListener('input', () => { app.typed = tidy(input.value); });
form.addEventListener('submit', (event) => {
  event.preventDefault();
  press({ kind: app.asking ? 'enter' : 'rename' });
});
for (const last of names().slice(0, 1)) sitDown(last);
addEventListener('resize', resize);
for (const name of ['pointerdown', 'pointerup', 'keydown']) addEventListener(name, () => { speaker.wake(); }); // browsers allow no sound before this
addEventListener('keydown', (event) => {
  if ((event.target === input && event.key !== 'Escape') || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return; // a 1 in a name is not the first card
  const does = isEnding() ? { kind: 'skip' } as const : buttons.forKey(event.key);
  if (does === null) return;
  event.preventDefault();
  press(does);
});
resize();
render();
setInterval(step, 1000 / 12);
