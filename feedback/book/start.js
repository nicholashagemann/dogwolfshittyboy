// The first page: what waits for an answer, most important first, each with a picture and how much of it is judged.
import { onNotes, verdictOf } from './notes.js';
const PICTURES = import.meta.glob('./start/*.png', { eager: true, query: '?url', import: 'default' });
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.flat()); return e; };
const many = (before, ids) => ids.split(' ').map(id => before + id);
const CROSSES = { loudmouth: 'Loudmouth', zen: 'Zen', ego: 'Big ego', stampede: 'Stampede', minotaur: 'Minotaur', awakening: 'Rude awakening', blur: 'Blur, rabbit behind', blurB: 'Blur, hare legs', blurC: 'Blur, cheetah legs', juggernaut: 'Juggernaut', highhorse: 'High horse', ninetails: 'Nine tails', unbreakable: 'Unbreakable', undying: 'Undying', reaper: 'Reaper', stink: 'Stink bomb', eyes: 'Dead eye', devil: 'Devil horns', headbanger: 'Headbanger', hogzilla: 'Hogzilla', evergreen: 'Evergreen', bone: 'Bone eater', fortress: 'Fortress', phantom: 'Phantom stripes', ghost: 'Ghost saber', dogwolf: 'Dogwolf' };
// The big one has a line for each of its pages.
const FIRST = { href: '#patterns-crosses', picture: 'crosses', name: 'Special crosses', text: 'All 24, today beside new, Blur in three versions. Second round: markings, eyes, claws and wounds.',
  pages: Object.entries(CROSSES).map(([id, name]) => ({ href: `#patterns-crosses-${id}`, name, ids: [`redrawn-${id}`] })) };
const THEN = [
  { href: '#patterns-seven', picture: 'seven', name: 'Seven crosses again', text: 'Fortress, Phantom stripes, Minotaur, Evergreen, Blur, Ghost saber and Hogzilla, after your notes.', ids: many('redrawn-', 'fortress phantom minotaur evergreen blur ghost hogzilla') },
  { href: '#patterns-idle', picture: 'idle', name: 'The mammoth standing still', text: 'Its head now stays above its shoulders. Others with a hump beside it.', ids: ['pattern-idle'] },
  { href: '#patterns-ears', picture: 'ears', name: 'Elephant and mammoth ears', text: 'Folds, a rolled edge and a shadow. They spread in a call and fold back in pain.', ids: ['pattern-ears'] },
  { href: '#patterns-saw', picture: 'saw', name: 'Saw teeth', text: 'Now inside the mouth, behind the lips. On every animal and special cross.', ids: ['pattern-saw'] },
  { href: '#buttons', picture: 'cracks', name: 'Broken attack buttons', text: 'Thin cracks, reaching further left, and the halved power in red. First on the Buttons page.', ids: ['btn-crack-2'] },
  { href: '#buttons', picture: 'skip', name: 'Skip button', text: 'The same leap, a better rabbit. On the Buttons page.', ids: ['btn-skip-2'] },
  { href: '#patterns-faces', picture: 'patterns', name: 'Redrawn animals', text: 'What came back in many of your notes, redrawn on every animal. Eight pages.', ids: many('pattern-', 'faces markings hooves necks guard hurt legs stuck') },
  { href: '#making', picture: 'making', name: 'Making a cross', text: 'Safe or risky, the making itself, jackpot and snake eyes. Press everything.', ids: ['making', 'making-choice', 'making-luck', 'making-grade'] },
  { href: '#arena', picture: 'arena', name: 'Boss arena', text: 'One sample, for the tundra. If it is right, the other areas follow.', ids: ['arena-tundra'] },
  { href: '#moves-antlers', picture: 'antlers', name: 'Great antlers', text: 'Without full charge the enemy now falls too: once over, onto its back.', ids: ['move-antlers-2'] },
  { href: '#buttons', picture: 'buttons', name: 'Buttons', text: 'Eight sets, redrawn after your last notes.', ids: many('btn-', 'lab-low lab-wood aim-2 names-2 inherit-2 award close-2 skip-2') },
];
const LATER = [['#moves-burp', 'The burp'], ['#moves-starts', 'How attacks start'], ['#finer', 'Finer pixels'], ['#engine', 'One engine']];
export const WAITING = { first: FIRST, then: THEN };

export const start = main => {
  main.className = 'start'; const marks = [];
  const mark = (ids, short) => { const e = el('span', { className: 'mark' }); marks.push(() => { const done = ids.filter(verdictOf), n = done.length, bad = done.some(id => verdictOf(id) === 'Not yet'); e.dataset.state = !n ? 'open' : n < ids.length ? 'some' : bad ? 'bad' : 'done'; e.textContent = ids.length === 1 ? (n ? verdictOf(ids[0]) : short ? '' : 'Not judged') : n || !short ? `${n} of ${ids.length} judged` : `${ids.length} to judge`; }); return e; };
  const picture = ({ picture: file }) => el('img', { src: PICTURES[`./start/${file}.png`], alt: '' });
  main.append(
    el('section', { className: 'intro' }, el('h2', { textContent: 'Waiting for your verdict' }), el('p', { textContent: 'Nothing here goes into the game until you say Good. Your answers and notes save themselves.' })),
    el('section', { className: 'big' }, el('a', { href: FIRST.href, className: 'shot', ariaLabel: FIRST.name }, picture(FIRST)), el('div', {}, el('h3', { textContent: FIRST.name }), el('p', { textContent: FIRST.text }), el('div', { className: 'lines' }, FIRST.pages.map(({ href, name, ids }) => el('a', { href }, el('b', { textContent: name }), mark(ids, true)))))),
    el('section', { className: 'rest' }, THEN.map(each => el('a', { href: each.href }, picture(each), el('div', {}, el('h3', { textContent: each.name }), el('p', { textContent: each.text }), mark(each.ids))))),
    el('section', { className: 'later' }, el('h3', { textContent: 'No hurry' }), el('p', {}, LATER.flatMap(([href, textContent]) => [el('a', { href, textContent }), ' ']))));
  const fill = () => marks.forEach(f => f()); fill(); if (!listening) { listening = true; onNotes(() => now?.()); } now = fill;
};
let listening = false, now = null;
