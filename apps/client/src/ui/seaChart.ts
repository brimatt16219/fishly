import type { SeaPlace, SeaRules } from '@fishly/content';
import { blank, disc, overlay, type Sprite } from './pixelArt';

/**
 * The sea chart's picture, drawn pixel by pixel: the sea in its depths and
 * each place by its own outline. Up on it is north, away from the way
 * Lanternquay's docks point. There are no words on it: what needs one is said
 * by `ChartPanel` where the chart is pressed.
 *
 * Its pixels are counted from the middle of the sea, so that the same spot is
 * the same pixel however the chart is dragged, and a part once drawn is kept.
 */

/** Water shown round the outermost places, in metres. */
const MARGIN = 48;
/** Pixels that a place is at least drawn across, however small it is. Drawn larger than it is, it keeps its own outline: with less than this two of them look alike, and with more the nearest touch on a phone. */
export const LEAST_ACROSS = 8.1;
/** The sides of the squares the chart is drawn in, in pixels. */
const SQUARE = 48;
/** Rings of shallow water round a shore, in pixels. */
const SHALLOWS = 2;
const SHELF = 5;

export const INK = 1;
export const SEA = 2;
export const WAVE = 3;
export const SHALLOW = 4;
export const SAND = 5;
export const GRASS = 6;
export const ROCK = 7;
export const HIGH = 8;
export const PAPER = 9;
export const GOLD = 11;
export const RED = 12;
export const DEEP = 13;
export const PALE = 14;
export const STONE = 15;
export const MIST = 16;
export const ASH = 17;
export const CINDER = 18;
export const LAVA = 19;
const ABYSS = 20;
export const SHELF_SEA = 21;
export const UNKNOWN = 22;
export const UNKNOWN_RIM = 23;
export const SNOW = 24;
const UNDER = 25;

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
  '#1c4460',
  '#efe6d3',
  '#c6b49c',
  '#7f7a9c',
  '#8a7468',
  '#4a505c',
  '#f79a3e',
  '#163850',
  '#2f6f84',
  '#0c1a24',
  '#4b7f96',
  '#e4f2f4',
  '#17394a',
];

export interface Spot {
  x: number;
  z: number;
}

/** The part of the sea on the screen: its top left pixel, how many it has, and the metres to each. */
export interface ChartView {
  left: number;
  top: number;
  width: number;
  height: number;
  metres: number;
}

/** The names of the land at a spot, or none on water. */
export type LandAt = (x: number, z: number) => readonly string[];
/** The colour of the ground of a big island (`Grounds.ownColour`), or nothing for any other. */
export type OwnColour = (names: readonly string[], x: number, z: number) => number | undefined;

/** The sea with every place in it and some water round them, in metres. */
export function seaBounds(sea: SeaRules): { x: number; z: number; wide: number; high: number } {
  const all = sea.places;
  const x = Math.min(...all.map((place) => place.x - place.radius)) - MARGIN;
  const z = Math.min(...all.map((place) => place.z - place.radius)) - MARGIN;
  return {
    x,
    z,
    wide: Math.max(...all.map((place) => place.x + place.radius)) + MARGIN - x,
    high: Math.max(...all.map((place) => place.z + place.radius)) + MARGIN - z,
  };
}

/** Metres to a pixel at each step of the chart: the whole sea, and twice and four times as near. */
export function chartSteps(sea: SeaRules, width: number, height: number): number[] {
  const { wide, high } = seaBounds(sea);
  const whole = Math.max(2, Math.ceil(Math.max(wide / width, high / height)));
  return [
    ...new Set([whole, Math.max(2, Math.round(whole / 2)), Math.max(2, Math.round(whole / 4))]),
  ];
}

/** The view with a spot in its middle, moved so that it shows no more empty sea than it must. */
export function viewAt(
  sea: SeaRules,
  middle: Spot,
  { width, height, metres }: Pick<ChartView, 'width' | 'height' | 'metres'>,
): ChartView {
  const { x, z, wide, high } = seaBounds(sea);
  const along = (at: number, from: number, long: number, size: number): number => {
    const [first, last] = [Math.floor(from / metres), Math.ceil((from + long) / metres) - size];
    // Narrower than the screen, it stands in the middle of it.
    if (last <= first) return Math.round((first + last) / 2);
    return Math.max(first, Math.min(last, Math.round(at / metres - size / 2)));
  };
  return {
    left: along(middle.x, x, wide, width),
    top: along(middle.z, z, high, height),
    width,
    height,
    metres,
  };
}

