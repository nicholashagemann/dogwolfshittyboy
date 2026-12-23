// The abilities page: what every attack and every ability does, with Nick's answers of 22 December in it. For abilities.html.
export const BASICS = [
  { name: 'Body', does: 'takes 1 charge from every enemy move' },
  { name: 'Claw', does: 'hits harder on a hurt part', who: 'claw' },
  { name: 'Kick', does: 'breaks parts faster', who: 'kick' },
  { name: 'Stomp', does: 'ignores part of the defense', who: 'stomp' },
  { name: 'Punch', does: 'hits harder the weaker the enemy is', who: 'punch' },
];
export const CALLS = [
  { name: 'Howl', does: '+2 attack for itself', who: 'howl' }, { name: 'Growl', does: '-2 attack for the enemy', who: 'growl' },
  { name: 'Glare', does: '-2 dodge and -2 speed for the enemy', who: 'glare' }, { name: 'Roar', does: '-2 defense for the enemy', who: 'roar' },
];
export const BITES = [
  { id: 'sharp', name: 'Sharp teeth', does: 'critical more often', who: 'dog cat wolf skunk boar opossum smilodon grizzly cougar lynx tiger lion hyena daeodon cheetah polarbear wolverine arcticfox snowleopard honeybadger'.split(' ') },
  { id: 'flat', name: 'Flat teeth', does: 'hits more often' }, // everyone else
];
// [animal, ability, what it does, 1 if it changed today]
export const GROUPS = [
  { name: 'Causes a status', list: [['skunk', 'Spray', 'blinds, ignores dodge'], ['lion', 'Mighty roar', 'scares, ignores dodge'], ['bighorn', 'Skull ram', 'stuns'], ['bull', 'Hook ’em', 'hits, then flies into a rage'], ['smilodon', 'Saber stab', 'full charge makes the enemy bleed'], ['grizzly', 'Maul', 'a heavy blow that makes the enemy bleed', 1]] },
  { name: 'Gets past something', list: [['gigantopithecus', 'Grab', 'full charge ignores dodge'], ['megatherium', 'Giant claws', 'full charge goes through guards', 1], ['polarbear', 'Ice breaker', 'ignores defense']] },
  { name: 'Hurts parts', list: [['wolf', 'Hamstring', 'breaks parts fast, lowers speed'], ['daeodon', 'Bone crusher', 'full charge breaks parts twice as fast'], ['mammoth', 'Tusk charge', 'hits the body; full charge also hurts the legs', 1]] },
  { name: 'One part never breaks', list: [['buffalo', 'Surefooted giant', 'its legs never break, and its stomps hit harder', 1], ['muskox', 'Iron skull', 'its head never breaks, and its bites hit harder', 1], ['wombat', 'Armored rump', 'its tail never breaks; its body slams ignore guard and hit harder', 1]] },
  { name: 'Hits harder when…', list: [['horse', 'Bolt', 'it goes first; also flees for free'], ['tiger', 'Ambush', 'it is the first turn'], ['cougar', 'Patient hunter', 'it has waited'], ['bison', 'Full steam?', 'it is healthy'], ['wolverine', 'Sore loser', 'it is hurt: 10%, 20%, then 30%', 1], ['boar', 'Tusk rip', 'the part is already hurt'], ['hyena', 'Easy pickings?', 'the enemy is below half health'], ['rhino', 'Horn charge', 'always: the heaviest blow, but it goes last']] },
  { name: 'Hard to hit', list: [['cheetah', 'Outrun', 'the faster it is than the enemy, the harder it is to hit'], ['zebra', 'Dazzle', 'the enemy cannot aim or land a critical hit', 1], ['lynx', 'Vanish', 'strikes and cannot be hit this turn; once a fight'], ['arcticfox', 'Snow dive', 'a light strike, and cannot be hit this turn'], ['capybara', 'Unsuspecting', 'the enemy misses its first turn']] },
  { name: 'Changes numbers', list: [['dog', 'Good boy', 'more focus, full again every fight'], ['gorilla', 'Chest beat', 'more attack and defense'], ['elephant', 'Trunk throw', 'the enemy loses its charge']] },
  { name: 'Healing and food', list: [['pig', 'Tough gut', 'licking heals more'], ['anteater', 'Ant snack', 'heals after every fight'], ['camel', 'Hump', 'heals when below half health'], ['hippo', 'River jaws', 'heals by a small part of the damage it does', 1], ['goat', 'Eats anything', 'more DNA from every feast']] },
  { name: 'Staying alive', list: [['cat', 'Nine lives', 'dies nine times'], ['opossum', 'Play dead', 'gets away, once'], ['moose', 'Shed', 'once a fight, its antlers break instead of another part', 1], ['honeybadger', 'Fearless', 'no fear, stun or poison']] },
  { name: 'Uses its guard', list: [['porcupine', 'Quills', 'whoever hits its guard gets hurt'], ['armadillo', 'Roll up', 'strikes while guarding, but blocking earns it nothing', 1]] },
];
// Still open: pick one, or none. The first is the one we would pick.
export const OPEN = [
  { id: 'sable', options: [['Payback', 'hits much harder if the enemy has already attacked this turn'], ['Lion killer', 'hits harder if the enemy has more health than it'], ['Red mist', 'flies into a rage the first time a part of it breaks']] },
  { id: 'giraffe', options: [['Long neck', 'its bite always goes first'], ['Neck swing', 'as strong as a bite, and slows the enemy'], ['Neck swing', 'weaker than a bite, but stuns at full charge']] },
  { id: 'irishelk', note: 'Great antlers, at full charge', options: [['Lock antlers', 'the enemy cannot bite for two turns'], ['Toss', 'the enemy goes last next turn'], ['Bellow', 'scares the enemy']] },
  { id: 'snowleopard', note: 'Dies fast, wins 7 of 100', options: [['Cliff pounce', 'full charge stuns, if it goes first'], ['Cliff pounce', 'makes the enemy bleed']] },
  { id: 'spidermonkey', note: 'Needs to live longer or hit harder', options: [['Peekaboo', 'covers the enemy’s eyes: it is blind'], ['Sticky fingers', 'steals 2 charge from the enemy’s fullest move']] },
  { id: 'hare', options: [['Zigzag', 'every dodge fully charges its moves']] },
];
