import { hybrid, MIXED } from './art/hybrid.js';
import { dress } from './art/looks.js';
import { mutate } from './art/mutations.js';
import { unique, UNIQUE } from './art/unique.js';
import { UNIQUE_B } from './art/unique-b.js';
import { born, builds, nameOf, purebred, statOf } from './rules/creature.js';
import { mutation, MUTATION_IDS, SLOTS } from './rules/moves.js';
import { secret, SECRET_IDS } from './rules/secrets.js';
import { area, AREA_IDS, species, STARTERS, STATS } from './rules/species.js';
import { COATS, LOOK_TEXT, MODELS, RESULTS, SIZES } from './content.js';
import { box, has, onNotes } from './notes.js';
import { show, thumb } from './stage.js';

const main = document.querySelector('main'), theater = document.getElementById('theater');
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.flat()); return e; };
const title = text => text.charAt(0).toUpperCase() + text.slice(1);
const APPROVED = SECRET_IDS.filter(id => LOOK_TEXT[id]);
const HOMES = [{ place: 'home', name: 'Starters', ids: STARTERS }, ...AREA_IDS.map(id => ({ place: id, name: title(area(id).name), later: area(id).mutated.replace(/\b\w/g, c => c.toUpperCase()), ids: [...area(id).prey, area(id).boss], boss: area(id).boss }))];
const EVERYONE = HOMES.flatMap(({ ids }) => ids), homeOf = id => HOMES.find(({ ids }) => ids.includes(id));
const nice = id => title(species(id).name);
const artFor = (genome, mutations = []) => {
  const base = hybrid(genome, born(genome).secret ? 0 : MIXED);
  if (!base) return null;
  const { secret: hidden } = born(genome), looked = hidden && LOOK_TEXT[hidden] ? dress(base, hidden) : { ...base };
  return mutations.length ? mutate(looked, mutations) : looked;
};
const ownName = (look, { body }, id) => unique(look, id)?.name ?? (id === 'spines' && body === 'porcupine' ? 'Acupuncture' : undefined); // a porcupine's own quills grow instead
const WORDS = ['', 'very low', 'low', 'medium', 'high', 'very high', 'massive'];
const NS = 'http://www.w3.org/2000/svg', svg = (tag, attrs, text) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); if (text !== undefined) e.textContent = text; return e; };
const hexagon = creature => {
  const R = 84, at = (i, v) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [150 + Math.cos(a) * R * v / 5, 126 + Math.sin(a) * R * v / 5]; }, ring = f => STATS.map((_, i) => at(i, f(i)).map(n => n.toFixed(1)).join(',')).join(' ');
  const values = STATS.map(stat => statOf(creature, stat)), pic = svg('svg', { class: 'hex', viewBox: '0 0 300 252', role: 'img', 'aria-label': STATS.map((s, i) => `${s} ${+values[i].toFixed(1)}`).join(', ') });
  pic.append(svg('polygon', { class: 'full', points: ring(() => 5) }), ...[1, 2, 3, 4].map(v => svg('polygon', { class: 'web', points: ring(() => v) })), svg('polygon', { class: 'mine', points: ring(i => Math.min(6.2, values[i])) }));
  STATS.forEach((stat, i) => { const [x, y] = at(i, Math.max(5, Math.min(6.2, values[i]))), side = [0, 1, 1, 0, -1, -1][i], t = svg('text', { x: x + side * 8, y: y + [-10, -2, 8, 20, 8, -2][i], 'text-anchor': ['middle', 'start', 'end'][side < 0 ? 2 : side] }, `${title(stat)} `); const n = svg('tspan', { class: 'n' }, String(+values[i].toFixed(1))); t.append(n); pic.append(t); });
  return pic;
};
const fact = (name, text) => el('p', { className: 'fact' }, el('b', { textContent: name }), text);
const abilityOf = id => { const { special } = species(id); return fact(title(special.kind === 'move' ? special.move.name : special.name), `${title(special.text)}.${special.kind === 'move' ? ' Needs 3 charge.' : ' Always on.'}`); };
const words = creature => { const top = STATS.map(s => [s, statOf(creature, s)]).filter(([, v]) => v >= 4.5 || v <= 1.5); return top.map(([s, v]) => `${WORDS[Math.max(1, Math.min(6, Math.round(v)))]} ${s}`).join(', '); };
const sheet = (name, where, facts, creature, notes) => el('section', { className: 'sheet' }, el('div', {}, el('h2', { textContent: name }), el('p', { className: 'where', textContent: where }), ...facts), hexagon(creature), el('div', { className: 'notes' }, ...notes));

