// The first page lists what still waits for an answer, and nothing else. The last page lists every answer given.
// Both are made from the one list in things.js, so a thing is never in two places.
import { noteOf, onNotes, verdictOf } from './notes.js';
import { answers, earlier, GROUPS, isJudged, THINGS, waits } from './things.js';
const PICTURES = import.meta.glob('./start/*.png', { eager: true, query: '?url', import: 'default' });
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.flat()); return e; };
const said = ({ pick, note }) => [pick && `${pick}.`, note.trim()].filter(Boolean).join(' ');

let listening = false, now = null;
const live = fill => { fill(); now = fill; if (!listening) { listening = true; onNotes(() => now?.()); } };

const card = thing => {
  const done = thing.ids.filter(isJudged).length, last = thing.ids.map(earlier).map(id => id && noteOf(id)).find(note => note && (note.pick || note.note.trim()));
  return el('a', { href: thing.href, className: 'todo' },
    thing.picture ? el('img', { src: PICTURES[`./start/${thing.picture}.png`], alt: '' }) : [],
    el('div', {}, el('h4', { textContent: thing.name }), el('p', { textContent: thing.text }),
      last ? el('p', { className: 'last', textContent: `Your note on the drawing before: ${said(last)}` }) : [],
      thing.ids.length > 1 ? el('p', { className: 'mark', textContent: `${done} of ${thing.ids.length} answered` }) : []));
};

export const start = main => {
  main.className = 'start';
  live(() => {
    const list = THINGS.filter(waits), count = list.length;
    main.replaceChildren(
      el('section', { className: 'intro' }, el('h2', { textContent: 'To judge' }),
        el('p', { className: 'count', textContent: count ? `${count} ${count === 1 ? 'thing waits' : 'things wait'} for your answer. Newest first. Each one leaves this list once you have answered.` : 'Nothing waits for your answer.' }),
        el('p', { textContent: 'Open one, look at it moving, and answer under it. “Next to judge” at the top then takes you to the following one.' })),
      ...GROUPS.map(group => [group, list.filter(thing => thing.group === group)]).filter(([, things]) => things.length).map(([group, things]) =>
        el('section', { className: 'todos' }, el('h3', { textContent: `${group} (${things.length})` }), el('div', { className: things.some(thing => thing.picture) ? 'grid' : 'grid plain' }, things.map(card)))));
  });
};

const when = at => { const day = new Date(at); return Number.isNaN(day.getTime()) ? '' : day.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
const nameOf = ({ id, about }) => about || THINGS.find(thing => thing.ids.includes(id))?.name || id;
export const judged = main => {
  main.className = 'start';
  live(() => {
    const all = answers(), spoken = THINGS.filter(thing => thing.said);
    main.replaceChildren(
      el('section', { className: 'intro' }, el('h2', { textContent: 'Judged' }), el('p', { textContent: `${all.length} answers, newest first in each group. Press a name to see the drawing.` })),
      ...(spoken.length ? [el('section', { className: 'answers' }, el('h3', { textContent: 'Said in words' }), el('ul', {}, spoken.map(thing => el('li', {}, el('a', { href: thing.href, textContent: thing.name }), ` ${thing.said}`))))] : []),
      ...GROUPS.map(group => [group, all.filter(each => each.group === group)]).filter(([, each]) => each.length).map(([group, each]) => {
        const box = el('details', { className: 'answers' }, el('summary', { textContent: `${group} (${each.length})` }), el('ul', {}, each.map(answer => {
          const row = el('li', {}, el('a', { href: answer.href, textContent: nameOf(answer) }), el('span', { className: 'mark', textContent: ` ${answer.pick || 'Note'}` }), answer.note.trim() ? ` ${answer.note.trim()}` : '', el('small', { textContent: ` ${when(answer.at)}${answer.old ? ', on an earlier drawing' : ''}` }));
          row.querySelector('.mark').dataset.state = answer.pick === 'Not yet' ? 'bad' : answer.pick ? 'done' : 'open'; return row;
        })));
        return box;
      }));
  });
};
export { verdictOf };
