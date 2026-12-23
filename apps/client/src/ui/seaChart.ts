import type { SeaPlace, SeaRules } from '@fishly/content';
import { FONTS } from './fonts';
import { blank, disc, overlay, type Sprite } from './pixelArt';
import { drawText, measureText } from './pixelFont';

/**
 * The sea chart's picture, drawn pixel by pixel. Down on it is the way
 * Lanternquay's docks point. A place landed on is drawn as it is; one not
 * yet landed on is a ring with a question mark.
 */

/** The most pixels the whole chart may be, so that it fits on a phone held upright at two to one of its own. */
const MOST_WIDE = 170;
const MOST_HIGH = 190;
/** Metres of sea to a pixel for the part of it round the player, and how large that part is, in pixels. */
const NEAR_METRES = 4;
const NEAR_WIDE = 164;
const NEAR_HIGH = 140;
const MARGIN = 62;
/**
 * With more metres than this to a pixel the whole sea holds more places than
 * there is room to name. Only those at least so large are named then, and the
 * rest are small marks: the part round the player, at the press of a button,
 * has every name.
 */
const FAR_METRES = 10;
const LARGE = 60;
/** Whether some places have a mark and no name on a chart this coarse. */
export const leavesOut = (frame: ChartFrame): boolean => frame.metres > FAR_METRES;
const isMinor = (frame: ChartFrame, { id, radius }: SeaPlace): boolean =>
  leavesOut(frame) && radius < LARGE && id !== HOME;
/** Where everybody sets out from, and what they look for first. */
const HOME = 'lanternquay';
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
const ASH = 17;
const CINDER = 18;
const LAVA = 19;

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
  '#8a7468',
  '#4a505c',
  '#f79a3e',
];

export interface ChartFrame {
  /** The corner of the sea at the picture's top left, in metres. */
  x: number;
  z: number;
  width: number;
  height: number;
  /** Metres to a pixel. */
  metres: number;
}

/** The part of the sea drawn: every place, with some water round them. */
export function chartFrame(sea: SeaRules): ChartFrame {
  const low = (of: (place: SeaPlace) => number) =>
    Math.min(...sea.places.map((place) => of(place) - place.radius)) - MARGIN;
  const high = (of: (place: SeaPlace) => number) =>
    Math.max(...sea.places.map((place) => of(place) + place.radius)) + MARGIN;
  const x = low((place) => place.x);
  const z = low((place) => place.z);
  const [wide, tall] = [high((place) => place.x) - x, high((place) => place.z) - z];
  // The sea grows with every place, and the chart gets coarser rather than larger.
  const metres = Math.max(NEAR_METRES, Math.ceil(Math.max(wide / MOST_WIDE, tall / MOST_HIGH)));
  return { x, z, width: Math.ceil(wide / metres), height: Math.ceil(tall / metres), metres };
}

/**
 * The sea round a player, twice as large. It stays as it is until they have
 * gone a third of the way to its edge, so that it is not drawn again at every step.
 */
export function nearFrame(at: { x: number; z: number }, before?: ChartFrame): ChartFrame {
  const [wide, high] = [NEAR_WIDE * NEAR_METRES, NEAR_HIGH * NEAR_METRES];
  if (
    before?.metres === NEAR_METRES &&
    Math.abs(at.x - before.x - wide / 2) < wide / 6 &&
    Math.abs(at.z - before.z - high / 2) < high / 6
  ) {
    return before;
  }
  return {
    x: Math.round(at.x - wide / 2),
    z: Math.round(at.z - high / 2),
    width: NEAR_WIDE,
    height: NEAR_HIGH,
    metres: NEAR_METRES,
  };
}