// A before and after, both sharp on a Mac screen: the files hold two dots for every point of the page.
const versus = (id, name, [before, after], wide) => el('figure', { className: wide ? 'versus wide' : 'versus' }, el('figcaption', { textContent: name }), ...[['a', before], ['b', after]].map(([side, label]) => { const pic = el('img', { alt: `${name}, ${label.toLowerCase()}`, onload: () => { pic.style.width = `${pic.naturalWidth / 2}px`; }, src: `pictures/${id}-${side}.png` }); return el('div', {}, pic, el('span', { textContent: label })); }));

// A tile per animal; drawn a few at a time so the page never stalls.
const queue = []; let pumping = false;
const pump = () => { const job = queue.shift(); if (!job) { pumping = false; return; } job(); setTimeout(pump, 0); };
const tile = (href, name, look, place, current, noteId, press = () => { location.hash = href; theater.scrollIntoView({ block: 'start' }); }) => {
  const c = el('canvas'), a = el('button', { className: `pick${has(noteId) ? ' noted' : ''}`, onclick: press }, c, el('b', { textContent: name }));
  a.dataset.notes = noteId; a.dataset.place = place; if (current) a.setAttribute('aria-current', 'true');
  if (look) { queue.push(() => thumb(c, look)); if (!pumping) { pumping = true; setTimeout(pump, 0); } } else c.width = 256;
  return a;
};
onNotes(() => { for (const a of document.querySelectorAll('[data-notes]')) a.classList.toggle('noted', has(a.dataset.notes)); });

let around = [];
const step = by => { if (around.length) { const now = location.hash.slice(1), i = around.indexOf(now); location.hash = around[(Math.max(0, i) + by + around.length) % around.length]; } };
document.getElementById('prev').onclick = () => step(-1); document.getElementById('next').onclick = () => step(1);
addEventListener('keydown', e => { if (e.target.matches('textarea,select,input')) return; if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });

const animals = id => {
  const { place, name, boss } = homeOf(id), creature = born(purebred(id)), pair = APPROVED.find(s => secret(s).pair.includes(id)), about = nice(id), partner = pair && secret(pair).pair.find(p => p !== id);
  around = EVERYONE.map(each => `animal-${each}`);
  const look = artFor(purebred(id)); theater.hidden = !look; if (look) show(look, creature, place, about);
  main.replaceChildren(sheet(about, `${name}${id === boss ? ', boss' : ''}${words(creature) ? `. ${title(words(creature))}.` : '.'}`, [abilityOf(id), ...(pair ? [fact('Secret partner', `${nice(partner)}, for ${secret(pair).name}.`)] : [])], creature,
    [box(`animal-${id}--sprite`, `${about}, sprite`, 'Sprite'), box(`animal-${id}--animation`, `${about}, animations`, 'Animations'), box(`animal-${id}--balance`, `${about}, stats and ability`, 'Stats and ability')]),
  ...HOMES.map(home => el('section', { className: 'group' }, el('h3', { textContent: home.later ? `${home.name}, then ${home.later}` : home.name }), el('div', { className: 'picks' }, home.ids.map(each => tile(`animal-${each}`, nice(each), artFor(purebred(each)), home.place, each === id, `animal-${each}`))))));
};

