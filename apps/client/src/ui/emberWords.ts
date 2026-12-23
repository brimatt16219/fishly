import { BEDS, type BedFlower, FISH } from '@fishly/content';
import { type BedView, type EmberProblem, stageOf } from '@fishly/shared';
import { KEPT_SPACE } from './keptSpace';

/** What the kiln, the beds and the kite say, in words. */
export const EMBER_PROBLEMS: Readonly<Record<EmberProblem, string>> = {
  away: 'Stand closer.',
  busy: 'Finish what you are doing first.',
  trading: 'Finish your trade first.',
  fish: 'That fish is not in your bag any more.',
  kept: 'That one is too good to melt.',
  stuff: 'You have not got all of that.',
  coins: 'You have not enough coins.',
  owned: 'You have one just like it. Change one thing.',
  shut: BEDS.shut,
  full: 'Something is growing there already.',
  empty: 'There is nothing in it.',
};

/** A stretch of time still to go, such as "3 h 20 min". Never less than a minute. */
export function leftWords(milliseconds: number): string {
  const minutes = Math.max(1, Math.ceil(milliseconds / 60_000));
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const words = [...(hours > 0 ? [hours, 'h'] : []), ...(rest > 0 ? [rest, 'min'] : [])];
  // Never split between two lines.
  return words.join(KEPT_SPACE);
}

export const flowerOf = (id: string | undefined): BedFlower | undefined =>
  BEDS.flowers.find((flower) => flower.id === id);

/** How long a flower takes: "1 h 30 min". */
export const growsWords = ({ hours }: BedFlower): string => leftWords(hours * 3_600_000);

/** What stands in the bed: a line of what it is, and one of what to do. */
export function bedLines(bed: BedView): [is: string, then: string] {
  const flower = flowerOf(bed.flower);
  const from = FISH.find(({ id }) => id === bed.fishId)?.name ?? 'fish';
  const name = flower?.name ?? 'flower';
  if (!flower || bed.left <= 0) {
    return [
      `Your ${name} is out, in the colours of a ${from}.`,
      'Cast into the pool. Its visitor comes for you, for certain, once.',
    ];
  }
  const grown = { scale: 'A scale in warm ash', sprout: 'A sprout', bud: 'A bud', flower: '' };
  return [
    `${grown[stageOf(flower, bed.left)]}, from a ${from}. It will be a ${name}.`,
    `In flower in ${leftWords(bed.left)}. It grows while you are away, and it waits for you.`,
  ];
}
