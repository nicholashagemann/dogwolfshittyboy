// The abilities page: how the 48 are grouped, what is still open and which figures are not settled. The figures themselves come from abilities-numbers.js.
export const LEGS_ORDER = ['claw', 'punch', 'kick', 'stomp'];
export const SHARP = 'dog cat wolf skunk boar opossum smilodon grizzly cougar lynx tiger lion hyena daeodon cheetah polarbear wolverine arcticfox snowleopard honeybadger'.split(' ');
export const GROUPS = [
  ['Causes a status', 'skunk lion bighorn bull smilodon grizzly'],
  ['Gets past dodge, guard or defense', 'gigantopithecus megatherium polarbear'],
  ['Hurts parts', 'wolf daeodon mammoth'],
  ['One part never breaks', 'buffalo muskox wombat'],
  ['Hits harder at the right moment', 'horse tiger cougar bison wolverine boar hyena sable rhino'],
  ['Hard to hit', 'cheetah zebra hare lynx arcticfox capybara'],
  ['Changes focus, stats or charge', 'dog gorilla elephant'],
  ['Healing and food', 'pig anteater camel hippo goat'],
  ['Staying alive', 'cat opossum moose honeybadger'],
  ['Uses its guard', 'porcupine armadillo'],
].map(([name, ids]) => [name, ids.split(' ')]);
// Not settled by measuring yet. A text here replaces the figure.
export const LOOSE = { grizzly: '', bison: '', porcupine: '', anteater: '', hippo: '', buffalo: '', muskox: '', wombat: '', hare: '', sable: '', camel: 'heals when it falls below half health; how much is still open' };
export const UNNAMED = ['bison', 'sable'];
// What special crosses do with a status.
export const CROSSED = { bleed: ['ghost'], stun: ['headbanger'], blind: ['stink'], fear: ['devil'], rage: ['minotaur'] };
// Still open: pick one, or none. The first is the one we would pick. [name, what it does, in figures]
export const OPEN = [
  { id: 'giraffe', options: [['Long neck', 'its bite always goes first', '100% of a bite’s damage, like any bite'], ['Neck swing', 'slows the enemy', '100% of a bite’s damage; enemy −2 speed'], ['Neck swing', 'full charge stuns', '75% of a bite’s damage; stuns from 6 charge']] },
  { id: 'irishelk', note: 'Great antlers does 85% of a bite’s damage. What does it do at full charge?', options: [['Bellow', 'scares the enemy', '4 turns: every move loses 1 charge a turn'], ['Lock antlers', 'the enemy cannot bite', '2 turns'], ['Toss', 'the enemy goes last', '1 turn']] },
  { id: 'snowleopard', note: 'It dies fast and wins 7 of 100 runs.', options: [['Cliff pounce', 'full charge stuns, if it goes first', '95% of a bite’s damage; stuns from 6 charge'], ['Cliff pounce', 'makes the enemy bleed', '95% of a bite’s damage; 3% health a turn for 3 turns, from 5 charge']] },
  { id: 'spidermonkey', note: 'It wins 2 of 100 runs. It has to live longer or hit harder.', options: [['Peekaboo', 'covers the enemy’s eyes: it is blind', '90% of a bite’s damage; hits half as often for 2 turns, from 5 charge'], ['Sticky fingers', 'steals charge from the enemy’s fullest move', '90% of a bite’s damage; 2 charge']] },
  { id: 'sable', title: 'What do we call the sable antelope’s ability?', note: 'It hits harder when the enemy has more health than it.', options: [['The bigger they are'], ['Big game hunter'], ['Punching up'], ['Underdog'], ['Giant slayer']] },
  { id: 'bison', title: 'What do we call the bison’s move?', note: 'It is stronger while the bison is healthy. “Trample” is already a stomp.', options: [['Full steam'], ['In its prime']] },
];