const BEST = { dogwolf: 2, stink: 4, blur: 4, undying: 4, phantom: 6, zen: 4, fortress: 4, ghost: 8, bone: 6, minotaur: 4, reaper: 4, evergreen: 0, juggernaut: 0, devil: 0, ego: 4, headbanger: 0, highhorse: 4, loudmouth: 4, ninetails: 0, unbreakable: 0, hogzilla: 5, awakening: 4, stampede: 0, eyes: 0 }; // which of the twelve builds to show first
const chosen = {};
const secrets = id => {
  const { name, text, pair } = secret(id), all = builds(...pair), pick = chosen[id] ?? BEST[id] ?? 0, genome = all[pick], creature = born(genome), about = title(name);
  around = APPROVED.map(each => `secret-${each}`);
  const look = artFor(genome); theater.hidden = !look; if (look) show(look, creature, 'secret', about);
  const choose = el('select', { id: 'build', onchange: () => { chosen[id] = Number(choose.value); secrets(id); } }, all.map((g, i) => el('option', { value: i, selected: i === pick, textContent: `${species(g.head).name} head, ${species(g.body).name} body, ${species(g.legs).name} legs, ${species(g.tail).name} tail, ${species(g.special).name} ability` })));
  const eyes = document.activeElement?.id === 'build';
  main.replaceChildren(sheet(about, `${nice(pair[0])} + ${species(pair[1]).name}`, [fact('Secret', `${title(text)}.`), fact('Look', LOOK_TEXT[id]), abilityOf(genome.special), el('label', { className: 'pickone' }, 'Which parts', choose)], creature,
    [box(`secret-${id}--look`, `${about}, look`, 'Look'), box(`secret-${id}--animation`, `${about}, animations`, 'Animations'), box(`secret-${id}--balance`, `${about}, effect and balance`, 'Effect and balance')]),
  el('section', { className: 'group' }, el('h3', { textContent: 'All 24' }), el('div', { className: 'picks' }, APPROVED.map(each => tile(`secret-${each}`, title(secret(each).name), artFor(builds(...secret(each).pair)[chosen[each] ?? BEST[each] ?? 0]), 'secret', each === id, `secret-${each}`)))));
  if (eyes) document.getElementById('build').focus();
};