/** The chart's pixel over a spot in the sea. */
export const onChart = (frame: ChartFrame, x: number, z: number): { x: number; y: number } => ({
  x: Math.round((x - frame.x) / frame.metres - 0.5),
  y: Math.round((z - frame.z) / frame.metres - 0.5),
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
export function withCross(
  frame: ChartFrame,
  chart: Sprite,
  spot: { x: number; z: number },
): Sprite {
  const picture: Sprite = { ...chart, cells: chart.cells.slice() };
  const at = onChart(frame, spot.x, spot.z);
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

/** The chart with the place that walks where it is now, its head the way it goes. No name goes with it, which would run over the others. */
export function withWalker(
  frame: ChartFrame,
  chart: Sprite,
  spot: { x: number; z: number; facing: number },
): Sprite {
  const picture: Sprite = { ...chart, cells: chart.cells.slice() };
  const at = onChart(frame, spot.x, spot.z);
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
  return picture;
}

/** A great fish that has come by: nobody has drawn it, so it is a splash with a question in it. */
const VISITOR = [
  '.kkkkkkk.',
  'kGGGGGGGk',
  'kGGkkkGGk',
  'kGGGGkGGk',
  'kGGGkGGGk',
  'kGGGGGGGk',
  'kGGGkGGGk',
  'kGGGGGGGk',
  '.kkkkkkk.',
];

export function withVisitors(
  frame: ChartFrame,
  chart: Sprite,
  spots: readonly { x: number; z: number }[],
): Sprite {
  if (spots.length === 0) return chart;
  const picture: Sprite = { ...chart, cells: chart.cells.slice() };
  for (const spot of spots) {
    const at = onChart(frame, spot.x, spot.z);
    VISITOR.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const mark = row[x];
        const [cellX, cellY] = [at.x - 4 + x, at.y - 4 + y];
        if (mark === '.' || cellX < 0 || cellY < 0) continue;
        if (cellX >= picture.width || cellY >= picture.height) continue;
        picture.cells[cellY * picture.width + cellX] = mark === 'k' ? INK : GOLD;
      }
    });
  }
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

/** The chart with the rafts where they are tied up now. As with the Dawdler, no name goes with them. */
export function withRafts(
  frame: ChartFrame,
  chart: Sprite,
  spot: { x: number; z: number },
): Sprite {
  const picture: Sprite = { ...chart, cells: chart.cells.slice() };
  const at = onChart(frame, spot.x, spot.z);
  RAFTS.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const [cellX, cellY] = [at.x - 4 + x, at.y - 3 + y];
      if (cellX < 0 || cellY < 0 || cellX >= picture.width || cellY >= picture.height) continue;
      picture.cells[cellY * picture.width + cellX] = RAFT_COLORS[row[x] ?? 'k'] ?? INK;
    }
  });
  return picture;
}

/** Buoys nearer than this many pixels of the chart are one mark on it. */
const TOGETHER = 9;
/** A buoy, its flag up over a trap with something in it. */
const BUOY = ['..#..', '..#..', '.###.', '#####', '.###.'];
const BUOY_UP = ['..##.', '..###', '..#..', '.###.', '#####', '.###.'];

