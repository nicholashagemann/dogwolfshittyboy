// Turns every chosen drawing into rows of dots for the game: game/src/ui/dots.json. Open bake.html; window.BAKED is the file. A new pick only changes its line here.
import { draw } from './ink.js';
import { SIGNS } from './signs.js';
import { SCENES } from './scenes.js';
import { AIM_MARKS } from './open.js';
import { MENUS } from './menus.js';
import { markOf } from './backs.js';
import { EYES } from './open.js';
import { BAR, COVERS, flightLayers, SMALL, STANDS } from './things.js';
const full = (w, h, [face, f]) => draw(w, h, (p) => { p(0, 0, w, h, face[0]); f(p); }), cover = (k, w = 186, h = 68, from = COVERS) => full(w, h, from[k].slice(-2));
const area = (k) => draw(186, 68, SCENES[k]), top = ([, , off], on, f = on) => draw(34, 28, (p) => { p.g.translate(1, 1); f(p); });
// signs keep four marker colours: light, half, dark, and skin on skin. The button gives them their real ones.
const sign = (k) => { const [w, h, f] = SIGNS[k]; return draw(w, h, (p) => { const real = p.disc; p.disc = (x, y, r, c, q) => (c ? real(x, y, r, c, q) : p.cut((z, b) => real(x, y, r, b, q))); f(p, '#010101', '#020202', '#030303', '#040404'); }); };
const PICKED = {
  'sign bite': sign('fangs'), 'sign special': sign('star'), 'sign guard': sign('shield'), 'sign howl': sign('howlA'), 'sign growl': sign('growlA'), 'sign glare': sign('slit'), 'sign roar': sign('roarA'), 'sign shove': sign('smackJ'), 'sign beat': sign('beatD'), 'sign kick': sign('kickB'), 'sign punch': sign('punchC'), 'sign claw': sign('claw'), 'sign stomp': sign('stomp'),
  'mark bite': markOf('bite'), 'mark claw': markOf('leg'), 'mark kick': markOf('kick'), 'mark punch': markOf('punch'), 'mark stomp': markOf('stomp'), 'mark body': markOf('body'), 'mark call': markOf('call'), 'mark special': markOf('special'), 'mark guard': markOf('guard'), // 9e
  'eye open': draw(20, 14, EYES['19d'][1]), 'eye shut': draw(20, 14, (p) => p.stroke('M2 7 Q10 10.6 18 7', '#010101', 1.8)),
  ...Object.fromEntries(['head', 'body', 'legs', 'tail'].map((part) => [`aim ${part}`, draw(18, 14, (p) => AIM_MARKS[part](p, '#010101', '#020202'))])),
  'wild woods': area('12f'), 'wild mountains': area('13f'), 'wild jungle': area('14a'), 'wild savanna': area('15a'), 'wild tundra': area('16b'), 'wild delta': area('17a'),
  'mutated woods': area('12j'), 'mutated mountains': area('13h'), 'mutated jungle': area('14d'), 'mutated savanna': area('15f'), 'mutated tundra': area('16f'), 'mutated delta': area('17d'),
  begin: cover('21a'), union: cover('22b'), brags: cover('23a'), record: cover('24b'), play: cover('play', 186, 68, MENUS), howto: cover('howto', 186, 68, MENUS), lick: cover('25i'), feast: cover('26a'), stalk: cover('27a'), back: cover('32b', 186, 68, SMALL),
  heal: cover('30c', 124, 44, SMALL), mend: draw(178, 60, SMALL['31d'].at(-1)), compare: full(80, 40, [SMALL['33c'][0][0], (p) => { p.g.translate(0, 2); SMALL['33c'][1](p); }]),
  music: top([], BAR['34d'][1]), musicoff: top([], BAR['34d'][2]), sound: top([], BAR['34e'][1]), soundoff: top([], BAR['34e'][2]), gear: draw(28, 28, (p) => { p.g.translate(1, 1); BAR['35d'][1](p); }),
  // the cat's nine lives, beside its name: one still there, one lost
  life: draw(10, 10, (p) => p.map(0, 0, ['.k......k.', 'klk....kkk', 'klkkkkkkkk', 'kllkkkkkkk', 'klkkkkkkkk', 'kyykkkkyyk', 'kyykkkkyyk', 'kkkknnkkkk', '.kkkkkkkk.', '..kkkkkk..'], { k: '#1b1230', l: '#5d4d80', y: '#ffd23c', n: '#ff9a9a' })), 'life gone': draw(10, 10, (p) => p.map(0, 0, ['.k......k.', 'kok....kok', 'kookkkkook', 'kooooooook', 'kxoxooxoxk', 'koxooooxok', 'kxoxooxoxk', 'kooooooook', '.kooooook.', '..kkkkkk..'], { k: '#a89a86', o: '#d9ccb4', x: '#7d6f60' })),
  skull: draw(14, 12, (p) => p.map(0, 0, ['..##########..', '.############.', '##############', '##############', '##...####...##', '#.....##.....#', '#.....##.....#', '##...####...##', '######..######', '.############.', '..##.####.##..', '..##.####.##..'], { '#': '#010101' })), heart: draw(22, 22, STANDS['18q'][1]), ...flightLayers(),
};
// colours by letter, then runs: a letter and how often it comes, if more than once. A dot stands for nothing there.
const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!#$%&()*+,-/:;<=>?@[]^_{|}~';
const pack = (c) => { const { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height), colours = []; let dots = '', last = '', n = 0; const flush = () => { if (last) dots += last + (n > 1 ? n : ''); };
  for (let i = 0; i < data.length; i += 4) { let k = '.'; if (data[i + 3]) { if (data[i + 3] !== 255) throw new Error('half see-through'); const h = `#${[0, 1, 2].map((q) => data[i + q].toString(16).padStart(2, '0')).join('')}`; let at = colours.indexOf(h); if (at < 0) at = colours.push(h) - 1; if (at >= LETTERS.length) throw new Error('too many colours'); k = LETTERS[at]; } if (k === last) n++; else { flush(); last = k; n = 1; } } flush(); if (!colours.length) throw new Error('an empty picture'); return { w: c.width, h: c.height, colours, dots }; };
const { sizes } = await (await fetch('../font/font.json')).json(), pictures = Object.fromEntries(Object.entries(PICKED).map(([k, c]) => [k, pack(c)]));
const letters = Object.fromEntries(Object.entries(sizes).map(([role, { cap, glyphs }]) => [role, { cap, glyphs: Object.fromEntries(Object.entries(glyphs).map(([k, [top, rows]]) => [k, `${top} ${rows.join('/')}`])) }]));
window.BAKED = JSON.stringify({ letters, pictures }); for (const [k, c] of Object.entries(PICKED)) { c.title = k; c.style = 'background:#54418a;margin:4px;image-rendering:pixelated;zoom:2'; document.body.append(c); } document.body.dataset.ready = 1;
