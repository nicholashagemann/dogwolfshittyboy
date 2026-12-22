// What all 48 abilities do, grouped, with what would change. For abilities.html.
export const STATUSES = [
  { id: 'winded', name: 'Winded', rule: 'Its next attack does half damage.', out: 'Get rid of it with a cheap attack. Waiting does not help.', from: 'elephant', on: 'cat' },
  { id: 'dizzy', name: 'Dizzy', rule: 'Goes last for two turns.', out: 'Guard: that still goes first.', from: 'giraffe', on: 'wombat' },
  { id: 'exposed', name: 'Exposed', rule: 'Half its defense for two turns.', out: 'Guard until it is over.', from: 'grizzly', on: 'pig' },
  { id: 'sore', name: 'Sore spot', rule: 'The next hit on it is critical. Gone after two turns.', out: 'Guard: a stopped hit uses it up.', from: 'sable', on: 'dog' },
  { id: 'pinned', name: 'Pinned', rule: 'Cannot dodge this turn or the next.', out: 'Guard.', from: 'spidermonkey', on: 'wolf' },
];
// keep: who owns it. change: [animal, ability, what it does today, what it would do, a status it causes, a new name].
export const REPEATS = [
  { name: 'Ignores dodge', keep: [['gigantopithecus', 'Grab', 'full charge ignores dodge']], change: [
    ['skunk', 'Spray', 'blinds, ignores dodge', 'blinds for the rest of the fight'],
    ['lion', 'Mighty roar', 'scares, ignores dodge', 'scares and lowers attack, but does no damage'],
    ['giraffe', 'Neck swing', 'ignores dodge, slows', 'makes the enemy dizzy, and hits harder than now', 'dizzy']] },
  { name: 'Also hurts the legs', keep: [['mammoth', 'Tusk sweep', 'full charge also hurts the legs']], change: [
    ['sable', 'Scimitar horns', 'also hurts the legs', 'leaves a sore spot', 'sore']] },
  { name: 'Breaks parts, or just hits hard', keep: [['wolf', 'Hamstring', 'breaks parts fast, lowers speed'], ['daeodon', 'Bone crusher', 'full charge breaks parts twice as fast'], ['megatherium', 'Giant claws', 'full charge hits even harder']], change: [
    ['grizzly', 'Maul', 'a heavy blow that breaks parts', 'tears the hide open: the enemy is exposed', 'exposed']] },
  { name: 'A huge blow that goes last', keep: [['rhino', 'Horn charge', 'the heaviest blow, but goes last']], change: [
    ['moose', 'Antler charge', 'a very heavy blow, but goes last', 'spends the charge of all its moves on one huge blow']] },
  { name: 'Ignores defense', keep: [['polarbear', 'Ice breaker', 'ignores defense']], open: [['snowleopard', 'Cliff pounce', 'You are already choosing a new one.']], change: [] },
  { name: 'A part never breaks', keep: [['buffalo', 'Surefooted giant', 'its legs never break']], change: [
    ['muskox', 'Iron skull', 'its head never breaks', 'nothing drains its charge', '', 'Thick skull'],
    ['wombat', 'Armored rump', 'tail never breaks, body attacks ignore guard', 'body attacks ignore guard']] },
  { name: 'Harder to hit', keep: [['cheetah', 'Outrun', 'the faster it is than the enemy, the harder it is to hit']], change: [
    ['zebra', 'Dazzle', 'harder to hit', 'the enemy cannot aim or land a critical hit'],
    ['hare', 'Zigzag', 'harder to hit, and every dodge charges its moves', 'every dodge fully charges its moves']] },
  { name: 'Takes the enemy’s charge', keep: [['irishelk', 'Great antlers', 'full charge drains 2 charge from every enemy move']], change: [
    ['elephant', 'Trunk throw', 'they lose their charge', 'leaves the enemy winded', 'winded']] },
  { name: 'Stronger at full charge', note: 'All six boss moves work like this now.', keep: [], change: [
    ['hippo', 'River jaws', 'hits far harder at full charge', 'heals it by part of the damage it does']] },
];
export const APART = [
  { name: 'Strikes and cannot be hit', note: 'Still alike. You kept both: the lynx hits twice as hard, but once a fight.', list: [['lynx', 'Vanish'], ['arcticfox', 'Snow dive']] },
  { name: 'Hits harder when…', note: 'Each has its own moment.', list: [['horse', 'Bolt', 'it goes first'], ['tiger', 'Ambush', 'it is the first turn'], ['cougar', 'Patient hunter', 'it has waited'], ['bison', 'Stampede', 'it is healthy'], ['wolverine', 'Sore loser', 'it is hurt'], ['boar', 'Tusk rip', 'the part is hurt'], ['hyena', 'Its new move', 'the enemy is weak']] },
  { name: 'Healing and food', list: [['pig', 'Tough gut', 'licking heals more'], ['anteater', 'Ant snack', 'heals after a fight'], ['camel', 'Hump', 'heals when below half'], ['goat', 'Eats anything', 'more DNA']] },
  { name: 'Staying alive', list: [['cat', 'Nine lives'], ['opossum', 'Play dead'], ['honeybadger', 'Fearless', 'no fear, stun or poison']] },
  { name: 'Guard', list: [['porcupine', 'Quills', 'hurts whoever hits its guard'], ['armadillo', 'Roll up', 'strikes while guarding']] },
  { name: 'One of a kind', list: [['dog', 'Good boy', 'more focus'], ['bull', 'Hook ’em', 'rage'], ['bighorn', 'Skull ram', 'stuns'], ['smilodon', 'Saber stab', 'bleeds'], ['gorilla', 'Chest beat', 'attack and defense up'], ['capybara', 'Unsuspecting', 'the enemy misses its first turn'], ['spidermonkey', 'Tail grab', 'pins']] },
];
export const NAMES = { gigantopithecus: 'Giant ape', skunk: 'Skunk', lion: 'Lion', giraffe: 'Giraffe', mammoth: 'Woolly mammoth', sable: 'Sable antelope', wolf: 'Wolf', daeodon: 'Hell pig', megatherium: 'Giant sloth', grizzly: 'Grizzly', rhino: 'Rhino', moose: 'Moose', polarbear: 'Polar bear', snowleopard: 'Snow leopard', buffalo: 'Cape buffalo', muskox: 'Musk ox', wombat: 'Wombat', cheetah: 'Cheetah', zebra: 'Zebra', hare: 'Arctic hare', irishelk: 'Irish elk', elephant: 'Elephant', hippo: 'Hippo', lynx: 'Lynx', arcticfox: 'Arctic fox', horse: 'Horse', tiger: 'Tiger', cougar: 'Cougar', bison: 'Bison', wolverine: 'Wolverine', boar: 'Boar', hyena: 'Hyena', pig: 'Pig', anteater: 'Anteater', camel: 'Camel', goat: 'Goat', cat: 'Cat', opossum: 'Opossum', honeybadger: 'Honey badger', porcupine: 'Porcupine', armadillo: 'Armadillo', dog: 'Dog', bull: 'Longhorn', bighorn: 'Bighorn ram', smilodon: 'Sabertooth', gorilla: 'Gorilla', capybara: 'Capybara', spidermonkey: 'Spider monkey' };

