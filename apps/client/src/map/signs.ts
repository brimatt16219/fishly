import { blank, fill, overlay, type Sprite } from '../ui/pixelArt';
import {
  GOLD,
  GRASS,
  INK,
  PAPER,
  putSign,
  RED,
  SAND,
  SHALLOW,
  type Sign,
  STONE,
} from '../ui/seaChart';
import { colour } from './colours';
import { fillShape, lineRound } from './raster';
import type { Pixel } from './view';

/**
 * The small signs on the maps: what a shop or a service is, in a dark box so that it stands out
 * from the roofs, and beside them those with no box. The large signs are the sea chart's.
 */
const PICTURES = {
  /** Fish are sold here: a stall under its awning. */
  fish: [
    '.rrwwrrww.',
    'rrwwrrwwrr',
    'rrwwrrwwrr',
    'r.w..r..w.',
    '.t......t.',
    '.t.cccc.t.',
    '.tcckcc.t.',
    'oooooooooo',
    'oooooooooo',
    'o........o',
  ],
  rods: [
    '........tt',
    '.......ttl',
    '......tt.l',
    '.....tt..l',
    '....tt...l',
    '...tt....l',
    '..tt.....l',
    '.ttgg..l.l',
    'tt.gg..ll.',
    't.........',
  ],
  bait: [
    '...ppp....',
    '..ppppp...',
    '..pp.pp...',
    '..pp......',
    '..ppp.....',
    '...ppp..pp',
    '....pp..pp',
    '....pppppp',
    '.....pppp.',
    '..........',
  ],
  bench: [
    '...ll.....',
    '.l.ll.l...',
    '.llllll...',
    '..l..l....',
    'lll..lll..',
    'lll..lll..',
    '..l..l....',
    '.llllll...',
    '.l.ll.l...',
    '...ll.....',
  ],
  clothes: [
    '..........',
    '.rr....rr.',
    'rrrr..rrrr',
    'rrrrrrrrrr',
    'rr.rrrr.rr',
    '...rrrr...',
    '...rrrr...',
    '...rrrr...',
    '...rrrr...',
    '..........',
  ],
  boats: [
    '....w.....',
    '....ww....',
    '..w.www...',
    '.ww.wwww..',
    'www.wwwww.',
    '..........',
    'tttttttttt',
    '.tttttttt.',
    '..tttttt..',
    '..........',
  ],
  post: [
    '..........',
    '..........',
    'wwwwwwwwww',
    'wkwwwwwwkw',
    'wwkwwwwkww',
    'wwwkwwkwww',
    'wwwwkkwwww',
    'wwwwwwwwww',
    'wwwwwwwwww',
    '..........',
  ],
  jobs: [
    '..tttttt..',
    '.twwwwwwt.',
    '.twkkkwwt.',
    '.twwwwwwt.',
    '.twkkkkwt.',
    '.twwwwwwt.',
    '.twkkwwwt.',
    '.twwwwwwt.',
    '..tttttt..',
    '..........',
  ],
  tank: [
    'wwwwwwwwww',
    'w........w',
    'wbbbbbbbbw',
    'wbobbooobw',
    'wboboookow',
    'wbobbooobw',
    'wbnbbbbbbw',
    'wbnbbbnbbw',
    'wssssssssw',
    'wwwwwwwwww',
  ],
} as const satisfies Record<string, readonly string[]>;

/** Those with no box round them. */
const SMALL = {
  /** Somebody with a quest to give. */
  offer: ['.kkkk.', 'kggggk', 'kggggk', 'kggggk', '.kggk.', '.kkkk.', '.kggk.', '.kkkk.'],
  /** Where the player is led that has no sign of its own. */
  goal: ['..k..', '.kgk.', 'kgggk', '.kgk.', '..k..'],
  friend: ['.kkk.', 'kfffk', 'kfffk', 'kfffk', '.kkk.'],
  shoal: ['..kkkkk..kk', '.kccccckkck', 'kcckcccccck', 'kcccccccccc', '.kccccckkck', '..kkkkk..kk'],
} as const satisfies Record<string, readonly string[]>;

export type ShopSign = keyof typeof PICTURES;
type SmallSign = keyof typeof SMALL;
/** Those of the list of what is shown: any of the maps' own, and three of the chart's. */
export type ServiceSign = ShopSign | SmallSign | 'trap' | 'heart' | 'home';
export type MarkSign =
  { of: 'chart'; sign: Sign } | { of: 'shop'; sign: ShopSign } | { of: 'small'; sign: SmallSign };