/** How many times larger than it is a place is drawn. */
const magnified = ({ radius }: SeaPlace, metres: number): number =>
  Math.max(1, (LEAST_ACROSS * metres) / (2 * radius));

/**
 * The chart's pixel over a spot in the sea, before the view is taken off.
 * On and beside a place that is drawn larger, it is moved outwards with it.
 */
export function onChart(sea: SeaRules, metres: number, { x, z }: Spot): { x: number; y: number } {
  const place = sea.places.find(
    (one) => Math.hypot(x - one.x, z - one.z) < one.radius * magnified(one, metres),
  );
  if (!place) return { x: Math.floor(x / metres), y: Math.floor(z / metres) };
  const away = Math.hypot(x - place.x, z - place.z);
  const out = Math.max(away, Math.min(away, place.radius) * magnified(place, metres));
  const by = away === 0 ? 1 : out / away;
  return {
    x: Math.floor((place.x + (x - place.x) * by) / metres),
    y: Math.floor((place.z + (z - place.z) * by) / metres),
  };
}

/** The colour of land by the names of the outlines a spot is in. */
export function landColour(names: readonly string[]): number {
  const has = (word: string) => names.some((name) => name === word || name.endsWith(`:${word}`));
  const like = (words: RegExp) => names.some((name) => words.test(name));
  // The stone hand, and the ring of the Snuffed Light.
  const ofStone = like(/:(palm|core|stone\d)$/);
  if (has('cliff') || has('rock') || ofStone) return ROCK;
  // The giant of Emberjaw: his face, the black shore under his chin, and his open mouth.
  if (has('lava')) return LAVA;
  if (has('face') || has('jaw')) return ASH;
  if (has('shore')) return CINDER;
  if (like(/snow|ice|frost|lake/)) return SNOW;
  // The steps of Coral Steps, turn about, so that the stair shows.
  if (has('summit') || has('step2')) return PALE;
  if (has('step3') || has('step1')) return STONE;
  if (has('terrace')) return HIGH;
  if (has('lawn')) return GRASS;
  return SAND;
}

/** What breaks up a colour of land here and there: trees on grass, cracks in rock, tufts on sand. */
const TEXTURE: Readonly<Record<number, number>> = {
  [GRASS]: HIGH,
  [HIGH]: GRASS,
  [ROCK]: ASH,
  [ASH]: CINDER,
  [SNOW]: STONE,
};

/** A colour as it lies on one pixel: every few of them, set out by their place alone, are of its texture. */
const textured = (colour: number, x: number, y: number): number =>
  (x * 7 + y * 11 + ((x * y) >> 2)) % 6 === 0 ? (TEXTURE[colour] ?? colour) : colour;

/** Decks on their legs, from above: for a place with no land at all. */
const DECKS = [
  '.sssssssss.',
  'ssoosssooss',
  'sssssssssss',
  '.sss.s.sss.',
  '.sssssssss.',
  'sssoossssss',
  'sssssssooss',
  '.sssssssss.',
];

/** A picture and where on the chart it goes, by its top left pixel. */
interface Placed {
  left: number;
  top: number;
  sprite: Sprite;
}

/** What is known of a place, which is how it is drawn. */
export type Known = 'landed' | 'seen' | 'unheard';

