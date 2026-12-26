// Every thing that is asked about, once: its name, where it is shown, and the answers that belong to it.
// "To judge" lists the ones still waiting, "Judged" the answers given. A new card goes into THINGS and nowhere else.
import { everyNote, noteOf, onNotes } from './notes.js';

// Crosses drawn again after the answer to their first redraw: the new drawing gets a new answer, the old one stays readable.
export const SECOND = ['ego', 'minotaur', 'zen', 'fortress', 'blur', 'awakening', 'juggernaut', 'ninetails', 'dogwolf'];
export const crossKey = id => (SECOND.includes(id) ? `redrawn2-${id}` : `redrawn-${id}`);
// The answer given to the drawing before this one, if this one has a key of its own.
export const earlier = key => (key.startsWith('redrawn2-') ? key.replace('redrawn2-', 'redrawn-') : null);

// What changed in each of the nine, in a line.
const AGAIN = { ego: 'The old flaming mane and lion’s coat are back. The cat’s face is larger, in the middle, with both ears and whiskers.', zen: 'Camel legs and tail, capybara feet, head further forward.', minotaur: 'The bull’s own face again, on the new body and horns.', fortress: 'One tusk above the trunk, one below.', blur: 'Claws on the back feet.', awakening: 'Head a bit higher.', juggernaut: 'Rear tusk lower.', ninetails: 'The white chest thins out softly before the legs begin.', dogwolf: 'A soft edge round the ear.' };
const CROSSES = { ego: 'Big ego', minotaur: 'Minotaur', zen: 'Zen', fortress: 'Fortress', blur: 'Blur', awakening: 'Rude awakening', juggernaut: 'Juggernaut', ninetails: 'Nine tails', dogwolf: 'Dogwolf', loudmouth: 'Loudmouth', stampede: 'Stampede', highhorse: 'High horse', unbreakable: 'Unbreakable', undying: 'Undying', reaper: 'Reaper', stink: 'Stink bomb', eyes: 'Dead eye', devil: 'Devil horns', headbanger: 'Headbanger', hogzilla: 'Hogzilla', evergreen: 'Evergreen', bone: 'Bone eater', phantom: 'Phantom stripes', ghost: 'Ghost saber' };
const many = (before, ids) => ids.split(' ').map(id => before + id);

export const GROUPS = ['Special crosses', 'Animals', 'Buttons and screens', 'Moves', 'Arenas'];
// Newest first within each group. `said`: answered in words outside the book, so it does not wait.
export const THINGS = [
  ...Object.entries(CROSSES).map(([id, name]) => ({ group: 'Special crosses', name, href: AGAIN[id] ? `#patterns-crosses-${id}` : `#special-${id}`, ids: [crossKey(id)], picture: AGAIN[id] ? `cross-${id}` : undefined, text: AGAIN[id] ?? 'Today beside new, every move.' })),
  { group: 'Animals', name: 'Elephant', href: '#animal-elephant', picture: 'elephant', ids: ['newest-elephant'], text: 'Tusks curved like the mammoth’s, smaller.' },
  { group: 'Animals', name: 'Giant sloth', href: '#animal-megatherium', picture: 'sloth', ids: ['newest-megatherium'], text: 'Claws grow out of the toes, the toes out of the foot. No outline between them.' },
  { group: 'Animals', name: 'Elephant and mammoth ears', href: '#patterns-ears', picture: 'ears', ids: ['pattern-ears'], text: 'Folds, a rolled edge and a shadow. They spread in a call and fold back in pain.' },
  { group: 'Animals', name: 'Standing still', href: '#patterns-idle', picture: 'idle', ids: ['pattern-idle'], text: 'The mammoth’s head stays above its shoulders.' },
  { group: 'Animals', name: 'Saw teeth', href: '#patterns-saw', picture: 'saw', ids: ['pattern-saw'], text: 'Inside the mouth, behind the lips. On every animal and special cross.' },
  { group: 'Animals', name: 'Redrawn animals, seven pages', href: '#patterns-markings', picture: 'patterns', ids: many('pattern-', 'markings hooves necks guard hurt legs stuck'), text: 'Markings, hooves, necks, guard, getting hurt, a broken leg, teeth and ears.', said: 'You said on 26 December that all the redraws look good.' },
  { group: 'Animals', name: 'Faces', href: '#patterns-faces', ids: ['pattern-faces'], text: 'The redrawn faces, in a call.' },
  { group: 'Buttons and screens', name: 'The lab', href: '#making', picture: 'lab', ids: ['making-left', 'making-choice', 'making-luck', 'making-grade', 'making'], text: 'Your notes drawn in: Safe or Risky, Begin or Discard, three lights that count down, and the last choice. Five answers; press everything.' },
  { group: 'Buttons and screens', name: 'Aim buttons, player names, achievements', href: '#buttons', picture: 'buttons', ids: many('btn-', 'aim-3 names-3 award-2 toast'), text: 'Aim in B with the olive tail, a paw print for a new player, the achievement card with one funny line, and what plays when you earn one.' },
  { group: 'Buttons and screens', name: 'Buttons you have judged', href: '#buttons', ids: many('btn-', 'crack-2 skip-2 inherit-2 close-2 lab-low lab-wood'), text: 'Broken part, Skip, a mutation from your old body, Close, the lab’s buttons.' },
  { group: 'Moves', name: 'Great antlers', href: '#moves-antlers', picture: 'antlers', ids: ['move-antlers-2'], text: 'Without full charge the enemy now falls too: once over, onto its back.' },
  { group: 'Moves', name: 'How attacks start', href: '#moves-starts', ids: many('move-', 'grizzly-leg-special bighorn-leg-special smilodon-leg-special polarbear-leg-special rhino-body-special boar-bite-special boar-body-special bull-body-special capybara-leg-call lion-call-special mammoth-bite-special elephant-bite-special hyena-bite-special bison-body-special megatherium-leg-special megatherium-body-guard gigantopithecus-body-guard wombat-bite-call armadillo-body-special snowleopard-body-special dog-bite-call tiger-body-guard'), text: 'The start of each attack, today beside new: two attacks of one animal at a time, so they are easy to tell apart. No hurry.' },
  { group: 'Moves', name: 'In a fight', href: '#moves-blows', ids: many('note-', 'dog cat porcupine opossum bull boar moose tiger lynx grizzly horse legs'), text: 'Getting hurt, guarding and a few attacks, today beside new, in the game’s own fight. No hurry.' },
  { group: 'Moves', name: 'The burp after a feast', href: '#moves-burp', ids: ['move-burp'], text: 'The sound and the little cloud.' },
  { group: 'Arenas', name: 'Giant sloth’s arena, delta', href: '#arena', picture: 'arena-delta', ids: ['arena-delta'], text: 'A burrow in the river bank; round two is the mutated one. If this is the right direction, the other bosses follow, each in its own area.' },
  { group: 'Arenas', name: 'Boss arena, tundra', href: '#arena', picture: 'arena', ids: ['arena-tundra'], text: 'The mammoth’s arena.' },
];

