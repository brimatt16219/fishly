import { DISTRICTS } from './districts.ts';
import { Entry, repeated } from './entry.ts';
import type { LargePlaceData, PlacePart } from './places/types.ts';

/** The least and the most a side of a part may be, in metres: smaller ones are many draws, larger ones a long wait. */
const SIDE = { least: 15, most: 110 } as const;
/** How far past the edge of its part a thing's middle may stand, for a crown or a dock that leans out. */
const PAST = 14;

/** Large places: parts that do not lie over one another, with everything where its part says it is. */
export function checkLargePlaces(places: readonly LargePlaceData[], problems: string[]): void {
  for (const { sea, parts } of places) {
    const whole = new Entry(`Large place "${sea.id}"`, problems);
    if (parts.length < 2) whole.fail('it needs two parts at least, or it is a small place.');
    const twice = repeated(parts.map(({ id }) => id));
    if (twice) whole.fail(`two of its parts are called "${twice}".`);
    parts.forEach((part, index) => {
      const entry = new Entry(`Part "${part.id}" of "${sea.id}"`, problems);
      entry.id('id', part.id);
      const [minX, minZ, maxX, maxZ] = part.box;
      entry.range('width', maxX - minX, SIDE.least, SIDE.most);
      entry.range('depth', maxZ - minZ, SIDE.least, SIDE.most);
      for (const other of parts.slice(index + 1)) {
        const [x0, z0, x1, z1] = other.box;
        if (minX < x1 && x0 < maxX && minZ < z1 && z0 < maxZ) {
          entry.fail(`it lies over part "${other.id}".`);
        }
      }
      const { lamps = [], walkways = [], afloat = [], pools = [], land } = part;
      const out = [...part.things, ...lamps, ...walkways, ...afloat].find(
        ([, x, , z]) => away(part, x, z) > PAST,
      );
      if (out) entry.fail(`its ${out[0]} at ${out[1]}, ${out[3]} stands outside it.`);
      const corners = [...Object.values(land), ...pools.map(({ outline }) => outline)].flat();
      const past = corners.find(([x, z]) => away(part, x, z) > 0.05);
      if (past) entry.fail(`its ground reaches out of it, to ${past[0]}, ${past[1]}.`);
      // An old place at the edge has a circle of its own that the sea keeps clear.
      const isKept = ([x, z]: readonly [number, number]): boolean =>
        DISTRICTS.some(
          (one) =>
            one.of === sea.id && Math.hypot(sea.x + x - one.x, sea.z + z - one.z) <= one.radius,
        );
      if (corners.some((at) => Math.hypot(at[0], at[1]) > sea.radius && !isKept(at))) {
        entry.fail('its ground reaches past the radius of the place.');
      }
    });
  }
}

/** Metres from a spot to a part's own ground, nothing on it. */
const away = ({ box: [minX, minZ, maxX, maxZ] }: PlacePart, x: number, z: number): number =>
  Math.hypot(Math.max(minX - x, 0, x - maxX), Math.max(minZ - z, 0, z - maxZ));