const PARTS = ['head', 'body', 'legs', 'tail'], SPLITS = PARTS.flatMap((a, i) => PARTS.slice(i + 1).map(b => [a, b]));
const lab = (() => { const start = { a: 'wolf', b: 'elephant', split: 1, senses: 0, grown: {} }; try { const old = JSON.parse(localStorage.getItem('dogwolf-lab')); return old && EVERYONE.includes(old.a) && EVERYONE.includes(old.b) && old.a !== old.b ? { ...start, ...old } : start; } catch { return start; } })();
const any = list => list[Math.floor(Math.random() * list.length)];
const splicer = () => {
  try { localStorage.setItem('dogwolf-lab', JSON.stringify(lab)); } catch { /* it just starts fresh next time */ }
  const { a, b, split, senses, grown } = lab, genome = builds(a, b)[split * 2 + senses], mutations = Object.values(grown).filter(id => MUTATION_IDS.includes(id)), creature = born(genome, 0, mutations), hidden = creature.secret;
  const shown = hidden && LOOK_TEXT[hidden] ? hidden : null, name = shown ? title(secret(shown).name) : title(nameOf(genome)), look = artFor(genome, mutations), plain = artFor(genome), focus = document.activeElement?.id;
  around = []; theater.className = 'fixed'; theater.hidden = !look; if (look) show(look, creature, shown ? 'secret' : homeOf(genome.body).place, name);
  const parent = (key, label) => { const s = el('select', { id: `parent-${key}`, onchange: () => { const other = key === 'a' ? 'b' : 'a'; if (lab[other] === s.value) lab[other] = lab[key]; lab[key] = s.value; splicer(); } }, HOMES.map(home => el('optgroup', { label: home.name }, home.ids.map(id => el('option', { value: id, selected: lab[key] === id, textContent: nice(id) }))))); return el('label', { className: 'pickone' }, label, s); };
  const chips = (key, labels) => el('div', { className: 'chips' }, labels.map((text, i) => { const c = el('button', { id: `${key}-${i}`, textContent: text, onclick: () => { lab[key] = i; splicer(); } }); c.setAttribute('aria-pressed', lab[key] === i); return c; }));
  const grows = SLOTS.flatMap(slot => MUTATION_IDS.filter(id => mutation(id).part === slot).map(id => { // this very hybrid, wearing each one
    const on = grown[slot] === id, t = tile(null, title(ownName(plain, genome, id) ?? mutation(id).name), artFor(genome, [id]), homeOf(genome.body).place, false, `mutation-${id}`, () => { lab.grown[slot] = on ? '' : id; splicer(); });
    t.id = `grow-${id}`; t.title = mutation(id).text; t.setAttribute('aria-pressed', on); return t;
  }));
  const parts = SPLITS[split].join(' and '), about = `${nice(a)} (${parts}) + ${nice(b)}, ${species(genome.special).name} ability${mutations.length ? `, with ${mutations.map(id => mutation(id).name).join(', ')}` : ''}`;
  const random = el('button', { id: 'random', textContent: 'Random splice', onclick: () => { lab.a = any(EVERYONE); lab.b = any(EVERYONE.filter(id => id !== lab.a)); lab.split = Math.floor(Math.random() * 6); lab.senses = Math.floor(Math.random() * 2); lab.grown = {}; splicer(); } });
  const mutant = el('button', { id: 'mutate', textContent: 'Random mutations', onclick: () => { lab.grown = Object.fromEntries(SLOTS.filter(() => Math.random() < .5).map(slot => [slot, any(MUTATION_IDS.filter(id => mutation(id).part === slot))])); splicer(); } });
  main.replaceChildren(sheet(name, shown ? `${nice(a)} + ${species(b).name}. You found a secret!` : `${nice(a)} + ${species(b).name}`, [...(shown ? [fact('Secret', `${title(secret(shown).text)}.`)] : []), abilityOf(genome.special), ...mutations.map(id => { const own = ownName(plain, genome, id); return fact(own ? `${own} (${mutation(id).name})` : title(mutation(id).name), `${title(mutation(id).text)}.`); })], creature,
    [el('div', { className: 'two' }, parent('a', 'First parent'), parent('b', 'Second parent')), el('div', { className: 'chips', style: 'margin:12px 0 16px' }, random, mutant), box(`splice-${a}-${b}-${split}${senses}`, about, 'Notes on this splice')]),
  el('section', { className: 'group' }, el('fieldset', {}, el('legend', { textContent: `Two parts from the ${species(a).name}` }), chips('split', SPLITS.map(pair => pair.join(' + ')))),
    el('fieldset', {}, el('legend', { textContent: 'Senses and ability' }), chips('senses', [`${species(a).name} senses, ${species(b).name} ability`, `${species(b).name} senses, ${species(a).name} ability`])),
    el('fieldset', {}, el('legend', { textContent: 'Mutations: one for each part, one for the senses, one for the reflexes' }), el('div', { className: 'picks six' }, grows))));
  if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
};

