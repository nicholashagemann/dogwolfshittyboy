import { born, purebred, titleOf } from '../rules/creature.ts';
import { fighter } from '../rules/fight.ts';
import { mutation } from '../rules/moves.ts';
import { species } from '../rules/species.ts';
import type { Beast } from './beast.ts';
import { standFor, zoomFor } from './camera.ts';
import { poseFor } from './motion.ts';
import { cards, chip, FIELDWIDE, resting } from './page.ts';
import type { Page, Showing } from './page.ts';
import { EVERY_AREA, nemesisOf } from './records.ts';
import type { Best, Killer, Records } from './records.ts';
import { counted } from './points.ts';
import type { Widget } from './widgets.ts';

// Where a player's records hang: the best run on the left, and across from it whatever killed them most.
const wearerOf = ({ genome, mutations }: Best) => born(genome, 0, [...mutations]);
const timesOf = (times: number): string => {
  if (times === 1) return 'once';
  return times === 2 ? 'twice' : `${times} times`;
};

const faceOff = (best: Best, { id }: Killer, { tick, dots }: Showing): Pick<Page, 'zoom' | 'beasts'> => {
  const pair = { you: fighter(wearerOf(best), 'player'), foe: fighter(born(purebred(id)), 'prey') };
  const stand = standFor(pair);
  return {
    zoom: zoomFor(stand, dots),
    beasts: (['you', 'foe'] as const).map((side): Beast => ({
      x: stand[side].x, growth: stand[side].growth, creature: pair[side].creature, broken: [], flip: side === 'foe', lunge: 0, flash: false, mark: null, glint: false, down: false, moods: [], shade: null,
      stage: poseFor({ kind: 'waiting' }, 1, tick, side === 'you' ? 3 : 8),
    })),
  };
};
const castOf = (best: Best | null, nemesis: Killer | null, showing: Showing): Pick<Page, 'zoom' | 'beasts'> => {
  if (best === null) return { zoom: 1, beasts: [] };
  return nemesis === null ? resting({ creature: wearerOf(best) }, FIELDWIDE, showing) : faceOff(best, nemesis, showing);
};

// Hovering over the best run tells what it wore, if it wore anything.
const bestChip = (best: Best): Widget =>
  chip([112, 20, 174, 24], { title: titleOf(wearerOf(best)), note: `best run, ${best.areas} of ${EVERY_AREA} areas`, hint: best.mutations.map((id) => mutation(id).name).join(', '), kin: 'label', press: null });
const nemesisChip = ({ id, times }: Killer): Widget =>
  chip([298, 20, 174, 24], { title: species(id).name, note: `nemesis, killed you ${timesOf(times)}`, kin: 'label', press: null });

export const recordPage = (records: Records, showing: Showing): Page => {
  const { lives, fights, wins, best } = records;
  const nemesis = nemesisOf(records);
  const numbers = [['lives', lives], ['fights won', fights], ['times won', wins]] as const;
  return {
    place: 'record', step: 0, scene: showing.home ?? 'farm', ...castOf(best, nemesis, showing),
    alt: [`${counted(lives, 'life', 'lives')}, ${counted(fights, 'fight')} won, game won ${timesOf(wins)}`, ...(best === null ? [] : [`best run ${titleOf(wearerOf(best))}, ${best.areas} of ${EVERY_AREA} areas`]), ...(nemesis === null ? [] : [`nemesis ${species(nemesis.id).name}, killed you ${timesOf(nemesis.times)}`])].join('. '),
    widgets: [
      ...cards([{ icon: 'back', title: 'back', press: { kind: 'desk', to: 'shut' } }]),
      ...(best === null ? [] : [bestChip(best)]), ...(nemesis === null ? [] : [nemesisChip(nemesis)]),
      { kind: 'words', x: 292, y: best === null ? 120 : 224, words: best === null ? 'nobody has died here yet' : showing.caption },
      ...numbers.map(([title, number], i) => chip([112 + i * 122, 244, 116, 24], { title, note: String(number), kin: 'label', press: null })),
    ],
  };
};
