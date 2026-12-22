import type { SeaPlace, SeaRules } from '@fishly/content';
import { FONTS } from './fonts';
import { blank, disc, overlay, type Sprite } from './pixelArt';
import { drawText, measureText } from './pixelFont';

/**
 * The sea chart's picture, drawn pixel by pixel. Down on it is the way
 * Lanternquay's docks point. A place landed on is drawn as it is; one not
 * yet landed on is a ring with a question mark.
 */

/** Metres of sea to a pixel of the chart, and the sea shown round the outermost places. */
export const METRES_PER_PIXEL = 4.1;
const MARGIN = 62;
/** Metres from a shore that the shallows are drawn. */
const SHALLOWS = 9;

const INK = 1;
const SEA = 2;
const WAVE = 3;
const SHALLOW = 4;
const SAND = 5;
const GRASS = 6;
const ROCK = 7;
const HIGH = 8;
const PAPER = 9;
const FAINT = 10;
const GOLD = 11;
const RED = 12;

export const CHART_COLORS: readonly string[] = [
  '',
  '#10202b',
  '#24506b',
  '#2f6480',
  '#5aa0a4',
  '#f0d28a',
  '#5fae4e',
  '#9a9d9f',
  '#3f8a46',
  '#f4ead0',
  '#93a7b8',
  '#ffd84a',
  '#e8604c',
];

export interface ChartFrame {
  /** The corner of the sea at the picture's top left, in metres. */
  x: number;
  z: number;
  width: number;
  height: number;
}

/** The part of the sea drawn: every place, with some water round them. */
export function chartFrame(sea: SeaRules): ChartFrame {
  const low = (of: (place: SeaPlace) => number) =>
    Math.min(...sea.places.map((place) => of(place) - place.radius)) - MARGIN;
  const high = (of: (place: SeaPlace) => number) =>
    Math.max(...sea.places.map((place) => of(place) + place.radius)) + MARGIN;
  const x = low((place) => place.x);
  const z = low((place) => place.z);
  return {
    x,
    z,
    width: Math.ceil((high((place) => place.x) - x) / METRES_PER_PIXEL),
    height: Math.ceil((high((place) => place.z) - z) / METRES_PER_PIXEL),
  };
}

/** The chart's pixel over a spot in the sea. */
export const onChart = (frame: ChartFrame, x: number, z: number): { x: number; y: number } => ({
  x: Math.round((x - frame.x) / METRES_PER_PIXEL - 0.5),
  y: Math.round((z - frame.z) / METRES_PER_PIXEL - 0.5),
});

function landColour(names: readonly string[]): number {
  const has = (word: string) => names.some((name) => name === word || name.endsWith(`:${word}`));
  if (has('cliff') || has('rock')) return ROCK;
  if (has('terrace')) return HIGH;
  if (has('lawn')) return GRASS;
  return SAND;
}

