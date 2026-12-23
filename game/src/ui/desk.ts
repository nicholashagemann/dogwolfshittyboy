import { howtoCard, howtoPage } from './howto.ts';
import { cards, FIELD_BOX } from './page.ts';
import type { CardText, Desk, Page, Showing } from './page.ts';
import type { Widget } from './widgets.ts';

// The settings, from the gear in the corner: sound, music, who is playing, and starting over. Whatever cannot be undone asks first.
type Asked = Exclude<Desk, 'shut' | 'record'>;
type Question = { readonly alt: string; readonly words: string; readonly list: readonly CardText[] };
const back = (to: Desk, hint = ''): CardText => ({ icon: 'back', title: 'back', press: { kind: 'desk', to }, hint });

const settings = ({ quiet = { sound: false, music: false }, player = '' }: Showing): Question => ({ alt: 'settings', words: '', list: [
  { icon: 'sound', cover: quiet.sound ? 'sound off' : 'sound', title: 'sound', note: quiet.sound ? 'off' : 'on', press: { kind: 'sound' } },
  { icon: 'music', cover: quiet.music ? 'music off' : 'music', title: 'music', note: quiet.music ? 'off' : 'on', press: { kind: 'music' } },
  { icon: 'paw', cover: 'player', title: player, press: { kind: 'who' }, hint: 'switch player' },
  { icon: 'pencil', cover: 'rename', title: 'rename', press: { kind: 'desk', to: 'rename' }, hint: 'a new name, the same game' },
  { icon: 'bin', cover: 'delete', title: 'delete', press: { kind: 'desk', to: 'forget' }, hint: 'delete this player' },
  { icon: 'again', cover: 'restart', title: 'restart', press: { kind: 'desk', to: 'sure' }, hint: 'start a new life' },
  { ...howtoCard, cover: 'howto' },
  { icon: 'trophy', cover: 'credits', title: 'credits', press: { kind: 'credits' }, hint: 'who made what' },
  back('shut'),
] });
const renaming = ({ player = '', typed = '', names = [] }: Showing): Question => {
  const taken = names.includes(typed);
  return { alt: 'type a new name', words: taken && typed !== player ? `${typed} already plays here` : '', list: [
    { icon: 'pencil', cover: 'rename', title: 'rename', press: typed === '' || taken ? null : { kind: 'rename' } }, back('open'),
  ] };
};
const ask = (desk: Exclude<Asked, 'howto'>, showing: Showing): Question => {
  const { player = '' } = showing;
  switch (desk) {
    case 'open': return settings(showing);
    case 'rename': return renaming(showing);
    case 'sure': return { alt: 'start over? this life ends', words: 'this life ends, but you keep every animal you beat and every achievement', list: [
      { icon: 'again', cover: 'restart', title: 'restart', press: { kind: 'restart' }, hint: 'this life ends' }, back('open', 'keep playing'),
    ] };
    case 'forget': return { alt: `delete ${player}?`, words: `delete ${player}? Every animal, achievement and record goes too`, list: [
      { icon: 'bin', cover: 'delete', title: 'delete', press: { kind: 'forget' }, hint: 'there is no way back' }, back('open', 'keep playing'),
    ] };
  }
};

export const deskPage = (desk: Asked, showing: Showing, sheet: number): Page => {
  if (desk === 'howto') return howtoPage(showing, sheet);
  const { alt, words, list } = ask(desk, showing);
  const { caption, typed = '', tick, home = 'farm' } = showing;
  const field: Widget = { kind: 'field', box: FIELD_BOX, words: typed, blink: tick % 12 < 7 };
  return {
    place: 'settings', step: 0, scene: home, zoom: 1, beasts: [], alt,
    widgets: [...cards(list), ...(desk === 'rename' ? [field] : []), { kind: 'words', x: 292, y: 230, words: caption === '' ? words : caption }],
  };
};