// The marks, drawn the way the game draws bleeding and stun: specks with a dark edge. [x, y, size, colour], from the head, the body or the ground under it.
const each = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const MARKS = {
  winded: { on: 'mouth', colours: ['#a9bdd6', '#ffffff'], motes: tick => [0, 8].flatMap(late => { const t = (tick + late) % 16; return t > 13 ? [] : [[0, 0, 5], [3, -3, 5], [4, 2, 4]].map(([x, y, n], i) => [6 + t * 1.5 + x, 2 - t * .4 + y, t < 2 ? n - 2 : t > 11 ? n - 3 : n, i === 2 || t > 9 ? 0 : 1]); }) },
  dizzy: { on: 'head', colours: ['#c64fb0', '#ffc4ee'], motes: tick => each(34, i => { const a = i * .36 - tick * .4, r = 1 + i * .42; return [Math.cos(a) * r - 4, -32 + Math.sin(a) * r * .6, 2, i > 25 ? 1 : 0]; }) },
  exposed: { on: 'body', colours: ['#c8641e', '#ffdca8'], motes: tick => each(33, i => { const row = i / 11 | 0, u = i % 11; return [-14 + row * 9 + u * .8, -11 + u * 1.9, u < 2 || u > 8 ? 1 : 3, u > 2 && u < 8 && (tick + row * 4) % 20 < 5 ? 1 : 0]; }) },
  sore: { on: 'body', colours: ['#e0305c', '#ffe0e6'], motes: tick => { const p = tick % 14, r = p < 4 ? 6 + p * 1.2 : 10.8 - (p - 4) * .5; return [...each(36, i => [Math.cos(i * Math.PI / 18) * r, Math.sin(i * Math.PI / 18) * r, 2, 0]), [0, 0, p < 4 ? 6 : 4, p < 4 ? 1 : 0]]; } },
  pinned: { on: 'floor', colours: ['#8a5f38', '#f0cf96'], motes: tick => each(68, i => { const ring = i / 34 | 0, a = (i % 34) * Math.PI / 17, tug = tick % 24 < 4 ? (tick % 2) * 2 - 1 : 0; return [Math.cos(a) * 14 + tug, -7 - ring * 6 + Math.sin(a) * 3.5, 2, (i % 34) % 6 < 3 ? 1 : 0, Math.sin(a) < -.1]; }) },
};
