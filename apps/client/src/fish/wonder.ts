import { FISH, RARITIES, type RarityId, type Wonder } from '@fishly/content';

/** What the rarest fish have about them, whatever they wear (`Rarity.wonder`). */

const OF = new Map<string, { rarity: RarityId; name: string; wonder: Wonder }>();
for (const { id: rarity, name, wonder } of RARITIES) {
  if (!wonder) continue;
  for (const fish of FISH) if (fish.rarity === rarity) OF.set(fish.id, { rarity, name, wonder });
}

/** Its rarity and its show, for one of the four rarities past Mythic, and nothing for any other fish. */
export const wonderOf = (fishId: string) => OF.get(fishId);