/** The chart with a buoy where each of the player's traps lies, and how full it is beside it. */
export function withBuoys(
  frame: ChartFrame,
  chart: Sprite,
  traps: readonly { x: number; z: number; fish: number; holds: number }[],
): Sprite {
  if (traps.length === 0) return chart;
  const picture: Sprite = { ...chart, cells: chart.cells.slice() };
  // Those along one dock are one mark: the chart is far smaller than the ways between them.
  const marks: { x: number; y: number; fish: number; holds: number }[] = [];
  for (const { x, z, fish, holds } of traps) {
    const at = onChart(frame, x, z);
    if (at.x < 0 || at.y < 0 || at.x >= chart.width || at.y >= chart.height) continue;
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
  // The giant of Emberjaw: his face, the black shore under his chin, and his open mouth.
  if (has('lava')) return LAVA;
  if (has('face') || has('jaw')) return ASH;
  if (has('shore')) return CINDER;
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
  frame: ChartFrame = chartFrame(sea),
): Sprite {
  const { metres } = frame;
  const picture = blank(frame.width, frame.height);
  picture.cells.fill(SEA);
  const { width, height, cells } = picture;
  // The deep is darker, its edge broken up as a tint is in pixel art.
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const far = intoDeep(sea, frame.x + (x + 0.5) * metres, frame.z + (y + 0.5) * metres);
      if (far > 3 * metres || (far > 0 && (x + y) % 2 === 0)) cells[y * width + x] = DEEP;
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
    const far = place.radius / metres + 6;
    if (middle.x < -far || middle.y < -far || middle.x > width + far || middle.y > height + far) {
      continue;
    }
    if (hidden.includes(place.id)) {
      mistBank(picture, middle, Math.round((place.radius * 1.5) / metres));
      continue;
    }
    if (isMinor(frame, place)) {
      const been = visited.includes(place.id);
      const land = been ? landColour(landAt(place.x, place.z)) : SEA;
      overlay(
        picture,
        been ? disc(5, land, SHALLOW) : disc(5, SEA, FAINT),
        middle.x - 2,
        middle.y - 2,
      );
      continue;
    }
    if (!visited.includes(place.id)) {
      const ring = disc(11, SEA, FAINT);
      overlay(picture, ring, middle.x - 5, middle.y - 5);
      const [font] = FONTS;
      if (font) drawText(picture, font, '?', middle.x - 2, middle.y - 3, FAINT);
      continue;
    }
    const reach = Math.ceil((place.radius + SHALLOWS) / metres) + 1;
    for (let y = Math.max(0, middle.y - reach); y <= Math.min(height - 1, middle.y + reach); y++) {
      for (let x = Math.max(0, middle.x - reach); x <= Math.min(width - 1, middle.x + reach); x++) {
        const atX = frame.x + (x + 0.5) * metres;
        const atZ = frame.z + (y + 0.5) * metres;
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
    // A place of decks alone has no land to draw.
    if (!lowest.has(place.id)) overlay(picture, DECKS, middle.x - 3, middle.y - 2);
  }
  const marks = chartMarks(sea, frame, hidden, lowest);
  nameSpots(marks, width, height).forEach(({ text, x, y }, i) => {
    const id = marks[i]?.id;
    label(picture, text, x, y, id && visited.includes(id) ? PAPER : FAINT);
  });
  return picture;
}

/** A place with a name to write, `half` its height or width from the middle. */
interface Mark {
  id: string;
  name: string;
  /** What is written across it when its name has no room. */
  short?: string;
  x: number;
  y: number;
  half: number;
}

/** The places as they are named: the largest first, which are what players find their way by. */
function chartMarks(
  sea: SeaRules,
  frame: ChartFrame,
  hidden: readonly string[],
  lowest: ReadonlyMap<string, number> = new Map(),
): Mark[] {
  return (
    sea.places
      .filter((place) => !hidden.includes(place.id) && !isMinor(frame, place))
      // Home before all, which everybody finds their way by.
      .sort((a, b) => Number(b.id === HOME) - Number(a.id === HOME) || b.radius - a.radius)
      .map(({ id, name, x, z, radius }) => {
        const at = onChart(frame, x, z);
        const half = Math.max(5, Math.round(radius / frame.metres));
        return {
          id,
          name,
          ...(id === HOME && { short: 'Home' }),
          ...at,
          half: Math.max(half, (lowest.get(id) ?? 0) - at.y),
        };
      })
      .filter(({ x, y }) => x >= 4 && y >= 4 && x < frame.width - 4 && y < frame.height - 4)
  );
}

/** The number that stands on the chart for each place whose name has no room there, for the list below it. */
export function chartNumbers(
  sea: SeaRules,
  hidden: readonly string[] = [],
  frame: ChartFrame = chartFrame(sea),
): ReadonlyMap<string, string> {
  const marks = chartMarks(sea, frame, hidden);
  const spots = nameSpots(marks, frame.width, frame.height);
  return new Map(
    marks.flatMap(({ id, name }, i) => {
      const text = spots[i]?.text ?? name;
      return text === name || !/^\d+$/.test(text) ? [] : [[id, text] as const];
    }),
  );
}

/** Decks on their legs, from above. */
const DECKS: Sprite = (() => {
  const rows = ['.#####.', '##o#o##', '#######', '.##o##.', '..###..'];
  const sprite = blank(7, 5);
  rows.forEach((row, y) => {
    [...row].forEach((one, x) => {
      if (one !== '.') sprite.cells[y * 7 + x] = one === '#' ? STONE : INK;
    });
  });
  return sprite;
})();

/** How high a name is, with the dark edge round it. */
const NAME_HIGH = 9;

type Box = readonly [left: number, top: number, right: number, bottom: number];
const meets = (a: Box, b: Box): boolean => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

/** How far a spot is from a box, in pixels. */
const fromBox = ([left, top, right, bottom]: Box, x: number, y: number): number =>
  Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom));