/** One place with its shallows, or only its dark shape until somebody has landed there. */
export function placePicture(
  place: SeaPlace,
  landAt: LandAt,
  metres: number,
  known: Known,
  own?: OwnColour,
): Placed {
  if (known === 'unheard') return mistBank(place, metres);
  const times = magnified(place, metres);
  const reach = Math.ceil((place.radius * times) / metres) + SHELF + 1;
  const [midX, midY] = [Math.floor(place.x / metres), Math.floor(place.z / metres)];
  const size = reach * 2 + 1;
  const sprite = blank(size, size);
  const land = new Uint8Array(size * size);
  let some = false;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const spotX = place.x + ((x - reach + 0.5) * metres) / times;
      const spotZ = place.z + ((y - reach + 0.5) * metres) / times;
      const names = landAt(spotX, spotZ);
      if (names.length === 0) continue;
      land[y * size + x] = own?.(names, spotX, spotZ) ?? textured(landColour(names), x, y);
      some = true;
    }
  }
  if (!some) {
    const [left, top] = [reach - 5, reach - 4];
    DECKS.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] !== '.') land[(top + y) * size + left + x] = row[x] === 'o' ? INK : STONE;
      }
    });
  }
  const isLand = (x: number, y: number): boolean =>
    x >= 0 && y >= 0 && x < size && y < size && land[y * size + x] !== 0;
  /** How far the nearest land is, in pixels, or more than the shelf is wide. */
  const away = new Float32Array(size * size).fill(SHELF + 1);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Only a shore is the nearest land to anything in the water.
      const isInland = isLand(x - 1, y) && isLand(x + 1, y) && isLand(x, y - 1) && isLand(x, y + 1);
      if (!isLand(x, y) || isInland) continue;
      for (let dy = -SHELF; dy <= SHELF; dy++) {
        for (let dx = -SHELF; dx <= SHELF; dx++) {
          const [atX, atY] = [x + dx, y + dy];
          if (atX < 0 || atY < 0 || atX >= size || atY >= size) continue;
          const cell = atY * size + atX;
          away[cell] = Math.min(away[cell] ?? 0, Math.hypot(dx, dy));
        }
      }
    }
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const cell = y * size + x;
      if (land[cell]) {
        sprite.cells[cell] = known === 'landed' ? (land[cell] ?? 0) : UNKNOWN;
        continue;
      }
      const near = away[cell] ?? 0;
      if (known === 'seen') {
        if (near < 1.1) sprite.cells[cell] = UNKNOWN_RIM;
        continue;
      }
      // Land stands out of the water by the shade under its near shore.
      if (isLand(x, y - 1)) sprite.cells[cell] = UNDER;
      else if (near <= SHALLOWS) sprite.cells[cell] = SHALLOW;
      else if (near < SHELF - 1 || (near <= SHELF && (x + y) % 2 === 0)) {
        sprite.cells[cell] = SHELF_SEA;
      }
    }
  }
  return { left: midX - reach, top: midY - reach, sprite };
}

/** A bank of mist: ragged bands of it, thinner towards the edge. Nothing says what is in it. */
function mistBank({ x, z, radius }: SeaPlace, metres: number): Placed {
  const reach = Math.round((Math.max(radius, (LEAST_ACROSS * metres) / 2) * 1.5) / metres);
  const size = reach * 2 + 1;
  const sprite = blank(size, size);
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      const [dx, dy] = [column - reach, row - reach];
      const far = Math.hypot(dx, dy * 1.35) + ((row * 7) % 5) - 2;
      const isMist =
        far < reach * 0.72
          ? (row + (column >> 3)) % 4 !== 3
          : far < reach && (column + row) % 2 === 0;
      if (isMist) sprite.cells[row * size + column] = MIST;
    }
  }
  return {
    left: Math.floor(x / metres) - reach,
    top: Math.floor(z / metres) - reach,
    sprite,
  };
}

/** How many metres past the edge of the deep a spot is, by the rule `WalkMap.waterAt` keeps. */
function intoDeep(
  { waters, places }: Pick<SeaRules, 'waters' | 'places'>,
  x: number,
  z: number,
): number {
  const { deep, clear } = waters;
  let least = Math.hypot(x, z) - deep;
  for (const place of places) {
    least = Math.min(least, Math.hypot(place.x - x, place.z - z) - place.radius - clear);
  }
  return least;
}

/** The order in which the pixels of a square of four turn darker, as a tint is broken up in pixel art. */
const DITHER = [0.2, 0.7, 0.95, 0.45] as const;

/** The sea at one step, drawn a square at a time as it comes into view and kept. */
export class ChartSheet {
  private readonly squares = new Map<string, Sprite>();
  private readonly places = new Map<string, Placed>();

  constructor(
    private readonly sea: SeaRules,
    private readonly landAt: LandAt,
    private readonly known: (place: SeaPlace) => Known,
    readonly metres: number,
    /** The colour of a spot that has one of its own, by the names of its outlines. */
    private readonly own?: OwnColour,
  ) {}

