import { RULES } from '../rules/balance.ts';
import type { CardText, Page, Showing } from './page.ts';

// How to play, on one sheet. A new player sees it once by itself; after that it waits on the start screen and in the settings.
export type Lesson = 'turn' | 'charge' | 'guard' | 'watch' | 'miss' | 'aim' | 'focus' | 'win' | 'death';
type Note = { readonly lesson: Lesson; readonly title: string; readonly words: string };
// The words are the game designer's. Any number in them comes from the rules.
export const lessonsFrom = ({ focus, focusCharge }: { readonly focus: number; readonly focusCharge: number }): readonly Note[] => [
  { lesson: 'turn', title: 'Every turn', words: 'You both pick a move. Guard goes first, then the faster animal.' },
  { lesson: 'charge', title: 'Charge', words: "Moves you don't use grow stronger. Effects start at the flag." },
  { lesson: 'guard', title: 'Guard', words: 'Stops attacks charged no higher than it is. Halves the rest.' },
  { lesson: 'watch', title: 'Watch', words: 'How the enemy stands shows its next move. Bosses can bluff.' },
  { lesson: 'miss', title: 'Attacks can miss', words: "Senses hit, dodge avoids. A full charge can't be dodged." },
  { lesson: 'aim', title: 'Aim', words: 'Click a part to weaken what it does. The body loses most health.' },
  { lesson: 'focus', title: 'Focus', words: `+${focusCharge} charge for a move. ${focus} an area, and a block gives one back.` },
  { lesson: 'win', title: 'After a win', words: 'Pick one. DNA heals, mends, and grows mutations.' },
  { lesson: 'death', title: 'When you die', words: 'Next life, play an animal you beat. Your old body holds DNA.' },
];
export const LESSONS = lessonsFrom(RULES);
export const FINALE = ['Beat all', 'then again, mutated'] as const;

export const howtoCard: CardText = { icon: 'paw', title: 'how to play', press: { kind: 'desk', to: 'howto' } };
// Everything on it is read aloud too, and a click anywhere closes it.
export const howtoPage = ({ home = 'farm' }: Showing): Page => ({
  place: 'how to play', step: 0, scene: home, zoom: 1, beasts: [],
  alt: ['How to play.', ...LESSONS.map(({ title, words }) => `${title}: ${words}`), `${FINALE.join(', ')}.`].join(' '),
  widgets: [{ kind: 'sheet' }, { kind: 'spot', box: [0, 0, 480, 270], label: 'close', hint: '', press: { kind: 'desk', to: 'shut' }, on: false }],
});
