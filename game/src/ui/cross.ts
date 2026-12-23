import type { PodSide as Give } from '../places/lab.ts';
import { purebred } from '../rules/creature.ts';
import type { Genome } from '../rules/creature.ts';
import type { SpeciesId } from '../rules/species.ts';
import { abilitiesOf, crossOf } from '../rules/crossing.ts';
import type { Mix, Offer } from '../rules/crossing.ts';
import { PARTS } from '../rules/moves.ts';
import { secretBetween } from '../rules/secrets.ts';
import type { SecretId } from '../rules/secrets.ts';
import { UNDECIDED } from './page.ts';
import type { Choice } from './page.ts';

// What the two pods make, from what you have picked so far. The rules decide what is allowed; here it only gets its words.
export type Picked = Pick<Choice, 'parents' | 'mix' | 'ability'>;
type Cross = { readonly paired: boolean; readonly genome: Genome; readonly hidden: SecretId | null; readonly offers: readonly [Offer, Offer]; readonly gift: Give; readonly trouble: string }; // gift: whose ability it gets. trouble: why it cannot be made, or nothing

const mixOf = ({ parents, mix }: Picked): Mix => ({ head: parents[mix.head], body: parents[mix.body], legs: parents[mix.legs], tail: parents[mix.tail] });
// An ability that no longer fits makes room for the other one, and comes back when its part does.
const giftOf = ({ ability }: Picked, offers: Cross['offers']): Give => {
  const other = ability === 0 ? 1 : 0;
  return !offers[ability].usable && (offers[other].usable || cannotLeave(offers[ability])) ? other : ability;
};
const cannotLeave = (offer: Offer): boolean => !offer.usable && offer.needs === null;
const troubleIn = ({ mix }: Picked, hidden: SecretId | null, offers: Cross['offers']): string => {
  if (new Set(PARTS.map((part) => mix[part])).size === 1) return 'take at least one part from each animal';
  return hidden === null && !offers.some(({ usable }) => usable) ? 'no ability works with these parts: change one' : '';
};
export const crossIn = (picked: Picked): Cross => {
  const { parents } = picked;
  const paired = parents[0] !== parents[1];
  const mix = mixOf(picked);
  const offers = abilitiesOf(parents, mix);
  const hidden = secretBetween(...parents);
  const gift = paired ? giftOf(picked, offers) : 0;
  const genome = paired ? crossOf(parents, mix, parents[gift]) : null;
  return { paired, genome: genome ?? purebred(mix.head), hidden, offers, gift, trouble: paired ? troubleIn(picked, hidden, offers) : '' };
};

// Two parents and who gave what, read back from an animal: what you were last is ready to be made again.
export const pickedFor = ({ head, body, legs, tail, special }: Genome): Picked => {
  const other = [body, legs, tail].find((id) => id !== head) ?? head;
  const from = (id: SpeciesId): Give => (id === head ? 0 : 1);
  return { parents: [head, other], mix: other === head ? UNDECIDED.mix : { head: 0, body: from(body), legs: from(legs), tail: from(tail) }, ability: from(special) };
};