const LETTERS: Readonly<Record<string, number>> = {
  k: INK,
  r: RED,
  g: GOLD,
  w: PAPER,
  y: SAND,
  b: SHALLOW,
  s: STONE,
  n: GRASS,
  c: colour('cyan'),
  f: colour('friend'),
  l: colour('tackle'),
  o: colour('roofGold'),
  p: colour('rose'),
  t: colour('wood'),
};

function drawn(rows: readonly string[]): Sprite {
  const wide = rows[0]?.length ?? 0;
  const sprite = blank(wide, rows.length);
  rows.forEach((row, y) => {
    for (let x = 0; x < wide; x++) sprite.cells[y * wide + x] = LETTERS[row[x] ?? '.'] ?? 0;
  });
  return sprite;
}

/** The side of the box of a shop: its picture, some room and a rim. */
export const BOX = 14;

const made = new Map<string, Sprite>();

/** The sign of a shop in its box, with a rim of gold while it is the one pressed. */
function boxed(sign: ShopSign, isNamed: boolean): Sprite {
  const key = `${sign} ${isNamed}`;
  const known = made.get(key);
  if (known) return known;
  const box = fill(blank(BOX, BOX), 0, 0, BOX, BOX, isNamed ? GOLD : PAPER);
  fill(box, 1, 1, BOX - 2, BOX - 2, colour('navy'));
  overlay(box, drawn(PICTURES[sign]), 2, 2);
  made.set(key, box);
  return box;
}

function small(sign: SmallSign): Sprite {
  const known = made.get(sign) ?? drawn(SMALL[sign]);
  made.set(sign, known);
  return known;
}

/** Lays a mark on a picture, over one of its pixels. */
export function putMark(
  picture: Sprite,
  mark: MarkSign,
  at: Pixel,
  { left = false, isNamed = false }: { left?: boolean; isNamed?: boolean } = {},
): void {
  if (mark.of === 'chart') {
    putSign(picture, mark.sign, at, left);
    return;
  }
  const sprite = mark.of === 'shop' ? boxed(mark.sign, isNamed) : small(mark.sign);
  overlay(picture, sprite, at.x - (sprite.width >> 1), at.y - (sprite.height >> 1));
}

/** The picture that stands for a kind of marks in the list of what is shown. */
export function kindSprite(sign: ServiceSign): Sprite {
  if (sign in PICTURES) return boxed(sign as ShopSign, false);
  if (sign in SMALL) return small(sign as SmallSign);
  const picture = blank(11, 11);
  const chart: Sign = sign === 'heart' ? 'mark-heart' : (sign as 'trap' | 'home');
  putSign(picture, chart, { x: 5, y: chart === 'home' ? 9 : 5 });
  return picture;
}

/** Ways the player's arrow is drawn. */
export const ARROW_WAYS = 32;
/** The arrow from above, pointing down the map: right and down from its middle, in pixels. */
const ARROW = [
  [0, 6.4],
  [4.6, -5],
  [0, -2.6],
  [-4.6, -5],
] as const;

/** Lays the player's arrow on a map, `way` steps round from down the map by its right. */
export function putArrow(picture: Sprite, { x, y }: Pixel, way: number): void {
  const angle = (way / ARROW_WAYS) * 2 * Math.PI;
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  const points = ARROW.flatMap(([right, down]) => [
    x + 0.5 + right * cos + down * sin,
    y + 0.5 + down * cos - right * sin,
  ]);
  fillShape(picture, points, GOLD);
  lineRound(picture, points, INK);
}

const NORTH = ['w...w', 'ww..w', 'w.w.w', 'w..ww', 'w...w'];

/** Lays the N on a map, over one of its pixels. */
export function putNorth(picture: Sprite, { x, y }: Pixel): void {
  const box = fill(blank(9, 9), 0, 0, 9, 9, RED);
  fill(box, 1, 1, 7, 7, INK);
  NORTH.forEach((row, line) => {
    for (let i = 0; i < 5; i++) if (row[i] === 'w') box.cells[(line + 2) * 9 + i + 2] = PAPER;
  });
  overlay(picture, box, x - 4, y - 4);
}
