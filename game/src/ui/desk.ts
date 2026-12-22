import { say } from './facts.ts';
import { choices } from './menu.ts';
import type { Desk, Page, Showing } from './page.ts';

// The settings, from the gear in the corner: sound, who is playing, and starting over, which asks twice.
export const deskPage = (desk: Exclude<Desk, 'shut'>, { muted = false, player = '', caption }: Showing): Page => ({
  place: 'settings', step: 0, scene: 'farm', zoom: 1, beasts: [], alt: desk === 'sure' ? 'start over? this life ends' : 'settings',
  widgets: [
    ...choices(desk === 'sure'
      ? [
        { icon: 'again', title: 'restart', effect: say('this life ends'), press: { kind: 'restart' } },
        { icon: 'back', title: 'back', effect: say('keep playing'), press: { kind: 'desk', to: 'open' } },
      ]
      : [
        { icon: 'sound', title: 'sound', effect: say(muted ? 'off' : 'on'), press: { kind: 'sound' } },
        { icon: 'skull', title: 'player', effect: say(player), hint: 'switch player', press: { kind: 'who' } },
        { icon: 'again', title: 'restart', effect: say('new life'), press: { kind: 'desk', to: 'sure' } },
        { icon: 'back', title: 'back', press: { kind: 'desk', to: 'shut' } },
      ]),
    { kind: 'words', x: 240, y: 201, words: desk === 'sure' ? 'you keep every animal you beat and every achievement' : caption },
  ],
});