  /** What a view shows of the water and the land. */
  draw({ left, top, width, height }: ChartView): Sprite {
    const picture = blank(width, height);
    const first = (from: number) => Math.floor(from / SQUARE) * SQUARE;
    for (let y = first(top); y < top + height; y += SQUARE) {
      for (let x = first(left); x < left + width; x += SQUARE) {
        overlay(picture, this.square(x, y), x - left, y - top);
      }
    }
    return picture;
  }

  private square(left: number, top: number): Sprite {
    const key = `${left} ${top}`;
    const drawn = this.squares.get(key) ?? this.drawSquare(left, top);
    this.squares.set(key, drawn);
    return drawn;
  }

  private drawSquare(left: number, top: number): Sprite {
    const { sea, metres } = this;
    const square = blank(SQUARE, SQUARE);
    /** Metres over which one depth goes into the next. */
    const edge = 6 * metres;
    // Only the places that may be the nearest to some of its water, for there are many.
    const half = (SQUARE * metres) / 2;
    const [midX, midZ] = [left * metres + half, top * metres + half];
    const off = ({ x, z, radius }: SeaPlace) => Math.hypot(x - midX, z - midZ) - radius;
    const reach = Math.min(...sea.places.map(off)) + half * 3;
    const near = { waters: sea.waters, places: sea.places.filter((one) => off(one) < reach) };
    for (let row = 0; row < SQUARE; row++) {
      for (let column = 0; column < SQUARE; column++) {
        const [x, y] = [left + column, top + row];
        const into = intoDeep(near, (x + 0.5) * metres, (y + 0.5) * metres);
        const late = DITHER[(y & 1) * 2 + (x & 1)] ?? 0.5;
        const colour = into > 170 + late * edge ? ABYSS : into > late * edge ? DEEP : SEA;
        square.cells[row * SQUARE + column] = colour;
        // Small waves, set out evenly with every other row moved along.
        const line = Math.floor(y / 11);
        const along = (((x + (line & 1) * 11) % 22) + 22) % 22;
        const over = ((y % 11) + 11) % 11;
        if ((over === 5 && (along === 4 || along === 5)) || (over === 4 && along === 6)) {
          square.cells[row * SQUARE + column] =
            colour === SEA ? WAVE : colour === DEEP ? SEA : DEEP;
        }
      }
    }
    for (const place of sea.places) {
      const about = ((place.radius * magnified(place, metres)) / metres) * 1.5 + SHELF + 2;
      const [x, y] = [place.x / metres - left, place.z / metres - top];
      if (x < -about || y < -about || x > SQUARE + about || y > SQUARE + about) continue;
      const own = this.placeOf(place);
      overlay(square, own.sprite, own.left - left, own.top - top);
    }
    return square;
  }

  private placeOf(place: SeaPlace): Placed {
    const drawn =
      this.places.get(place.id) ??
      placePicture(place, this.landAt, this.metres, this.known(place), this.own);
    this.places.set(place.id, drawn);
    return drawn;
  }
}

// ---------------------------------------------------------------------- the signs

