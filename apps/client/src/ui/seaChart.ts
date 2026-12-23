import type { SeaPlace, SeaRules } from '@fishly/content';
import { FONTS } from './fonts';
import { blank, disc, overlay, type Sprite } from './pixelArt';
import { drawText, measureText } from './pixelFont';

/**
 * The sea chart's picture, drawn pixel by pixel. Down on it is the way
 * Lanternquay's docks point. A place landed on is drawn as it is; one not
 * yet landed on is a ring with a question mark.
 */

/**
 * Metres of sea to a pixel of the chart, and the sea shown round the outermost places. It has to
 * fit on a phone held upright: with places farther out to the east than Stopclock it takes 8.
 */
export const METRES_PER_PIXEL = 7;
const MARGIN = 56;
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
const DEEP = 13;
const PALE = 14;
const STONE = 15;
const MIST = 16;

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
  '#1a3d56',
  '#efe6d3',
  '#c6b49c',
  '#7f7a9c',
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

/** How many metres past the edge of the deep a spot is, by the rule `WalkMap.waterAt` keeps. */
function intoDeep(sea: SeaRules, x: number, z: number): number {
  const { deep, clear } = sea.waters;
  return Math.min(
    Math.hypot(x, z) - deep,
    ...sea.places.map((place) => Math.hypot(place.x - x, place.z - z) - place.radius - clear),
  );
}

/** The cross that says where to dig. */
const CROSS = ['##...##', '###.###', '.#####.', '..###..', '.#####.', '###.###', '##...##'];

/** The chart with a cross where the player's map says to dig. */
export function withCross(sea: SeaRules, chart: Sprite, spot: { x: number; z: number }): Sprite {
  const picture: Sprite = { ...chart, cells: chart.cells.slice() };
  const at = onChart(chartFrame(sea), spot.x, spot.z);
  const cross = blank(9, 9);
  for (let y = 0; y < 9; y++) {
    for (let x = 0; x < 9; x++) {
      const on = (dx: number, dy: number) => CROSS[y - 1 + dy]?.[x - 1 + dx] === '#';
      if (on(0, 0)) cross.cells[y * 9 + x] = RED;
      else if (on(1, 0) || on(-1, 0) || on(0, 1) || on(0, -1)) cross.cells[y * 9 + x] = INK;
    }
  }
  overlay(picture, cross, at.x - 4, at.y - 4);
  return picture;
}

/** The Dawdler from above, its head to the right: a shell, two claws and its legs. */
const WALKER = ['..k.k.kk.', '.kvvvkRk.', 'kvggvvrrk', 'kvggvvrrk', '.kvvvkRk.', '..k.k.kk.'];
const WALKER_COLORS: Readonly<Record<string, number>> = {
  k: INK,
  v: MIST,
  g: GRASS,
  r: GOLD,
  R: RED,
};

/** The chart with the place that walks where it is now, its head the way it goes. */
export function withWalker(
  sea: SeaRules,
  chart: Sprite,
  spot: { x: number; z: number; facing: number },
  name: string,
): Sprite {
  const picture: Sprite = { ...chart, cells: chart.cells.slice() };
  const at = onChart(chartFrame(sea), spot.x, spot.z);
  const wide = WALKER[0]?.length ?? 0;
  // Two drawings do: it goes to the right of the chart or to the left.
  const left = Math.sin(spot.facing) < 0;
  WALKER.forEach((row, y) => {
    for (let x = 0; x < wide; x++) {
      const colour = WALKER_COLORS[row[left ? wide - 1 - x : x] ?? '.'];
      const [cellX, cellY] = [at.x - 4 + x, at.y - 3 + y];
      if (colour === undefined || cellX < 0 || cellY < 0) continue;
      if (cellX >= picture.width || cellY >= picture.height) continue;
      picture.cells[cellY * picture.width + cellX] = colour;
    }
  });
  label(picture, name, at.x, at.y + 6, PAPER);
  return picture;
}

/** Raftmarket from above: three awnings on a square of boards. */
const RAFTS = ['kkkkkkkkk', 'kRRbBBbYk', 'kRRbBBbYk', 'kbbbbbbbk', 'kbbbbbbbk', 'kkkkkkkkk'];
const RAFT_COLORS: Readonly<Record<string, number>> = {
  k: INK,
  b: SAND,
  R: RED,
  B: SHALLOW,
  Y: GOLD,
};

