import type { Season } from '@fishly/content';
import { LONGWHILE_AT } from '@fishly/content/lanternquay';
import seasonPaint from '../longwhile/seasonPaint.json' with { type: 'json' };
import { PALETTE, type Paint } from '../models/palette';
import { CHART_COLORS } from '../ui/seaChart';
import grounds from './grounds.json' with { type: 'json' };

/**
 * The colours of the maps by number: those of the sea chart as they are, and after them what only
 * an island from near by has. One list, so that both are painted in the same way.
 */
const MORE = {
  path: '#d9c79c',
  board: '#b07c48',
  boardEdge: '#6a4526',
  crown: '#3f8a46',
  crownEdge: '#2a6434',
  roofRed: '#d05a44',
  roofBlue: '#4a7aa0',
  roofBrown: '#a8764a',
  roofDark: '#5a6270',
  roofViolet: '#7a5a8a',
  roofGreen: '#6f9a5a',
  roofPale: '#e6dcc6',
  roofGold: '#d8a848',
  roofRose: '#c86a9a',
  roofIce: '#bcd4e2',
  boulder: '#b9bcbe',
  navy: '#1c2a3a',
  friend: '#86d67c',
  cyan: '#8ff0ff',
  tackle: '#a9bcc8',
  wood: '#8a5f3a',
  rose: '#f09ab0',
} as const;

export type MoreColour = keyof typeof MORE;

/** The height, the colour and the square metres of each level of a model of ground (`tools/models/roofs.mjs`). */
type Level = readonly [y: number, hex: string, covers: number];
const GROUNDS = grounds as unknown as Readonly<Record<string, readonly Level[]>>;
const GROUND_COLORS = [
  ...new Set(
    Object.values(GROUNDS)
      .flat()
      .map(([, hex]) => `#${hex}`),
  ),
];

/**
 * Longwhile is painted for the spring, all of it (`longwhile/SeasonPaint.ts`). What its ground and its
 * leaves are in the other three quarters, while nobody has pulled the lever: that is what a map shows.
 */
type InSeason = Record<Exclude<Season, 'spring'>, string>;
const paintOf = (name: string): string =>
  `#${PALETTE[name as Paint].toString(16).padStart(6, '0')}`;
const GROUND_ROLES = ['whileTurf', 'whileSand', 'whileLeaf'] as const;
const SEASONS_OF = new Map(
  GROUND_ROLES.map((role) => {
    const { summer, autumn, winter }: InSeason = seasonPaint[role];
    const hexes = { summer: paintOf(summer), autumn: paintOf(autumn), winter: paintOf(winter) };
    return [paintOf(role), { spring: paintOf(role), ...hexes }] as const;
  }),
);
const SEASON_COLORS = [...new Set([...SEASONS_OF.values()].flatMap((one) => Object.values(one)))];

export const MAP_COLORS: readonly string[] = [
  ...CHART_COLORS,
  ...Object.values(MORE),
  ...GROUND_COLORS,
  ...SEASON_COLORS,
];

/** The season of a spot of Longwhile on every map. */
const mapSeason = (x: number, z: number): Season =>
  z >= LONGWHILE_AT.z
    ? x >= LONGWHILE_AT.x
      ? 'summer'
      : 'autumn'
    : x >= LONGWHILE_AT.x
      ? 'spring'
      : 'winter';
/** A colour of its ground at a spot, in the season there. Any other colour is as it was. */
export function inSeason(fill: number, x: number, z: number): number {
  const seasons = SEASONS_OF.get(MAP_COLORS[fill] ?? '');
  return seasons ? MAP_COLORS.indexOf(seasons[mapSeason(x, z)]) : fill;
}
/** The colour of a crown there. */
export const leafAt = (x: number, z: number): number =>
  inSeason(MAP_COLORS.indexOf(paintOf('whileLeaf')), x, z);

const names = Object.keys(MORE) as MoreColour[];
/** The number of a colour. */
export const colour = (name: MoreColour): number => CHART_COLORS.length + names.indexOf(name);

/** Ground counts for a height that is no farther from it than this, in metres: outlines lie a little over their models. */
const NEAR = 0.2;

/**
 * The colour that a model of ground has at a height, if it has any ground there: of ways and
 * patches that lie on it, and of what is a step lower, the largest counts. `not` are heights that
 * it has other outlines for: without `y`, it is the largest ground at none of these.
 */
export function groundColour(
  model: string,
  { y, not = [] }: { y?: number; not?: readonly number[] },
): number | undefined {
  const isAt = ([level]: Level, height: number): boolean => Math.abs(level - height) <= NEAR;
  const [best] = (GROUNDS[model] ?? [])
    .filter((level) => (y === undefined ? !not.some((one) => isAt(level, one)) : isAt(level, y)))
    .sort((one, other) => other[2] - one[2]);
  return best && CHART_COLORS.length + names.length + GROUND_COLORS.indexOf(`#${best[1]}`);
}

const ROOFS = names.filter((name) => name.startsWith('roof'));
const partsOf = (hex: string): [number, number, number] => {
  const value = Number.parseInt(hex, 16);
  return [value >> 16, (value >> 8) & 255, value & 255];
};

/** The one of the few roof colours of a map that is nearest to a colour, given as six digits. */
export function roofColour(hex: string): number {
  const [red, green, blue] = partsOf(hex);
  const far = (name: MoreColour): number => {
    const [r, g, b] = partsOf(MORE[name].slice(1));
    return 2 * (r - red) ** 2 + 4 * (g - green) ** 2 + 3 * (b - blue) ** 2;
  };
  const [best = 'roofRed'] = [...ROOFS].sort((a, b) => far(a) - far(b));
  return colour(best);
}

/** The colours as they lie in a picture's memory, the lowest byte first. */
const INKS = Uint32Array.from(MAP_COLORS, (hex) => {
  if (!hex) return 0;
  const [red, green, blue] = partsOf(hex.slice(1));
  return ((255 << 24) | (blue << 16) | (green << 8) | red) >>> 0;
});

/** Paints a whole picture at once, a pixel of the canvas to each of its own: the style sheet makes them larger. */
export function paintAll(
  context: CanvasRenderingContext2D,
  image: ImageData,
  cells: Uint8Array,
): void {
  const pixels = new Uint32Array(image.data.buffer);
  for (let i = 0; i < cells.length; i++) pixels[i] = INKS[cells[i] ?? 0] ?? 0;
  context.putImageData(image, 0, 0);
}
