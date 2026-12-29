import { CHART_COLORS } from '../ui/seaChart';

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

export const MAP_COLORS: readonly string[] = [...CHART_COLORS, ...Object.values(MORE)];

const names = Object.keys(MORE) as MoreColour[];
/** The number of a colour. */
export const colour = (name: MoreColour): number => CHART_COLORS.length + names.indexOf(name);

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
