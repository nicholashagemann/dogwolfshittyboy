// The plain purple buttons, today and proposed. Pictures from the game's own pages at four pixels a step: see prototype5/look/r6.
import { ask } from './notes.js';
const PICTURES = import.meta.glob('./buttons/*.png', { eager: true, query: '?url', import: 'default' });
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.flat()); return e; };
// id, name, what it is, wide: today above proposed, not beside it; decided: no answer needed any more
const BUTTONS = [
  ['settings', 'Settings', 'Frog and bird for sound and music, as at the top of the screen. A name tag for the player (Rex is an example name). A claw scratches the new name into bark. A meteor deletes, an egg starts again. Cave painters for the credits.'],
  ['sure', 'Rename, restart, delete and again', 'The same pictures on the large buttons. Again, after you win, has the egg too.'],
  ['off', 'Sound and music off', 'The frog and the bird sleep in their own colours, not in purple.'],
  ['gear', 'Settings gear', 'Decided: the old gear stays.', 0, 1],
  ['aim', 'Head, Body, Legs and Tail', 'The colours the mutations of each part have, with teeth, ribs, paws or tail rings behind. Gold is the one you aim at. Grey is broken. The bars stay.', 1],
  ['row', 'Focus and the fight log', 'Night grass behind the eyes. The log is a leather book with a red ribbon.', 1],
  ['scales', 'Compare stats', 'The same scales, on teal.'],
  ['skip', 'Skip', 'For skipping a meal. A hare runs off.'],
  ['arrows', 'Arrows beside the animals', 'Wood, like the signpost on Back.', 1],
  ['pages', 'Arrows and Done in How to play', 'The same wood.', 1],
  ['older', 'Older, in the fight log', 'The same wood.'],
  ['close', 'Close', 'Crossed bones. For How to play, the fight log and the credits.'],
  ['names', 'Player names', 'Collars with a tag. The gold one is playing. These are example names.', 1],
  ['senses', 'Senses', 'A sniffing nose.'],
  ['more', 'More achievements', 'The rest of the cup shelf.'],
  ['inherit', 'A mutation from your old body', 'Your old bones, in the colour of the part it goes on.'],
  ['shut', 'A button you cannot press now', 'Stone grey, not purple.'],
  ['labels', 'Labels', 'These are not buttons, so they no longer look like buttons. Cream, like the health plates.', 1],
  ['brags', 'Achievements', 'A cup at each end: white once you have it, dark until then.', 1],
];
export const buttons = main => {
  main.className = 'wide';
  const shot = (when, id, name) => el('figure', {}, el('img', { src: PICTURES[`./buttons/${when === 'Today' ? 'now' : 'new'}-${id}.png`], alt: `${name}, ${when.toLowerCase()}` }), el('figcaption', { textContent: when }));
  main.append(...BUTTONS.map(([id, name, text, wide, decided]) => el('section', { className: `button${wide ? ' over' : ''}` }, el('h2', { textContent: name }), el('p', { textContent: text }), el('div', { className: 'both' }, shot('Today', id, name), shot('Proposed', id, name)), ...(decided ? [] : [ask(`btn-${id}`, 'buttons', name)]))));
};
