// One fight scene, made from one version of the game's own code: what stands there, what it does, and the words over it.
// G: that version's modules (see arenas.js). Only what is asked for is played.
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const SPARE = { x: 0, y: 0 }, HARD = 0.3, SOFT = 0.15;

export const arena = (G, name) => {
  const world = el('canvas'), words = el('canvas'), inner = el('div', { className: 'arena-stage' }, world, words), box = el('div', { className: 'arena-box' }, inner), figure = el('figure', {}, box, el('figcaption', { textContent: name }));
  world.setAttribute('role', 'img'); words.setAttribute('aria-hidden', 'true');
  const pen = new G.Pen(words, G.STAGE.w, G.STAGE.h), view = new G.Window(world);
  const run = { dna: 0, beaten: { woods: 0, mountains: 0, jungle: 0, savanna: 0, tundra: 0, delta: 0 }, trophies: [], bosses: [], offer: [], eaten: {} };
  let fight = null, playback = null, effects = [], tick = 0, shake = 0, dots = 2, place = 'woods', tell = null;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gameWith = now => ({ ...G.newGame(1), scene: { at: 'fight', run, hunt: { area: 'woods', step: 3, foes: [now.foe, now.foe, now.foe, now.foe] }, fight: now } });
  const make = (creature, rank) => ({ ...G.fighter(creature, rank), last: 0, ruse: 0 });
  const render = () => {
    if (fight === null) return;
    const now = playback?.game ?? gameWith(fight), still = { tick, dots, doing: { you: tell ?? { kind: 'waiting' }, foe: { kind: 'waiting' } }, flash: null, caption: '', calm: calm() };
    const page = G.fightPage(now, now.scene, { ...G.UNDECIDED }, playback === null ? still : { ...still, ...G.show(playback, tick) }), quakes = !calm() && page.beasts.some(({ stage }) => stage.quake >= 0.5);
    view.paint({ place, zoom: page.zoom, tick, jolt: G.jolt(shake, quakes, tick), calm: calm(), spare: SPARE }, inside => { for (const beast of page.beasts) G.paintBeast(inside, { ...beast, mark: null }, { zoom: page.zoom, spare: SPARE }); for (const effect of effects) G.paintEffect(inside, effect); });
    pen.clear(); for (const effect of effects) G.paintLetters(pen, effect, page.zoom);
  };
  const fit = () => { const { width } = box.getBoundingClientRect(); if (!width) return; const k = width / 376, ratio = devicePixelRatio; dots = G.dotsFor(480 * k * ratio, 270 * k * ratio); pen.fit(k * ratio); render(); };
  const size = new ResizeObserver(fit); size.observe(box);
  return {
    figure,
    // you and foe: species, or creatures made with this version's own rules
    set: ({ you, foe, where, wounds = [], mine: own = [] }) => { const mine = make(G.born(G.purebred(you)), 'player'), theirs = make(G.born(G.purebred(foe)), 'prey'); for (const part of wounds) theirs.parts[part] = 0; for (const part of own) mine.parts[part] = 0; place = where; fight = { you: mine, foe: theirs, intent: { move: 'bite', shown: 'guard', aim: 'body', focus: false }, turn: 3, first: 'you', blow: 'bite' }; playback = null; effects = []; shake = 0; world.setAttribute('aria-label', `${name}: ${you} against ${foe}`); fit(); },
    // what it stands like while it waits to do this
    threaten: (id, full) => { tell = id === null ? null : { kind: 'threatening', motion: G.motionAt(fight.you.creature, id, full ? 6 : 3) }; render(); },
    strike: (id, full, { aim = 'body', result = 'hit', breaks = false } = {}) => {
      const plain = G.moveOf(fight.you.creature, id), move = full && plain.peak !== undefined ? { ...plain, ...plain.peak } : plain, now = structuredClone(fight); now.you.charge[id] = full ? 6 : 3;
      const after = structuredClone(now), damage = result !== 'hit' || id === 'call' ? 0 : full ? HARD : SOFT; after.you.charge[id] = 1; after.foe.hp -= damage; if (breaks) after.foe.parts[aim] = 0; if (move.inflict !== undefined) after.foe.status[move.inflict] = 2;
      effects = []; playback = { game: gameWith(now), events: [{ kind: 'move', by: 'you', id, move, aim, result: id === 'call' ? 'done' : result, critical: false, full, after, damage }], t: 0 };
    },
    frame: () => {
      tick += 1; effects = effects.map(each => ({ ...each, life: each.life - 1 })).filter(({ life }) => life > 0); shake = Math.max(0, shake - 1);
      if (playback !== null) {
        const playing = playback, { playback: next, landed, shake: hard } = G.advance(playing);
        effects = G.appearing(effects, { playing, playback: next, landed, game: gameWith(playing.events[0].after), dots }); if (!calm()) shake = Math.max(shake, hard); playback = next;
      }
      render();
    },
    busy: () => playback !== null || effects.length > 0, stop: () => size.disconnect(), world,
  };
};
