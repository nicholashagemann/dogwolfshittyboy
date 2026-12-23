import { creditsIn } from './licences.ts';

// Who made what: public/licences.txt, over the settings. Plain text, so it can be read aloud, copied and scrolled.
const dialog = document.createElement('dialog');
dialog.id = 'credits';
dialog.setAttribute('aria-label', 'credits');
dialog.addEventListener('keydown', (event) => { event.stopPropagation(); }); // the game behind it hears nothing
dialog.addEventListener('click', ({ target }) => { if (target === dialog) dialog.close(); }); // beside the sheet
document.body.append(dialog);

const element = (tag: 'h2' | 'p' | 'button' | 'summary' | 'details' | 'div', words = ''): HTMLElement => Object.assign(document.createElement(tag), { textContent: words });
const link = (href: string): HTMLAnchorElement => Object.assign(document.createElement('a'), { href, textContent: href, target: '_blank', rel: 'noreferrer' });
const linked = (words: string): HTMLElement => {
  const p = element('p');
  for (const [i, part] of words.split(/(https?:\/\/[^\s)]+)/).entries()) p.append(i % 2 === 0 ? part : link(part));
  return p;
};
const folded = (words: string): HTMLElement => {
  const details = element('details');
  details.append(element('summary', 'the whole licence'), linked(words));
  return details;
};

export const showCredits = async (): Promise<void> => {
  const text = await fetch('licences.txt').then((answer) => (answer.ok ? answer.text() : '')).catch(() => '');
  const close = element('button', 'close');
  close.addEventListener('click', () => { dialog.close(); });
  const sheet = element('div');
  sheet.append(close, ...creditsIn(text).flatMap(({ title, words, licence }) => [element('h2', title), linked(words)].concat(licence === '' ? [] : folded(licence))));
  if (text === '') sheet.append(element('p', 'The credits did not load. They are in licences.txt.'));
  dialog.replaceChildren(sheet);
  if (!dialog.open) dialog.showModal();
};
