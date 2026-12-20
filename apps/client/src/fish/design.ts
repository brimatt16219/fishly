import type { FishLook, FishSpecies } from '@fishly/content';

export type { FinLook as FinDesign, FishColors } from '@fishly/content';

/**
 * What the generator in `FishModel.ts` needs to build one fish: the look of
 * its species, which is data in `packages/content`, and its id and name.
 */
export interface FishDesign extends FishLook {
  id: string;
  name: string;
}

export function designOf(species: FishSpecies): FishDesign {
  return { id: species.id, name: species.name, ...species.look };
}
