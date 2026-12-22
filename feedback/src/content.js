// What is only on this page: how each secret look should read, and the latest test results.
export const LOOK_TEXT = {
  dogwolf: 'Moon-silver, with a crescent on its flank. One blue eye, one gold: press “Face left”.', stink: 'A porcupine with a skunk’s white stripe, its quills dipped in green stink.', blur: 'Fading copies of itself and speed streaks.',
  undying: 'Dressed for the Day of the Dead: a painted skull, painted bones and marigolds.', phantom: 'Purple, with a few moving stripes of light.', zen: 'Half-closed eyes. An orange on its head.', fortress: 'Armour plates from head to foot, two tusks and a trunk.',
  ghost: 'Long ice-blue fangs. Its legs fade into smoke.', bone: 'A jaw plated in bone, and red eyes.', minotaur: 'Huge horns and a nose ring.', reaper: 'All black, with claws like scythes.',
  evergreen: 'Its antlers are living trees, and bushes grow down its back.', juggernaut: 'Cracked stone with fire inside, two tusks and a great horn.', devil: 'Black coat, red eyes, smoking horns.', ego: 'A blazing mane. And a crown.',
  headbanger: 'A musk ox’s long coat, and cracked horns throwing sparks.', highhorse: 'Absurdly long legs, a top hat and a monocle.', loudmouth: 'A gorilla with a hippo’s mouth. You can see the noise.', ninetails: 'White all over, with a fan of nine long tails.', unbreakable: 'Stone plates from rump to head over a scarred hide.',
  hogzilla: 'Enormous, white and shaggy, with scars and overgrown tusks.', awakening: 'Buffalo horns. Fast asleep: press any attack and its eyes snap open.', stampede: 'A tusked bison with dust at its feet and a ghost herd behind it.', eyes: 'Glowing gold eyes, tall ear tufts, and a target already picked.',
};
// Each mutation on an animal it suits.
export const MODELS = { venom: 'wolf', saw: 'dog', dread: 'polarbear', spines: 'tiger', plates: 'zebra', glow: 'moose', shock: 'horse', tendons: 'cheetah', adrenal: 'tiger', stinger: 'snowleopard', club: 'rhino', whip: 'pig', third: 'hyena', echo: 'horse', hound: 'bison', skin: 'dog', trigger: 'boar', ragdoll: 'gorilla' };
// Before and after, as pictures in pictures/.
export const COATS = [['wolf-tiger', 'Wolf head, tiger body'], ['capybara-snowleopard', 'Capybara head, snow leopard body'], ['zebra-lion', 'Zebra head, lion body'], ['lion-zebra', 'Lion head, zebra body'], ['polarbear-gorilla', 'Polar bear head, giant ape body'], ['tiger-elephant', 'Tiger head, elephant body']];
export const SIZES = [['fight-busy', 'A busy fight'], ['fight-calm', 'A calm fight'], ['size-hurt', 'Hyena and zebra, four mutations, a broken leg'], ['size-undying', 'Undying'], ['size-wolf', 'Wolf'], ['size-mammoth', 'Mammoth']];
// Label, length of the bar, words on the right. Whole lives played by a scripted player that reads stances; measured on 22 December 2026, just before the last small change (play dead less often, critical hits at most 25%).
export const RESULTS = [
  { name: 'Farm animals', text: 'Measured before the new hit chances, the longhorn’s new stats and the cat’s nine lives; fresh numbers will follow. How often a first life, with no mutations at the start, beats the whole game. The bars are drawn ten times longer than they are.', rows: [['Pig', 44, '4.4%'], ['Longhorn', 40, '4.0%'], ['Goat', 32, '3.2%'], ['Cat', 29, '2.9%'], ['Horse', 28, '2.8%'], ['Dog', 26, '2.6%']] },
  { name: 'Special hybrids', text: 'Also from before. How often the best version of each beats the whole game. Only the ones changed most are shown.', rows: [['Minotaur', 77, 'about 77%, was 97%'], ['Evergreen', 75, 'about 75%, was 90%'], ['Juggernaut', 75, 'about 75%, was 88%'], ['Dogwolf', 70, 'about 70%, was 45%'], ['Stink bomb', 58, 'about 58%, was 45%']] },
];
