import type { Creature } from '../rules/creature.ts';
import { secret } from '../rules/secrets.ts';
import { species } from '../rules/species.ts';
import type { SpeciesId } from '../rules/species.ts';

// What an animal's one ability is called and does, in the words of the rules.
export const bornWith = (id: SpeciesId): string => {
  const { special } = species(id);
  return `${special.kind === 'move' ? special.move.name : special.name} - ${special.text}`;
};
// A special cross has its own ability in place of its parents', a mystery until it has been made once. As a boss it keeps the extinct animal's move too.
export const abilityOf = ({ genome, secret: hidden, signature }: Pick<Creature, 'genome' | 'secret' | 'signature'>, found: readonly string[]): string => {
  if (hidden === null) return bornWith(genome.special);
  const { ability, text } = secret(hidden);
  return `${found.includes(hidden) ? `${ability} - ${text}` : '???'}${signature === true ? `; ${bornWith(genome.special)}` : ''}`;
};
