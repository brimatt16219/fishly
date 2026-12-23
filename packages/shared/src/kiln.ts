import type { Bobber, FishSpecies, KilnRules } from '@fishly/content';

/**
 * The kiln of Glasswrack: which bobber comes out for what goes in. The page
 * shows it before anything is paid and the room decides it, both by this, and
 * there is no luck in it anywhere.
 */

/** What a player puts in: a fish from the bag, and one of a part and of a bait. */
export interface KilnLoad {
  fish: Pick<FishSpecies, 'look'>;
  partId: string;
  baitId: string;
}

const channels = (color: number): readonly [number, number, number] => [
  (color >> 16) & 255,
  (color >> 8) & 255,
  color & 255,
];

/** How unlike two colours are to an eye, which minds green most and blue least. */
function apart(a: number, b: number): number {
  const [ar, ag, ab] = channels(a);
  const [br, bg, bb] = channels(b);
  return 3 * (ar - br) * (ar - br) + 4 * (ag - bg) * (ag - bg) + 2 * (ab - bb) * (ab - bb);
}

/** The colour of glass a fish gives: the one that its side is nearest to. The first of two as near. */
export function glassOf(
  kiln: KilnRules,
  { look }: Pick<FishSpecies, 'look'>,
): KilnRules['colors'][number] | undefined {
  let best: KilnRules['colors'][number] | undefined;
  for (const color of kiln.colors) {
    if (!best || apart(color.glass, look.colors.side) < apart(best.glass, look.colors.side)) {
      best = color;
    }
  }
  return best;
}

/** The shape a part gives, and the thing in the bubble a bait gives. */
export const shapeOf = (kiln: KilnRules, partId: string): KilnRules['shapes'][number] | undefined =>
  kiln.shapes.find(({ parts }) => parts.includes(partId));
export const heartOf = (kiln: KilnRules, baitId: string): KilnRules['hearts'][number] | undefined =>
  kiln.hearts.find(({ baits }) => baits.includes(baitId));

/** What comes out for this, or nothing if one of them does nothing in the fire. */
export function blow(
  { kiln, bobbers }: { kiln: KilnRules; bobbers: readonly Bobber[] },
  { fish, partId, baitId }: KilnLoad,
): Bobber | undefined {
  const color = glassOf(kiln, fish);
  const shape = shapeOf(kiln, partId);
  const heart = heartOf(kiln, baitId);
  if (!color || !shape || !heart) return undefined;
  return bobbers.find(
    ({ blown }) =>
      blown?.color === color.id && blown.shape === shape.id && blown.heart === heart.id,
  );
}

/** What it costs a player who has finished these quests: less with a coal of their own in the fire. */
export const kilnPrice = ({ price, coal }: KilnRules, quests: readonly string[]): number =>
  quests.includes(coal.quest) ? coal.price : price;
