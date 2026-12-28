import { FISH, RARITIES } from '@fishly/content';
import { designOf, type FishDesign } from './design';

/**
 * The fish the demo brings up, in order: every species in the game data.
 * Which fish bites is the server's decision once there is a server; until
 * then the demo simply takes the next one.
 */
export const DEMO_FISH: readonly FishDesign[] = FISH.map((species) => designOf(species));

/** The rarity of a species as the catch card words it. */
export function rarityName(fishId: string): string {
  const species = FISH.find((entry) => entry.id === fishId);
  return RARITIES.find((rarity) => rarity.id === species?.rarity)?.name ?? '';
}