/** The signs that stand on the chart, in letters, a dark line round each where they have one. */
const SIGNS = {
  /** Where everybody sets out from. */
  home: [
    '....k....',
    '...krk...',
    '..krrrk..',
    '.krrrrrk.',
    'kkwwwwwkk',
    '.kwwkwwk.',
    '.kwwkwwk.',
    '.kkkkkkk.',
  ],
  /** Where the followed quest leads. */
  quest: [
    '.kkkkk.',
    'kgggggk',
    'kggkggk',
    'kggkggk',
    'kggkggk',
    'kgggggk',
    'kggkggk',
    'kgggggk',
    '.kgggk.',
    '..kgk..',
    '...k...',
  ],
  /** Where the player's map says to dig. */
  cross: ['kk...kk', 'krk.krk', '.krkrk.', '..krk..', '.krkrk.', 'krk.krk', 'kk...kk'],
  /** The player's own boat. */
  boat: [
    '...kk....',
    '...kwk...',
    '...kwwk..',
    '...kwwwk.',
    'kkkkkkkkk',
    'ktttttttk',
    '.kttttk..',
    '..kkkk...',
  ],
  /** A trap, and one with fish in it, its flag up. */
  trap: ['..k..', '.krk.', 'krrrk', 'kwwwk', 'krrrk', '.kkk.'],
  'full-trap': [
    '..kkkk.',
    '..kgggk',
    '..kgggk',
    '..kkkk.',
    '.krk...',
    'krrrk..',
    'kwwwk..',
    'krrrk..',
    '.kkk...',
  ],
  /** A great fish that has come by: nobody has drawn it. */
  visitor: [
    '.kkkkkkk.',
    'kgggggggk',
    'kggkkkggk',
    'kggggkggk',
    'kgggkgggk',
    'kgggggggk',
    'kgggkgggk',
    'kgggggggk',
    '.kkkkkkk.',
  ],
  /** Raftmarket from above: three awnings on a square of boards. */
  rafts: ['kkkkkkkkk', 'krrtbbtgk', 'krrtbbtgk', 'ktttttttk', 'ktttttttk', 'kkkkkkkkk'],
  /** The Lantern Drift: a lamp among its lights. */
  drift: ['..kkk....', 'y.kyk..y.', '..kyk....', '..kkk.y..', '.y.k.....', '..kkk...y'],
  /** The Swallow, blowing. */
  whale: [
    '.w.w.....',
    '..w......',
    '.kkkk..kk',
    'kvvvvkkvk',
    'kvkvvvvk.',
    'kwwwvvk..',
    '.kkkkk...',
  ],
  /** Doubtful Isle: a roof and one lit window, with fog about its feet. */
  doubtful: [
    '....k....',
    '..kkkkk..',
    '.kkkkkkk.',
    '..kggkk..',
    '..kggkk..',
    'ww.kkk.ww',
    '.wwwwwww.',
  ],
  /** The haze before Enough: three banks of it, and something gold in the middle. */
  haze: ['..www....', '.wwwwwww.', '...kkk...', 'wwkyyykww', '..kyyyk..', '.wwkkkww.', 'wwwwwww..'],
  /** The Dawdler, its head to the right. */
  walker: ['..k.k.kk.', '.kvvvkrk.', 'kvnnvvggk', 'kvnnvvggk', '.kvvvkrk.', '..k.k.kk.'],
  /** The four stray weathers: a small cloud each, with what it brings under it. */
  'stray-rain': [
    '...kkk...',
    '.kkwwwkk.',
    'kwwwwwwwk',
    'kvvvvvvvk',
    '.kkkkkkk.',
    '.k..k..k.',
    '.k..k..k.',
    'k..k..k..',
  ],
  'stray-snow': [
    '...kkk...',
    '.kkwwwkk.',
    'kwwwwwwwk',
    'kvvvvvvvk',
    '.kkkkkkk.',
    '.w..w..w.',
    '...w..w..',
    '.w..w..w.',
  ],
  'stray-fog': [
    '...kkk...',
    '.kkwwwkk.',
    'kwwwwwwwk',
    'kvvvvvvvk',
    '.kkkkkkk.',
    'wwwwww.ww',
    '.........',
    'ww.wwwwww',
  ],
  'stray-gust': [
    '....kkk..',
    '...kwwwk.',
    '....kkwk.',
    'kkkkkkwk.',
    'kwwwwwwk.',
    'kkkkkkkkk',
    '.kwwwwwwk',
    '.kkkkkkwk',
    '....kwwk.',
    '.....kk..',
  ],
  /** Marks of the player's own (`MARK_PICTURES`), all of one size, on nothing that the sea has. */
  'mark-fish': [
    '.........',
    '..kkkk..k',
    '.kbbbbkbk',
    'kwbbbbbbk',
    'kbbbbbbbk',
    '.kbbbbkbk',
    '..kkkk..k',
  ],
  'mark-star': [
    '....k....',
    '...kgk...',
    'kkkkgkkkk',
    'kgggggggk',
    '.kgggggk.',
    '..kgggk..',
    '.kggkggk.',
    '.kgk.kgk.',
    '.kk...kk.',
  ],
  'mark-heart': [
    '.kk...kk.',
    'krrk.krrk',
    'krrrkrrrk',
    'krwrrrrrk',
    '.krrrrrk.',
    '..krrrk..',
    '...krk...',
    '....k....',
  ],
  'mark-flag': [
    'kkkkkkk..',
    'ktrrrrrk.',
    'ktrrrrrrk',
    'ktrrrrrk.',
    'ktkkkkk..',
    'ktk......',
    'ktk......',
    'ktk......',
    'kkk......',
  ],
  'mark-cup': [
    'kkkkkkkkk',
    'kgkgggkgk',
    'kgkgggkgk',
    '.kkgggkk.',
    '...kgk...',
    '...kgk...',
    '..kgggk..',
    '..kkkkk..',
  ],
  'mark-shell': [
    '...kkk...',
    '.kkwtwkk.',
    'kwtwtwtwk',
    'kwtwtwtwk',
    'kwtwtwtwk',
    '.kwtwtwk.',
    '..kwtwk..',
    '...kkk...',
  ],
  'mark-eye': [
    '..kkkkk..',
    '.kwwwwwk.',
    'kwwbkbwwk',
    'kwwkkkwwk',
    'kwwbkbwwk',
    '.kwwwwwk.',
    '..kkkkk..',
  ],
  'mark-bone': [
    '.kk...kk.',
    'kwwk.kwwk',
    'kwwwkwwwk',
    '.kwwwwwk.',
    'kwwwkwwwk',
    'kwwk.kwwk',
    '.kk...kk.',
  ],
} as const satisfies Record<string, readonly string[]>;

