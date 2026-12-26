import {
  type AreaId,
  BAITS,
  FISH,
  type FishSpecies,
  type OutlineId,
  PASSERS,
} from '@fishly/content';
import { type BookEntry, type DarkShapes, outlineOf } from '@fishly/shared';
import { drawnWith } from './gearIcons';
import type { Sprite } from './pixelArt';

/**
 * Whom a bait draws, beside its picture in the shop and the bag: small pictures of the fish
 * a player knows, and dark shapes of those they do not, as many as there are of each.
 */
export interface Draws {
  known: FishSpecies[];
  /** Shapes of fish yet to be caught, with how many are of each. */
  dark: { shape: OutlineId; count: number }[];
  /** How many more there are in other areas: of fish that are known, and of dark ones. */
  elsewhere: { known: number; dark: number };
}

/** The area whose water is nearest to somebody, looked for in rings about them. */
export function areaNear(
  waterAt: (x: number, z: number) => { area: AreaId } | undefined,
  { x, z }: { x: number; z: number },
): AreaId | undefined {
  for (let out = 0; out <= 60; out += 4) {
    for (let i = 0; i < 12; i++) {
      const turn = (i * Math.PI) / 6;
      const found = waterAt(x + Math.sin(turn) * out, z + Math.cos(turn) * out);
      if (found) return found.area;
    }
  }
  return undefined;
}

/** What the book and the room say of one bait, for the waters of the area the player is in. */
export function drawsOf(
  baitId: string,
  area: AreaId | undefined,
  book: readonly BookEntry[],
  dark: DarkShapes,
): Draws {
  // One for a whole family goes by the shape of a fish, which anybody can see who has caught it.
  const { kin, only } = BAITS.find(({ id }) => id === baitId) ?? {};
  const caught = new Map(book.map((record) => [record.fishId, record]));
  const all = FISH.filter((species) => {
    const record = caught.get(species.id);
    if (!record) return false;
    if (only) return species.id === only;
    return kin ? outlineOf(species) === kin : record.prefers?.bait?.includes(baitId);
  });
  const known = all.filter((species) => species.area === area);
  const shapes = Object.entries(dark[baitId] ?? {});
  const here = shapes.flatMap(([id, some]) => (id === area ? (some ?? []) : []));
  const counts = new Map<OutlineId, number>();
  for (const shape of here) counts.set(shape, (counts.get(shape) ?? 0) + 1);
  return {
    known,
    dark: [...counts].map(([shape, count]) => ({ shape, count })),
    elsewhere: {
      known: all.length - known.length,
      dark: shapes.reduce((sum, [, some]) => sum + (some?.length ?? 0), 0) - here.length,
    },
  };
}

/** What stands under the pictures, or in place of them where the bait draws nothing here. */
export function drawsWords({ known, dark, elsewhere }: Draws): string {
  const some = [
    ...(elsewhere.known > 0 ? [`${elsewhere.known} you know`] : []),
    ...(elsewhere.dark > 0 ? [`${elsewhere.dark} you do not`] : []),
  ];
  const isNone = known.length + dark.length === 0;
  if (some.length === 0) return isNone ? 'You know of nothing yet that likes it.' : '';
  return `${isNone ? 'Nothing you know of here. ' : ''}Elsewhere ${some.join(' and ')}.`;
}

/** What the pictures say, for whoever has the page read out. */
export function drawsLabel({ known, dark }: Draws): string {
  const shapes = dark.map(({ shape, count }) => {
    const name = PASSERS.outlines.find(({ id }) => id === shape)?.name ?? 'something';
    return `${count > 1 ? `${count} times ` : ''}${name}`;
  });
  return [...known.map(({ name }) => name), ...shapes].join(', ');
}

/** The five outlines from the side, small and dark: a guess at a fish and no more. */
const SHAPES: Readonly<Record<OutlineId, readonly string[]>> = {
  fry: [
    '..............',
    '..iii...i.....',
    '.iiiiiiii.....',
    '..iii...i.....',
    '........iii..i',
    '.......iiiiiii',
    '........iii..i',
  ],
  fish: [
    '.....iii......',
    '...iiiiiii...i',
    '.iiiiiiiiii.ii',
    'iiiiiiiiiiiiii',
    '.iiiiiiiiii.ii',
    '...iiiiii....i',
    '....ii........',
  ],
  ribbon: [
    '...............',
    '.iii.....iii...',
    'iiiii...iiiii.i',
    '..iiiiiiii.iiii',
    '....iiiii...ii.',
    '...............',
  ],
  round: [
    '.....iiiii.....',
    '..iiiiiiiiii...',
    'iiiiiiiiiiiii..',
    'iiiiiiiiiiiiiii',
    'iiiiiiiiiiiii..',
    '..iiiiiiiiii...',
    '.....iiiii.....',
  ],
  great: [
    '........iii.......',
    '...iiiiiiiiii....i',
    '.iiiiiiiiiiiiii.ii',
    'iiiiiiiiiiiiiiiiii',
    '.iiiiiiiiiiiiii.ii',
    '...iiiiiiiii.....i',
    '......iii.........',
  ],
  skim: ['..ii.......ii.', '...iii...iii..', 'iiiiiiiiiiiiii', '...iii...iii..', '..ii.......ii.'],
};

export const shapeSprite = (shape: OutlineId): Sprite => drawnWith(SHAPES[shape], 'b');