/** The water, the land and the names. The player's own mark is laid over it. */
export function drawChart(
  sea: SeaRules,
  visited: readonly string[],
  landAt: (x: number, z: number) => readonly string[],
): Sprite {
  const frame = chartFrame(sea);
  const picture = blank(frame.width, frame.height);
  picture.cells.fill(SEA);
  const { width, height, cells } = picture;
  // Small waves, set out evenly with every other row moved along.
  for (let y = 5; y < height; y += 11) {
    for (let x = (y % 2) * 9 + 4; x + 3 < width; x += 18) {
      cells[y * width + x] = WAVE;
      cells[y * width + x + 1] = WAVE;
      cells[(y - 1) * width + x + 2] = WAVE;
    }
  }
  /** The lowest row drawn for each place, which its name goes under. */
  const lowest = new Map<string, number>();
  for (const place of sea.places) {
    const middle = onChart(frame, place.x, place.z);
    if (!visited.includes(place.id)) {
      const ring = disc(11, SEA, FAINT);
      overlay(picture, ring, middle.x - 5, middle.y - 5);
      const [font] = FONTS;
      if (font) drawText(picture, font, '?', middle.x - 2, middle.y - 3, FAINT);
      continue;
    }
    const reach = Math.ceil((place.radius + SHALLOWS) / METRES_PER_PIXEL) + 1;
    for (let y = Math.max(0, middle.y - reach); y <= Math.min(height - 1, middle.y + reach); y++) {
      for (let x = Math.max(0, middle.x - reach); x <= Math.min(width - 1, middle.x + reach); x++) {
        const atX = frame.x + (x + 0.5) * METRES_PER_PIXEL;
        const atZ = frame.z + (y + 0.5) * METRES_PER_PIXEL;
        const land = landAt(atX, atZ);
        if (land.length > 0) {
          lowest.set(place.id, y);
          cells[y * width + x] = landColour(land);
          continue;
        }
        const near = [0, 1, 2, 3, 4, 5, 6, 7].some((eighth) => {
          const turn = (eighth * Math.PI) / 4;
          return (
            landAt(atX + Math.sin(turn) * SHALLOWS, atZ + Math.cos(turn) * SHALLOWS).length > 0
          );
        });
        if (near) cells[y * width + x] = SHALLOW;
      }
    }
  }
  for (const place of sea.places) {
    const been = visited.includes(place.id);
    const middle = onChart(frame, place.x, place.z);
    const top = (lowest.get(place.id) ?? middle.y + 5) + 5;
    label(picture, place.name, middle.x, top, been ? PAPER : FAINT);
  }
  return picture;
}

/** A name in the narrow font with a dark edge, kept inside the picture. */
function label(picture: Sprite, text: string, middle: number, top: number, colour: number): void {
  const font = FONTS.find((entry) => entry.name === 'Narrow') ?? FONTS[0];
  if (!font) return;
  const wide = measureText(font, text);
  const x = Math.max(2, Math.min(picture.width - wide - 2, Math.round(middle - wide / 2)));
  const y = Math.min(picture.height - 10, top);
  for (const [dx, dy] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ] as const) {
    drawText(picture, font, text, x + dx, y + dy, INK);
  }
  drawText(picture, font, text, x, y, colour);
}

/** The arrowhead for each eighth of a turn from down, going round by the right. */
const HEADS: readonly (readonly string[])[] = [
  ['#...#', '##.##', '.###.', '.###.', '..#..'],
  ['.##..', '..##.', '#.###', '#####', '.####'],
];

/** An arrowhead pointing an eighth of a turn, made by turning the two that are drawn. */
export function arrowhead(eighth: number): Sprite {
  const turns = Math.floor((((eighth % 8) + 8) % 8) / 2);
  const rows = HEADS[(((eighth % 8) + 8) % 8) % 2] ?? [];
  const sprite = blank(5, 5);
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 5; x++) {
      if (rows[y]?.[x] !== '#') continue;
      let at = { x: x - 2, y: y - 2 };
      // A quarter turn from down (0, 1) to the right (1, 0).
      for (let i = 0; i < turns; i++) at = { x: at.y, y: -at.x };
      sprite.cells[(at.y + 2) * 5 + at.x + 2] = GOLD;
    }
  }
  return sprite;
}

/**
 * The chart with the player on it. `facing` is 0 towards +z and a quarter
 * turn to +x. A player beyond the edge is shown on it.
 */
export function withPlayer(
  sea: SeaRules,
  chart: Sprite,
  player: { x: number; z: number; facing: number },
): Sprite {
  const picture: Sprite = { ...chart, cells: chart.cells.slice() };
  const at = onChart(chartFrame(sea), player.x, player.z);
  const x = Math.max(4, Math.min(chart.width - 5, at.x));
  const y = Math.max(4, Math.min(chart.height - 5, at.y));
  overlay(picture, disc(9, INK, RED), x - 4, y - 4);
  overlay(picture, arrowhead(Math.round(player.facing / (Math.PI / 4))), x - 2, y - 2);
  return picture;
}
