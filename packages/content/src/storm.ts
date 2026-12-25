import { onCrown, outlineOnCrown } from './places/stormcrown/at.ts';
import { EYE } from './places/stormcrown/eye.ts';
import { WAVE_BELL } from './places/stormcrown/harbour.ts';
import { GLASS_TREES, SPLINTERS } from './places/stormcrown/kiln.ts';
import { LEVEL, POINT_KINDS, SHAPE } from './places/stormcrown/shape.ts';
import type { StormRules } from './stormTypes.ts';

const HIGH_STEPS: readonly string[] = ['four', 'five'];
const { a, b } = SHAPE;

/**
 * The storm of the Stormcrown Isles: seven waves to a set, and the seventh
 * comes over the Terraces; half way between two of them lightning finds a tree
 * on the Kiln Isle. Fourteen sets make a day, so one takes 103 seconds.
 */
export const STORM: StormRules = {
  place: 'stormcrown-isles',
  area: 'stormcrown-isles',
  clock: { every: 24 / 14, count: 7, holds: 50 / 60, strikes: 0.5, wakes: 1 },
  basins: SHAPE.basins.map(({ id, x, z, y, step, outline }) => ({
    id,
    ...onCrown(x, z),
    y,
    outline: outlineOnCrown(outline),
    high: HIGH_STEPS.includes(step),
  })),
  brights: 4,
  reaches: [
    { outline: outlineOnCrown(a.one), y: LEVEL.one, high: false },
    { outline: outlineOnCrown(a.two), y: LEVEL.two, high: false },
    { outline: outlineOnCrown(a.three), y: LEVEL.three, high: false },
    { outline: outlineOnCrown(b.three), y: LEVEL.three, high: false },
    { outline: outlineOnCrown(a.four), y: LEVEL.four, high: true },
    { outline: outlineOnCrown(b.four), y: LEVEL.four, high: true },
    { outline: outlineOnCrown(b.five), y: LEVEL.five, high: true },
  ],
  gear: 'oilskins',
  to: [onCrown(-26, 152), onCrown(-24.6, 153), onCrown(-27.4, 153), onCrown(-26, 154.4)],
  bell: { ...onCrown(WAVE_BELL.x, WAVE_BELL.z), y: WAVE_BELL.y, reach: 2.6, within: 3 },
  dry: 6,
  trees: GLASS_TREES.map(([x, z]) => ({ ...onCrown(x, z), y: LEVEL.kiln })),
  near: 6,
  splinters: SPLINTERS.map(([x, z]) => ({ ...onCrown(x, z), y: LEVEL.strand })),
  reach: 1.8,
  eye: { ...onCrown(EYE.x, EYE.z), radius: EYE.radius },
  points: SHAPE.points.map(([x = 0, z = 0, turn = 0], i) => ({
    ...onCrown(x, z),
    turn,
    variant: POINT_KINDS[i] ?? 0,
  })),
};

/** The pool on the Kiln Isle that lightning wakes. */
export const GLASS_POOL = {
  ...onCrown(SHAPE.glassPool.x, SHAPE.glassPool.z),
  y: SHAPE.glassPool.y,
  outline: outlineOnCrown(SHAPE.glassPool.outline),
};