/** The chart with the rafts where they are tied up now. */
export function withRafts(
  sea: SeaRules,
  chart: Sprite,
  spot: { x: number; z: number },
  name: string,
): Sprite {
  const picture: Sprite = { ...chart, cells: chart.cells.slice() };
  const at = onChart(chartFrame(sea), spot.x, spot.z);
  RAFTS.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const [cellX, cellY] = [at.x - 4 + x, at.y - 3 + y];
      if (cellX < 0 || cellY < 0 || cellX >= picture.width || cellY >= picture.height) continue;
      picture.cells[cellY * picture.width + cellX] = RAFT_COLORS[row[x] ?? 'k'] ?? INK;
    }
  });
  // Under them, or over them where the chart ends there.
  const under = at.y + 5 + NAME_HIGH < picture.height;
  label(picture, name, at.x, under ? at.y + 5 : at.y - 5 - NAME_HIGH, GOLD);
  return picture;
}

/** Buoys nearer than this many pixels of the chart are one mark on it. */
const TOGETHER = 9;
/** A buoy, its flag up over a trap with something in it. */
const BUOY = ['..#..', '..#..', '.###.', '#####', '.###.'];
const BUOY_UP = ['..##.', '..###', '..#..', '.###.', '#####', '.###.'];

/** The chart with a buoy where each of the player's traps lies, and how full it is beside it. */
export function withBuoys(
  sea: SeaRules,
  chart: Sprite,
  traps: readonly { x: number; z: number; fish: number; holds: number }[],
): Sprite {
  if (traps.length === 0) return chart;
  const picture: Sprite = { ...chart, cells: chart.cells.slice() };
  // Those along one dock are one mark: the chart is far smaller than the ways between them.
  const marks: { x: number; y: number; fish: number; holds: number }[] = [];
  for (const { x, z, fish, holds } of traps) {
    const at = onChart(chartFrame(sea), x, z);
    const near = marks.find((mark) => Math.hypot(mark.x - at.x, mark.y - at.y) < TOGETHER);
    if (near) {
      near.fish += fish;
      near.holds += holds;
    } else marks.push({ ...at, fish, holds });
  }
  for (const { fish, holds, ...at } of marks) {
    const rows = fish > 0 ? BUOY_UP : BUOY;
    const left = at.x - 2;
    const top = at.y - rows.length + 1;
    for (let row = -1; row <= rows.length; row++) {
      for (let col = -1; col <= 5; col++) {
        const on = (dx: number, dy: number) => rows[row + dy]?.[col + dx] === '#';
        const cell = (top + row) * picture.width + left + col;
        if (left + col < 0 || left + col >= picture.width || top + row < 0) continue;
        if (on(0, 0)) picture.cells[cell] = RED;
        else if (on(1, 0) || on(-1, 0) || on(0, 1) || on(0, -1)) picture.cells[cell] = INK;
      }
    }
    label(picture, `${fish}/${holds}`, at.x + 14, at.y - 8, PAPER);
  }
  return picture;
}

function landColour(names: readonly string[]): number {
  const has = (word: string) => names.some((name) => name === word || name.endsWith(`:${word}`));
  // The stone hand, and the ring of the Snuffed Light.
  const ofStone = names.some((name) => /:(palm|core|stone\d)$/.test(name));
  if (has('cliff') || has('rock') || ofStone) return ROCK;
  // The steps of Coral Steps, turn about, so that the stair shows.
  if (has('summit') || has('step2')) return PALE;
  if (has('step3') || has('step1')) return STONE;
  if (has('terrace')) return HIGH;
  if (has('lawn')) return GRASS;
  return SAND;
}

/** A bank of mist: ragged bands of it, thinner towards the edge. Nothing says what is in it. */
function mistBank(picture: Sprite, middle: { x: number; y: number }, reach: number): void {
  for (let y = -reach; y <= reach; y++) {
    for (let x = -reach; x <= reach; x++) {
      const [atX, atY] = [middle.x + x, middle.y + y];
      if (atX < 0 || atY < 0 || atX >= picture.width || atY >= picture.height) continue;
      const far = Math.hypot(x, y * 1.35) + ((atY * 7) % 5) - 2;
      const solid = far < reach * 0.72;
      if (solid ? (atY + (atX >> 3)) % 4 !== 3 : far < reach && (atX + atY) % 2 === 0) {
        picture.cells[atY * picture.width + atX] = MIST;
      }
    }
  }
}

