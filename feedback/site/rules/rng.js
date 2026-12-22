// The generator's whole state is one number kept in the game, so a seed and a list of choices replay exactly.


export const roll = (dice      )         => {
  dice.seed = (dice.seed + 0x6d2b79f5) | 0;
  let t = Math.imul(dice.seed ^ (dice.seed >>> 15), 1 | dice.seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const pick =    (dice      , list              )    => {
  const [found] = sample(dice, list, 1);
  if (found === undefined) throw new Error('nothing to pick from');
  return found;
};

export const sample =    (dice      , list              , count        )      =>
  list
    .map((item) => ({ item, order: roll(dice) }))
    .toSorted((a, b) => a.order - b.order)
    .slice(0, count)
    .map(({ item }) => item);