export type Sign = keyof typeof SIGNS;

const LETTERS: Readonly<Record<string, number>> = {
  k: INK,
  r: RED,
  g: GOLD,
  w: PAPER,
  t: SAND,
  b: SHALLOW,
  v: MIST,
  n: GRASS,
};

/** The pixel of a sign that stands on its spot: the foot of what points down, the middle of the rest. */
const footOf = (sign: Sign, rows: readonly string[]): number =>
  sign === 'quest' || sign === 'home' ? rows.length : Math.ceil(rows.length / 2);

/** A sign as a sprite, turned to look left where it has a head and goes that way. */
export function signSprite(sign: Sign, left = false): Sprite {
  const rows: readonly string[] = SIGNS[sign];
  const wide = rows[0]?.length ?? 0;
  const sprite = blank(wide, rows.length);
  rows.forEach((row, y) => {
    for (let x = 0; x < wide; x++) {
      const letter = row[left ? wide - 1 - x : x] ?? '.';
      sprite.cells[y * wide + x] = LETTERS[letter] ?? 0;
    }
  });
  return sprite;
}

/** Lays a sign on a picture, over one of its pixels. */
export function putSign(
  picture: Sprite,
  sign: Sign,
  at: { x: number; y: number },
  left = false,
): void {
  const sprite = signSprite(sign, left);
  overlay(picture, sprite, at.x - Math.floor(sprite.width / 2), at.y - footOf(sign, SIGNS[sign]));
}

/** A compass: its long point is north, which is up. */
const ROSE = [
  '.......k.......',
  '......krk......',
  '......krk......',
  '.....krrrk.....',
  '.....krrrk.....',
  '.k..kkrrrkk..k.',
  '.kkkwwkrkwwkkk.',
  'kwwwwwwkwwwwwwk',
  '.kkkwwkwkwwkkk.',
  '.k..kkwwwkk..k.',
  '.....kwwwk.....',
  '.....kwwwk.....',
  '......kwk......',
  '......kwk......',
  '.......k.......',
];

/** Lays the compass in the lower right corner, and so many pixels in from the right. */
export function putRose(picture: Sprite, inset = 0): void {
  ROSE.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const colour = LETTERS[row[x] ?? '.'];
      const [atX, atY] = [picture.width - 19 - inset + x, picture.height - 19 + y];
      if (colour === undefined || atX < 0 || atY < 0) continue;
      picture.cells[atY * picture.width + atX] = colour;
    }
  });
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
 * Lays the player's own mark on a picture. `facing` is 0 towards +z and a
 * quarter turn to +x. A player beyond the edge is shown on it.
 */
export function putPlayer(picture: Sprite, at: { x: number; y: number }, facing: number): void {
  const x = Math.max(5, Math.min(picture.width - 6, at.x));
  const y = Math.max(5, Math.min(picture.height - 6, at.y));
  overlay(picture, disc(11, INK, PAPER), x - 5, y - 5);
  overlay(picture, disc(9, INK, RED), x - 4, y - 4);
  overlay(picture, arrowhead(Math.round(facing / (Math.PI / 4))), x - 2, y - 2);
}