/**
 * The water, the land and the names. The player's own mark is laid over it.
 * `hidden` are places the player has not heard of, which are only a bank of mist.
 */
export function drawChart(
  sea: SeaRules,
  visited: readonly string[],
  landAt: (x: number, z: number) => readonly string[],
  hidden: readonly string[] = [],
): Sprite {
  const frame = chartFrame(sea);
  const picture = blank(frame.width, frame.height);
  picture.cells.fill(SEA);
  const { width, height, cells } = picture;
  // The deep is darker, its edge broken up as a tint is in pixel art.
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const far = intoDeep(
        sea,
        frame.x + (x + 0.5) * METRES_PER_PIXEL,
        frame.z + (y + 0.5) * METRES_PER_PIXEL,
      );
      if (far > 3 * METRES_PER_PIXEL || (far > 0 && (x + y) % 2 === 0)) cells[y * width + x] = DEEP;
    }
  }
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
    if (hidden.includes(place.id)) {
      mistBank(picture, middle, Math.round((place.radius * 1.5) / METRES_PER_PIXEL));
      continue;
    }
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
  // Those the player has been to first: where there is no room for a name it is left
  // out, and the list under the chart has it.
  const known = sea.places.filter(({ id }) => !hidden.includes(id));
  const marks = [true, false].flatMap((been) =>
    known
      .filter(({ id }) => visited.includes(id) === been)
      .map((place) => {
        const { x, y } = onChart(frame, place.x, place.z);
        const bottom = lowest.get(place.id) ?? y + 5;
        return { name: chartName(sea, place), x, y, half: bottom - y, been };
      }),
  );
  const spots = nameSpots(marks, width, height);
  marks.forEach(({ name, been }, i) => {
    const spot = spots[i];
    if (spot) label(picture, name, spot.x, spot.y, been ? PAPER : FAINT);
  });
  // In the dark water between the two southern places.
  label(picture, 'The Deep', Math.round(width * 0.46), height - 22, FAINT);
  return picture;
}

/** What the chart writes by a place. There is no room for Lanternquay's whole name among all that lies round it. */
export const chartName = (sea: SeaRules, place: SeaPlace): string =>
  place === sea.places[0] ? 'Home' : place.name;

/** How high a name is, with the dark edge round it. */
const NAME_HIGH = 9;

/**
 * Where the name of each place goes, middle and top: under it, over it or to
 * one side, wherever it covers neither another place nor a name before it. Nothing
 * for one that has no room.
 */
export function nameSpots(
  marks: readonly { name: string; x: number; y: number; half: number }[],
  width: number,
  height: number,
): ({ x: number; y: number; wide: number } | undefined)[] {
  const font = FONTS.find((entry) => entry.name === 'Narrow') ?? FONTS[0];
  type Box = readonly [left: number, top: number, right: number, bottom: number];
  const places = marks.map(
    ({ x, y, half }): Box => [x - half, y - half, x + half + 1, y + half + 1],
  );
  const taken: Box[] = [];
  const meets = (a: Box, b: Box): boolean =>
    a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  return marks.map(({ name, x, y, half }, index) => {
    const wide = (font ? measureText(font, name) : 0) + 2;
    const aside = half + 3 + wide / 2;
    const within = (at: number): number =>
      Math.max(1 + wide / 2, Math.min(width - 1 - wide / 2, at));
    for (const [atX, atY] of [
      [within(x), y + half + 4],
      [within(x), y - half - NAME_HIGH - 1],
      [x + aside, y - 4],
      [x - aside, y - 4],
      [within(x), y + half + 9],
      // Over the foot of its own place, where all round it is full, as it is round home.
      [within(x), y + half - NAME_HIGH + 2],
    ] as const) {
      const box: Box = [atX - wide / 2, atY - 1, atX + wide / 2, atY - 1 + NAME_HIGH];
      if (box[0] < 0 || box[2] > width || box[1] < 0 || box[3] > height) continue;
      if (places.some((place, other) => other !== index && meets(box, place))) continue;
      if (taken.some((other) => meets(box, other))) continue;
      taken.push(box);
      return { x: Math.round(atX), y: Math.round(atY), wide };
    }
    return undefined;
  });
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
