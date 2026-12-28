import type { FishLook, FishSpecies, TimeOfDay } from '@fishly/content';

export type { FinLook as FinDesign, FishColors } from '@fishly/content';

/**
 * What the generator in `FishModel.ts` needs to build one fish: the look of
 * its species, which is data in `packages/content`, and its id and name.
 */
export interface FishDesign extends FishLook {
  id: string;
  name: string;
}

/** A species as it looks at an hour. Without one, as it looks by day. */
export function designOf(species: FishSpecies, time?: TimeOfDay): FishDesign {
  const { byHour, ...plain } = species.look;
  const other = time && byHour?.time.includes(time) ? byHour.look : undefined;
  return { id: species.id, name: species.name, ...plain, ...other };
}