/**
 * What is written by each place and where, middle and top: its name, under
 * it, over it or to one side, wherever that covers neither a place nor a name
 * before it. One that has no room gets a number, which stands in the list below
 * the chart as well.
 */
export function nameSpots(
  marks: readonly Omit<Mark, 'id'>[],
  width: number,
  height: number,
): { text: string; x: number; y: number; wide: number }[] {
  const font = FONTS.find((entry) => entry.name === 'Narrow') ?? FONTS[0];
  const places = marks.map(
    // A name may touch the outermost pixel of a place, which is only its shallows or a ring.
    ({ x, y, half }): Box => [x - half + 1, y - half + 1, x + half, y + half],
  );
  const taken: Box[] = [];
  const spotFor = (text: string, { x, y, half }: Omit<Mark, 'id'>, across = -1) => {
    const wide = (font ? measureText(font, text) : 0) + 2;
    // Straight under it first, then over it, then wherever is nearest round about.
    const tries: { atX: number; atY: number; worth: number }[] = [];
    for (let atY = y - half - NAME_HIGH - 7; atY <= y + half + 10; atY += 2) {
      for (let dx = -half - wide / 2 - 5; dx <= half + wide / 2 + 5; dx += 2) {
        const away = Math.max(y - half - atY - NAME_HIGH + 1, atY - y - half, 0);
        const worth = Math.abs(dx) + away * 2 + (across < 0 && atY < y ? 1 : 0);
        tries.push({ atX: Math.round(x + dx), atY, worth });
      }
    }
    tries.sort((a, b) => a.worth - b.worth);
    for (const { atX, atY } of tries) {
      const box: Box = [atX - wide / 2, atY - 1, atX + wide / 2, atY - 1 + NAME_HIGH];
      if (box[0] < 0 || box[2] > width || box[1] < 0 || box[3] > height) continue;
      if (places.some((place, i) => i !== across && meets(box, place))) continue;
      if (taken.some((other) => meets(box, other))) continue;
      // Plainly its own: nearer to its place than to any other.
      const own = fromBox(box, x, y) - half;
      const beside = marks.every(
        (other) =>
          (other.x === x && other.y === y) ||
          fromBox(box, other.x, other.y) - other.half > own + (half > 7 ? 0 : 3),
      );
      if (own > 5 || !beside) continue;
      return { text, x: atX, y: atY, wide, box };
    }
    return undefined;
  };
  const named = marks.map((mark, i) => {
    const spot = spotFor(mark.name, mark) ?? (mark.short && spotFor(mark.short, mark, i));
    if (!spot) return undefined;
    taken.push(spot.box);
    return spot;
  });
  let number = 0;
  return marks.map((mark, i) => {
    const done = named[i];
    if (done) return { text: done.text, x: done.x, y: done.y, wide: done.wide };
    number++;
    const spot = spotFor(`${number}`, mark);
    if (spot) taken.push(spot.box);
    // Hemmed in on every side: then it stands on the place itself.
    const { x, y, wide } = spot ?? { x: mark.x, y: mark.y - 3, wide: 9 };
    return { text: `${number}`, x, y, wide };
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
  frame: ChartFrame,
  chart: Sprite,
  player: { x: number; z: number; facing: number },
): Sprite {
  const picture: Sprite = { ...chart, cells: chart.cells.slice() };
  const at = onChart(frame, player.x, player.z);
  const x = Math.max(4, Math.min(chart.width - 5, at.x));
  const y = Math.max(4, Math.min(chart.height - 5, at.y));
  overlay(picture, disc(9, INK, RED), x - 4, y - 4);
  overlay(picture, arrowhead(Math.round(player.facing / (Math.PI / 4))), x - 2, y - 2);
  return picture;
}
