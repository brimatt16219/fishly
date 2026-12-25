import { type AreaId, isWonder, type OutlineId } from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import { outlineOf } from './passers.ts';

/**
 * Whom a bait draws, as far as its player may know. The fish they have caught are in their
 * book with what they like, so the page finds those by itself. Of the others the room says
 * the shape as one sees it from above, and in which area: never which fish it is.
 */
export type DarkShapes = Readonly<Record<string, Partial<Record<AreaId, OutlineId[]>>>>;

/** Said of from the first day on: everybody begins there. */
const HOME: AreaId = 'lanternquay';

/**
 * The shapes of the fish that each bait would draw and that a player has yet to catch. An
 * area where they have caught nothing says nothing, and of a wonder nobody is ever told.
 * Server only.
 */
export function darkShapes(content: Content, caught: (fishId: string) => boolean): DarkShapes {
  const { baits, fish, secrets } = content;
  const known = new Set<AreaId>([
    HOME,
    ...fish.filter(({ id }) => caught(id)).map(({ area }) => area),
  ]);
  const shapes: Record<string, Partial<Record<AreaId, OutlineId[]>>> = {};
  for (const species of fish) {
    const { id, area, rarity } = species;
    if (caught(id) || !known.has(area) || isWonder(rarity)) continue;
    const families = baits.filter(({ kin }) => kin === outlineOf(species)).map((bait) => bait.id);
    for (const bait of [...(secrets[id]?.prefers.bait ?? []), ...families]) {
      const areas = shapes[bait] ?? {};
      shapes[bait] = areas;
      areas[area] = [...(areas[area] ?? []), outlineOf(species)].sort();
    }
  }
  return shapes;
}
