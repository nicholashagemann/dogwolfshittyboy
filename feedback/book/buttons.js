// The buttons: first the ones drawn again after the last notes, then the ones that are settled. Pictures from the game's own pages at four pixels a step: see prototype5/look/r6.
import { ask } from './notes.js';
const PICTURES = import.meta.glob('./buttons/*.png', { eager: true, query: '?url', import: 'default' });
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.flat()); return e; };
// id, name, what changed, [caption, picture], answers, wide: one above the other
const AGAIN = [
  ['crack-thin', 'Broken part, A: thin cracks', 'You can still press it, but it hits at half strength. One knock, with fine lines running from it.', [['Basic attack today', 'now-crack-bite'], ['Head broken', 'new-crack-thin-bite'], ['Special attack today', 'now-crack-special'], ['Head broken', 'new-crack-thin-special']], undefined, ''],
  ['crack-chips', 'Broken part, B: chipped edge', 'The same, with pieces missing from the edge.', [['Basic attack today', 'now-crack-bite'], ['Head broken', 'new-crack-chips-bite'], ['Special attack today', 'now-crack-special'], ['Head broken', 'new-crack-chips-special']], undefined, ''],
  ['crack-split', 'Broken part, C: split', 'The same, with one break right through.', [['Basic attack today', 'now-crack-bite'], ['Head broken', 'new-crack-split-bite'], ['Special attack today', 'now-crack-special'], ['Head broken', 'new-crack-split-special']], undefined, ''],
  ['skip-2', 'Skip', 'The same button and the same leap, with the rabbit drawn again. The game still has the plain one.', [['Before', 'old-skip'], ['New', 'new-skip'], ['In the game today', 'now-skip']], undefined, ''],
  ['lab-low', 'The lab’s five low buttons', 'Unholy Union, Begin, Brags, Record and How to play, drawn for the low buttons of the new lab.', [['With two animals', 'crop-low-union'], ['When the cross is not possible', 'crop-low-grey'], ['With one animal', 'crop-low-begin'], ['Along the bottom', 'crop-low-row'], ['In the lab', 'new-low-union']], undefined, 'sets low'],
  ['lab-wood', 'Wooden buttons for the lab on a phone', 'Back, Done and two arrows. That small lab is not built yet.', [['Proposed', 'new-wood']], undefined, 'over'],
  ['aim-2', 'Head, Body, Legs and Tail', 'New colours for head, legs and tail; the brown body stays. A broken part is a lighter grey than last time, with white letters, because you can still aim at it. Gold is the one you aim at. The three rows: tail broken, tail whole, aiming at the broken tail.', [['Today', 'now-aim'], ['A: fur and earth', 'new-aim-A'], ['B: blue and green', 'new-aim-B'], ['C: all brown', 'new-aim-C']], ['A', 'B', 'C', 'None of these'], 'sets'],
  ['names-2', 'Player names', 'The area each player is in, with their animal’s face. A gold edge is the one playing. A new player has the farm and no face yet. The last one is the button in Settings. These are example names.', [['Today', 'now-names'], ['Proposed', 'new-names']], undefined, 'over'],
  ['inherit-2', 'A mutation from your old body', 'The normal mutation buttons, showing it on your animal, along the bottom like at home.', [['Today', 'now-inherit'], ['Proposed', 'new-inherit']], undefined, 'over narrow'],
  ['award', 'Achievement pop-up', 'Click an earned achievement and this opens: the animal, what you did, and what it gives. Click anywhere to close it. Three examples.', [['Proposed', 'new-award']], undefined, 'over'],
  ['close-2', 'Close', 'Cleaner bones.', [['Before', 'old-close'], ['Proposed', 'new-close']], undefined, ''],
];
const SETTLED = [['settings', 'Settings'], ['sure', 'Rename, restart, delete and again'], ['off', 'Sound and music off'], ['row', 'Focus and the fight log', 1], ['scales', 'Compare stats'], ['arrows', 'Arrows beside the animals', 1], ['pages', 'Arrows and Done in How to play', 1], ['older', 'Older, in the fight log'], ['senses', 'Senses'], ['more', 'More achievements'], ['shut', 'A button you cannot press now'], ['labels', 'Labels', 1], ['brags', 'Achievements', 1]];
const picture = (file, name, caption) => el('figure', {}, el('img', { className: file, src: PICTURES[`./buttons/${file}.png`], alt: `${name}, ${caption.toLowerCase()}` }), el('figcaption', { textContent: caption }));
export const buttons = main => {
  main.className = 'wide';
  main.append(...AGAIN.map(([id, name, text, pictures, answers, look]) => el('section', { className: `button ${look}` }, el('h2', { textContent: name }), el('p', { textContent: text }), el('div', { className: 'both' }, pictures.map(([caption, file]) => picture(file, name, caption))), ask(`btn-${id}`, 'buttons', name, answers))));
  main.append(el('details', { className: 'button over settled' }, el('summary', { textContent: 'Approved buttons, already in the game' }), ...SETTLED.map(([id, name, wide]) => el('section', { className: `button${wide ? ' over' : ''}` }, el('h3', { textContent: name }), el('div', { className: 'both one' }, picture(`new-${id}`, name, 'Approved')))),));
};
