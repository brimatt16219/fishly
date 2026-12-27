import { SEA_ANIMALS, seaAnimalOf } from '@fishly/content';
import type { CaughtFish, Standing } from '@fishly/shared';

/** A weight as the catch card words it: grams under a kilogram, kilograms above, tonnes from ten. */
export function formatWeight(grams: number): string {
  if (grams < 1000) return `${Math.round(grams)} g`;
  const kilograms = grams / 1000;
  // Only the giants of the late areas.
  if (kilograms >= 10_000) return `${(kilograms / 1000).toFixed(1)} tonnes`;
  return `${kilograms < 10 ? kilograms.toFixed(2) : kilograms.toFixed(1)} kg`;
}

/** The lines under a caught fish's name and rarity. */
export function catchLines(fish: CaughtFish): string[] {
  const size = fish.size === 'tiny' ? 'Tiny  ' : fish.size === 'giant' ? 'Giant  ' : '';
  const animal = seaAnimalOf(fish.fishId);
  if (animal && fish.letGo !== undefined) {
    return [
      `About ${formatWeight(fish.grams)}`,
      animal.goes,
      `${SEA_ANIMALS.letGo}.`,
      `It left ${fish.letGo} coins   +${fish.xp} XP`,
    ];
  }
  const lines = [
    `${size}${formatWeight(fish.grams)}`,
    `Worth ${fish.value} ${fish.value === 1 ? 'coin' : 'coins'}   +${fish.xp} XP`,
  ];
  // Out of the pool of the Unlanded, which weighs it after all.
  if (fish.said) lines.push(`You said ${formatWeight(fish.said)}`);
  if (fish.back) lines.push('The one that got away');
  if (fish.quick) lines.push('Quick-reel, clean catch');
  else if (fish.clean) lines.push('Clean catch');
  return lines;
}

/** The words stamped on the card: a fish new to the book, or a new mastery tier. */
export function catchStamp(fish: CaughtFish): string | undefined {
  if (fish.isNew) return 'New to your book';
  return fish.tier === undefined ? undefined : `Mastery ${fish.tier}`;
}

/** One line on where the player stands. */
export function standingLine(standing: Standing, speciesInGame: number): string {
  const xp = standing.needed > 0 ? `XP ${standing.into}/${standing.needed}` : 'XP full';
  return `Level ${standing.level}   ${xp}   Fish ${standing.species} of ${speciesInGame}`;
}