// What was said about the drawing before this one, under its answer box. It fills itself when the notes arrive.
const lines = new Set();
onNotes(() => { for (const fill of [...lines]) fill(); });
export const beforeLine = key => {
  const old = earlier(key), line = Object.assign(document.createElement('p'), { className: 'before' });
  const fill = () => { const note = old && noteOf(old); line.hidden = !note || !(note.pick || note.note.trim()); if (!line.hidden) line.textContent = `Your note on the drawing before this one: ${[note.pick && `${note.pick}.`, note.note].filter(Boolean).join(' ')}`; if (!old) lines.delete(fill); };
  lines.add(fill); fill(); return line;
};
export const isJudged = id => { const note = noteOf(id); return Boolean(note && (note.pick || note.note.trim())); };
export const waits = thing => !thing.said && thing.ids.some(id => !isJudged(id));
export const waiting = () => THINGS.filter(waits);
// The next thing that waits after the page that is open, for the link in the header.
export const nextAfter = hash => { const list = waiting(), at = list.findIndex(thing => thing.href === hash); return list[(at + 1) % list.length] ?? null; };

// Where an answer's drawing is shown, and which kind of thing it is, from its key alone.
const KINDS = [
  [/^(redrawn2?|special)-(.+)$/, 'Special crosses', m => (SECOND.includes(m[2]) && m[1] !== 'special' ? `#patterns-crosses-${m[2]}` : `#special-${m[2]}`)],
  [/^(newest|animal)-(.+)$/, 'Animals', m => `#animal-${m[2]}`],
  [/^pattern-(.+)$/, 'Animals', m => `#patterns-${m[1]}`],
  [/^(mutation|cross|again)-/, 'Animals', m => (m[1] === 'mutation' ? '#mutations' : m[1] === 'cross' ? '#splicer' : '#patterns')],
  [/^(btn-|making)/, 'Buttons and screens', m => (m[1] === 'making' ? '#making' : '#buttons')],
  [/^move-(antlers|burp)?/, 'Moves', m => `#moves-${m[1] ?? 'starts'}`],
  [/^note-/, 'Moves', () => '#moves-blows'],
  [/^arena-/, 'Arenas', () => '#arena'],
];
const placeOf = id => { for (const [test, group, href] of KINDS) { const m = test.exec(id); if (m) return { group, href: href(m) }; } return { group: 'Animals', href: '#animals' }; };
// An answer is about an earlier drawing when a newer key for the same thing exists.
const NEWER = [[/^special-(.+)$/, m => crossKey(m[1])], [/^redrawn-(.+)$/, m => (SECOND.includes(m[1]) ? `redrawn2-${m[1]}` : null)], [/^animal-(.+)$/, m => `newest-${m[1]}`], [/^btn-(aim|names)(-2)?$/, m => `btn-${m[1]}-3`], [/^btn-(inherit|close|skip)$/, m => `btn-${m[1]}-2`], [/^btn-(award|brags)$/, () => 'btn-award-2'], [/^btn-crack-thin$/, () => 'btn-crack-2'], [/^move-antlers$/, () => 'move-antlers-2']];
const isOld = id => NEWER.some(([test, to]) => { const m = test.exec(id); return m && to(m) !== null; });
// Every answer given, newest first, with where it belongs.
export const answers = () => everyNote().filter(([id]) => isJudged(id)).map(([id, note]) => ({ id, ...note, ...placeOf(id), old: isOld(id) })).sort((a, b) => String(b.at).localeCompare(String(a.at)));
