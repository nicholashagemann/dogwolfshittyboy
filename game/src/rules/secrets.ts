import type { Perks } from './moves.ts';
import type { SpeciesId, Stat } from './species.ts';

// six: what it is born best at, 6 whatever its parents had.
// Some pairs make something no single animal is. It is born with the hybrid, whichever way the parts are split, and stays a secret until then.
type Secret = { readonly name: string; readonly text: string; readonly pair: readonly [SpeciesId, SpeciesId]; readonly perks: Perks; readonly six?: readonly Stat[] };
const SECRETS = {
  dogwolf: { name: 'dogwolf', text: 'every move starts at level 3 and levels up twice as fast', pair: ['dog', 'wolf'], perks: { 'quick study': 1 } },
  stink: { name: 'stink bomb', text: 'biting it or using a leg attack on it blinds', pair: ['skunk', 'porcupine'], perks: { stinks: 1 } },
  blur: { name: 'blur', text: 'every third turn it moves twice', pair: ['hare', 'cheetah'], perks: { blur: 1 }, six: ['speed', 'dodge'] },
  undying: { name: 'undying', text: 'two last stands', pair: ['opossum', 'wolverine'], perks: { undying: 1 } },
  phantom: { name: 'phantom stripes', text: 'harder to hit, and after a dodge the next blow cannot miss and hits harder', pair: ['zebra', 'tiger'], perks: { phantom: 1 }, six: ['dodge'] },
  zen: { name: 'zen', text: 'guarding a real hit heals it', pair: ['capybara', 'camel'], perks: { zen: 1 } },
  fortress: { name: 'fortress', text: 'its guard never runs low, but it always goes last', pair: ['armadillo', 'mammoth'], perks: { tireless: 1, ponderous: 1 }, six: ['defense'] },
  ghost: { name: 'ghost saber', text: 'every bite bleeds, and the bleeding hurts twice as much', pair: ['snowleopard', 'smilodon'], perks: { 'ghost saber': 1 } },
  bone: { name: 'bone eater', text: 'heals when it breaks a part', pair: ['hyena', 'daeodon'], perks: { 'bone eater': 1 } },
  eyes: { name: 'dead eye', text: 'aimed blows lose nothing', pair: ['lynx', 'cougar'], perks: { 'true aim': 1 }, six: ['senses'] },
  minotaur: { name: 'minotaur', text: 'pays health, not focus, for a full charge that hits harder and never misses', pair: ['bull', 'gigantopithecus'], perks: { 'blood focus': 1 } },
  reaper: { name: 'reaper', text: 'full charge smashes guards and hits harder', pair: ['anteater', 'megatherium'], perks: { reaper: 1 } },
  evergreen: { name: 'evergreen', text: 'every third turn, broken parts grow back and it heals a little', pair: ['irishelk', 'moose'], perks: { evergreen: 1 } },
  juggernaut: { name: 'juggernaut', text: 'broken parts never stop or weaken it, and nothing stuns it', pair: ['elephant', 'rhino'], perks: { unstoppable: 1, 'no stun': 1 } },
  devil: { name: 'devil horns', text: 'the enemy starts every fight scared, losing charge', pair: ['goat', 'sable'], perks: { 'devil horns': 1 } },
  ego: { name: 'big ego', text: 'hits harder until it is badly hurt', pair: ['cat', 'lion'], perks: { 'big ego': 1 } },
  headbanger: { name: 'headbanger', text: 'the first hit it guards each fight loads a blow that stuns', pair: ['bighorn', 'muskox'], perks: { headbanger: 1 } },
  highhorse: { name: 'high horse', text: 'too tall: kicks land harder, and until its legs break, head attacks often miss and its head is safe', pair: ['horse', 'giraffe'], perks: { 'high horse': 1 } },
  loudmouth: { name: 'loudmouth', text: 'its calls are twice as strong', pair: ['gorilla', 'hippo'], perks: { loudmouth: 1 } },
  ninetails: { name: 'nine tails', text: 'every clean hit steals a charge', pair: ['arcticfox', 'spidermonkey'], perks: { 'nine tails': 1 } },
  unbreakable: { name: 'unbreakable', text: 'its parts cannot break, and its hide is thicker', pair: ['honeybadger', 'wombat'], perks: { 'firm head': 1, 'firm legs': 1, 'firm tail': 1, 'thick hide': 1 } },
  hogzilla: { name: 'hogzilla', text: 'grows every time it feasts', pair: ['pig', 'polarbear'], perks: { hogzilla: 1 } },
  awakening: { name: 'rude awakening', text: 'once a fight, at half health, every move charges fully, and its next hit lands harder and cannot miss', pair: ['grizzly', 'buffalo'], perks: { 'rude awakening': 1 } },
  stampede: { name: 'stampede', text: 'each attack in a row hits harder', pair: ['bison', 'boar'], perks: { stampede: 1 } },
} satisfies Record<string, Secret>;
export type SecretId = keyof typeof SECRETS;
export const secret = (id: SecretId): Secret => SECRETS[id];
export const SECRET_IDS: readonly SecretId[] = ['dogwolf', 'stink', 'blur', 'undying', 'phantom', 'zen', 'fortress', 'ghost', 'bone', 'eyes', 'minotaur', 'reaper',
  'evergreen', 'juggernaut', 'devil', 'ego', 'headbanger', 'highhorse', 'loudmouth', 'ninetails', 'unbreakable', 'hogzilla', 'awakening', 'stampede'];

export const secretBetween = (a: SpeciesId, b: SpeciesId): SecretId | null =>
  SECRET_IDS.find((id) => a !== b && secret(id).pair.includes(a) && secret(id).pair.includes(b)) ?? null;