const TWISTS = [...UNIQUE, ...UNIQUE_B, { mutation: 'spines', animals: ['porcupine'], name: 'Acupuncture' }], WEARS = { housecat: 'cat', bear: 'grizzly' }; // two heads go by another name in the drawings
const mutations = () => {
  theater.hidden = true; document.body.dataset.place = 'jungle';
  const on = (animal, id) => { Object.assign(lab, { a: animal, b: animal === 'wolf' ? 'elephant' : 'wolf', split: 0, senses: 0, grown: { [mutation(id).part]: id } }); }; // that animal's head and body, on a wolf
  const try_ = (animal, id, name) => tile('splicer', name, artFor(purebred(animal), [id]), homeOf(animal).place, false, `mutation-${id}`, () => { on(animal, id); if (mutation(id).part === 'legs') lab.split = 1; if (mutation(id).part === 'tail') lab.split = 2; location.hash = 'splicer'; scrollTo(0, 0); });
  main.replaceChildren(el('h2', { textContent: 'Mutations' }), el('p', { textContent: 'Each one on an ordinary animal, then on the one animal that takes it too far. Press a picture to splice with it.' }),
    ...SLOTS.map(slot => el('section', { className: 'group' }, el('h3', { textContent: title(slot) }), el('div', { className: 'list' }, MUTATION_IDS.filter(id => mutation(id).part === slot).map(id => { const own = TWISTS.find(u => u.mutation === id), star = WEARS[own.animals[0]] ?? own.animals[0]; return el('div', {}, el('p', { className: 'fact' }, el('b', { textContent: title(mutation(id).name) }), `${title(mutation(id).text)}.`), el('div', { className: 'two pics' }, try_(MODELS[id], id, nice(MODELS[id])), try_(star, id, own.name)), box(`mutation-${id}`, `${title(mutation(id).name)} mutation`, 'Notes')); })))));
};
const fresh = () => {
  const genome = purebred('boar'), creature = born(genome, 0, ['saw']);
  around = []; theater.className = 'fixed'; theater.hidden = false; show(artFor(genome, ['saw']), creature, 'woods', 'Tusksaw Massacre');
  main.replaceChildren(el('div', { className: 'two halves' }, el('div', {}, el('h2', { textContent: 'Tusksaw Massacre' }), el('p', { textContent: 'Saw teeth on a boar head. The chainsaws are back.' })), box('new-boar', 'Tusksaw Massacre', 'Notes')),
    el('section', { className: 'group' }, el('h3', { textContent: 'One animal, one colour' }), el('p', { textContent: 'Every ordinary hybrid now takes its colour from the body, with a slight shift in the parts from the other parent. Patterns stay and fade out at the neck.' }),
      ...COATS.map(([id, name]) => versus(`coat-${id}`, name, ['Before', 'Now'])), box('new-coats', 'One-colour coats', 'Notes', 'Too much? Not enough?')),
    el('section', { className: 'group' }, el('h3', { textContent: 'Also new' }), el('p', {}, 'All 24 ', el('a', { href: '#secrets', textContent: 'secret hybrids' }), ' are redrawn from your notes, and ', el('a', { href: '#splicer', textContent: 'Unholy Union' }), ' shows every mutation. Press “Lick wounds” under any animal to see the new animation.')));
};
const pixels = () => {
  theater.hidden = true; document.body.dataset.place = 'woods';
  main.replaceChildren(el('h2', { textContent: 'Pixel size' }), el('p', { textContent: 'The new size is halfway between today’s and the fine one you turned down. Same drawings, smaller pixels, and the backdrop stays as it is.' }),
    box('pixels', 'Pixel size', 'Which one?', 'Today’s, in between, or something else'),
    ...SIZES.map(([id, name]) => versus(id, name, ['Today', 'In between'], id.startsWith('fight'))));
};
const balance = () => {
  theater.hidden = true; document.body.dataset.place = 'mountains';
  main.replaceChildren(el('h2', { textContent: 'Balance' }), ...RESULTS.map(({ name, text, rows }) => el('section', { className: 'group' }, el('h3', { textContent: name }), el('p', { textContent: text }), el('div', { className: 'bars' }, rows.map(([label, value, note = `${value}%`, plain]) => el('div', { className: `bar${plain ? ' plain' : ''}` }, el('span', { textContent: label }), el('div', {}, el('i', { style: `width:${Math.max(1, value)}%` })), el('em', { textContent: note })))))),
    el('section', { className: 'group' }, box('balance--general', 'Balance in general', 'Too strong, too weak, too easy, too hard?'), box('general', 'Anything else', 'Anything else')));
};

const route = () => {
  queue.length = 0; theater.className = '';
  const hash = location.hash.slice(1), [view, ...rest] = hash.split('-'), id = rest.join('-');
  const tab = { animal: 'animals', secret: 'secrets' }[view] ?? (['new', 'pixels', 'animals', 'secrets', 'splicer', 'mutations', 'balance'].includes(view) ? view : hash ? 'animals' : 'new');
  for (const a of document.querySelectorAll('nav a')) if (a.getAttribute('href') === `#${tab}`) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  if (tab === 'secrets') secrets(APPROVED.includes(id) ? id : APPROVED[0]); else if (tab === 'splicer') splicer(); else if (tab === 'mutations') mutations(); else if (tab === 'new') fresh(); else if (tab === 'pixels') pixels(); else if (tab === 'balance') balance(); else animals(EVERYONE.includes(id) ? id : EVERYONE[0]);
};
addEventListener('hashchange', route); route();
