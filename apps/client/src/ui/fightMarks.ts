import {
  type FightSign,
  isOnRime,
  type ReelSetup,
  type ReelState,
  RIME_CELLS,
  type SignId,
  unseenAt,
} from '@fishly/shared';
import { BLUE, CREAM, DARK, GOLD, ORANGE } from './palette';
import { blank, fill, overlay, type Sprite, stamp } from './pixelArt';

/*
 * What the later ways to fight and the Mythics' own moves look like on the reel bar, and
 * what is said of them under it. Each is told by its shape as well as its colour, and
 * shows before it bites. It is read off the path and the fight, and decides nothing.
 */

/** The marker's whole outline, small and swollen, for those that change their size. */
const SMALL = ['#.##.', '#####', '#.##.'];
const BIG = [
  '##...####..',
  '###.######.',
  '.##########',
  '.##########',
  '.##########',
  '###.######.',
  '##...####..',
];
/** What shows over somebody out of sight, and the crumbs of somebody who digs. */
const BUMP = ['...###...', '.#######.', '#########'];
const CRUMBS = ['#..#..#..', '.#...#..#'];
const NOTE = ['..##', '..#.', '..#.', '###.', '###.'];
const DROP = ['.#.', '###', '.#.'];

export type Glow = 'good' | 'warns' | 'hard';

/** How the fish and the track look on a step, besides where they are. Places are shares of the track. */
export interface FightPicture {
  /** Out of sight, with a bump about here. */
  unseen?: number;
  digs?: true;
  /** Arrowheads where it will be, lit or between two blinks. */
  blinks?: { at: number; lit: boolean };
  /** Where its slide ends. */
  ends?: number;
  /** The other that is not the fish; the fish itself makes ripples. */
  twin?: number;
  /** Two in place of one, so far from the middle each. */
  gap?: number;
  size?: 'small' | 'big';
  /** The share of the bar's half that holds it, marked on the bar. */
  holds?: number;
  shoulders?: true;
  /** Its ears: up while it listens. */
  ears?: 'up' | 'down';
  note?: number;
  bows?: 'soon' | 'now';
  drops?: true;
  startled?: true;
  /** Frosted stretches of the track, by number. */
  rime?: readonly number[];
  /** Streaks one way, and how far along they are, in pixels. */
  wind?: { side: -1 | 1; at: number; strong: boolean };
  glow?: Glow;
}

const GOOD: readonly SignId[] = ['lamp-round', 'sunbeam', 'sun-out', 'heaving', 'nodding-off'];
const HARD: readonly SignId[] = ['cloud-over', 'wing-dust', 'new-moon'];
/** Steps of one blink at a bolter's mark, lit and dark. It has nothing to do with the rules: those are the path's. */
const BLINK = 12;

export function fightPicture(
  sign: FightSign,
  place: number,
  { step, ways }: ReelState,
  { ways: rules }: ReelSetup,
  /** Nothing blinks, for whoever asked for less flashing. */
  isCalm = false,
): FightPicture | undefined {
  if (!ways || !rules) return undefined;
  const picture: FightPicture = {};
  const unseen = unseenAt(sign, place);
  if (unseen !== undefined) picture.unseen = unseen;
  if (rules.frost) {
    const rime = ways.rime.flatMap((until, i) => (until > step ? [i] : []));
    if (rime.length > 0) picture.rime = rime;
  }
  if (rules.shy && step - ways.startledAt < rules.shy.steps * 2) picture.startled = true;
  const { id, share, isOwn } = sign;
  switch (id) {
    case 'slides':
      picture.ends = share;
      break;
    case 'digs':
      picture.digs = true;
      break;
    case 'blinks':
      picture.blinks = { at: share, lit: isCalm || Math.floor(step / BLINK) % 2 === 0 };
      break;
    case 'gustComes':
    case 'gusts': {
      const strong = id === 'gusts';
      const side = share > 0.5 ? 1 : -1;
      picture.wind = { side, at: Math.floor(step / (strong ? 2 : 4)) % 12, strong };
      break;
    }
    case 'pair':
      picture.gap = share;
      break;
    case 'swells':
      if (share < 0.34) picture.size = 'small';
      else if (share > 0.8) picture.size = 'big';
      if (rules.swell !== undefined && share < 0.9) {
        picture.holds = rules.swell + (1 - rules.swell) * share;
      }
      break;
    case 'shoulders':
      picture.shoulders = true;
      if (rules.shoulder) picture.holds = rules.shoulder.edge;
      break;
    case 'twin':
      picture.twin = share;
      break;
    case 'listens':
      picture.ears = share === 1 ? 'up' : 'down';
      break;
    case 'sings':
      picture.note = share;
      break;
    case 'bows':
      picture.bows = share > 0 ? 'now' : 'soon';
      if (share > 0) picture.glow = 'good';
      break;
    case 'slips':
      picture.drops = true;
      break;
    default:
      break;
  }
  if (isOwn) {
    picture.glow =
      share === 0 ? 'warns' : GOOD.includes(id) ? 'good' : HARD.includes(id) ? 'hard' : 'warns';
    if (share > 0 && rules.own && rules.own.holds < 1) picture.holds = rules.own.holds;
    if (rules.own && rules.own.current !== 0) {
      const side = rules.own.current > 0 ? 1 : -1;
      picture.wind = { side, at: Math.floor(step / (share > 0 ? 2 : 4)) % 12, strong: share > 0 };
    }
  }
  return picture;
}

/** Everything in it that a redraw depends on, in whole pixels of a bar this wide. */
export const pictureKey = (picture: FightPicture | undefined, room: number): string =>
  picture
    ? JSON.stringify(picture, (_, value) =>
        typeof value === 'number' && value % 1 !== 0 ? Math.round(value * room) : value,
      )
    : '';

export interface Track {
  left: number;
  top: number;
  room: number;
  tall: number;
}

const spriteOf = (rows: readonly string[], ink: number): Sprite =>
  stamp(blank(Math.max(...rows.map((row) => row.length)), rows.length), rows, ink);

const at = ({ left, room }: Track, share: number): number =>
  left + Math.round(Math.min(1, Math.max(0, share)) * (room - 1));

/** A sprite with its middle over a place, kept on the track, `down` pixels from its top. */
function lay(sprite: Sprite, track: Track, piece: Sprite, share: number, down: number): number {
  const middle = at(track, share) - Math.floor(piece.width / 2);
  const x = Math.min(Math.max(middle, track.left), track.left + track.room - piece.width);
  overlay(sprite, piece, x, track.top + down);
  return x;
}

/** What lies on the track and the bar, under the fish. */
export function drawUnder(
  sprite: Sprite,
  { rime, wind, holds }: FightPicture,
  track: Track,
  bar: { middle: number; width: number },
): void {
  const { left, top, room, tall } = track;
  for (const cell of rime ?? []) {
    const from = left + Math.floor((cell * room) / RIME_CELLS);
    const to = left + Math.floor(((cell + 1) * room) / RIME_CELLS);
    fill(sprite, from, top, to - from, 2, CREAM);
    fill(sprite, from, top + tall - 2, to - from, 2, CREAM);
    fill(sprite, from, top + 2, 1, 1, CREAM);
    fill(sprite, from + 2, top + tall - 3, 1, 1, CREAM);
  }
  if (wind) {
    // Streaks along the whole track, with a head that says which way.
    for (const [row, shift] of [
      [1, 0],
      [Math.floor(tall / 2), 6],
      [tall - 2, 3],
    ] as const) {
      for (let x = -12; x < room + 12; x += 12) {
        const from = x + shift + wind.side * wind.at;
        const long = wind.strong ? 6 : 3;
        const dot = (spot: number, down: number): void => {
          if (spot >= 0 && spot < room) fill(sprite, left + spot, top + down, 1, 1, CREAM);
        };
        for (let i = 0; i < long; i++) dot(from + i, row);
        if (shift !== 6) continue;
        // The middle ones are arrows.
        const barb = wind.side > 0 ? from + long - 2 : from + 1;
        dot(barb, row - 1);
        dot(barb, row + 1);
      }
    }
  }
  if (holds !== undefined) {
    // Two ticks on the bar: between them is where it must be.
    const half = Math.round((bar.width * holds * room) / 2);
    const middle = at(track, bar.middle);
    for (const x of [middle - half, middle + half]) {
      if (x < left || x >= left + room) continue;
      fill(sprite, x, top, 1, 3, DARK);
      fill(sprite, x, top + tall - 3, 1, 3, DARK);
    }
  }
}

/** The fish itself, for a sign that changes it. False where it is drawn as ever. */
export function drawFish(
  sprite: Sprite,
  picture: FightPicture,
  track: Track,
  fish: { share: number; ink: number; rows: readonly string[] },
): boolean {
  const { tall } = track;
  const down = (piece: { height: number }): number => Math.floor((tall - piece.height) / 2);
  const { unseen, gap, size, ends, blinks, note } = picture;
  if (ends !== undefined) {
    const x = at(track, ends);
    fill(sprite, x, track.top, 1, 2, GOLD);
    fill(sprite, x, track.top + tall - 2, 1, 2, GOLD);
    fill(sprite, x, track.top + Math.floor(tall / 2), 1, 1, GOLD);
  }
  if (blinks) {
    const ink = blinks.lit ? ORANGE : BLUE;
    const heads = ['#####', '.###.', '..#..'];
    lay(sprite, track, spriteOf(heads, ink), blinks.at, 0);
    lay(sprite, track, spriteOf([...heads].reverse(), ink), blinks.at, tall - 3);
  }
  if (note !== undefined) lay(sprite, track, spriteOf(NOTE, ORANGE), note, 0);
  if (unseen !== undefined) {
    const bump = spriteOf(BUMP, fish.ink);
    lay(sprite, track, bump, unseen, tall - bump.height);
    return true;
  }
  if (gap !== undefined) {
    const one = spriteOf(SMALL, fish.ink);
    const a = lay(sprite, track, one, fish.share - gap, down(one));
    const b = lay(sprite, track, one, fish.share + gap, down(one));
    for (let x = a + one.width; x < b; x += 2) {
      fill(sprite, x, track.top + Math.floor(tall / 2), 1, 1, fish.ink);
    }
    return true;
  }
  if (size) {
    const piece = spriteOf(size === 'small' ? SMALL : BIG, fish.ink);
    lay(sprite, track, piece, fish.share, down(piece));
    return true;
  }
  if (picture.twin !== undefined) {
    const other = spriteOf(fish.rows, fish.ink);
    lay(sprite, track, other, picture.twin, down(other));
  }
  return false;
}

/** What stands about the fish, once it is drawn at `left` in whole pixels. */
export function drawAbout(
  sprite: Sprite,
  picture: FightPicture,
  track: Track,
  fish: { left: number; top: number; width: number; height: number; ink: number },
): void {
  const { left, top, width, height, ink } = fish;
  const right = left + width;
  const put = (x: number, y: number, wide: number, high: number, colour: number): void => {
    // Never over the frame of the track.
    const from = Math.max(track.left, x);
    const to = Math.min(track.left + track.room, x + wide);
    if (to > from) fill(sprite, from, y, to - from, high, colour);
  };
  if (picture.twin !== undefined) {
    // Ripples: only the real one has them.
    for (const x of [left - 3, right + 2]) {
      put(x, top, 1, height, CREAM);
    }
    put(left - 2, top - 1, 1, 1, CREAM);
    put(left - 2, top + height, 1, 1, CREAM);
    put(right + 1, top - 1, 1, 1, CREAM);
    put(right + 1, top + height, 1, 1, CREAM);
  }
  if (picture.shoulders) {
    put(left - 3, top - 1, 2, height + 2, ink);
    put(right + 1, top - 1, 2, height + 2, ink);
  }
  if (picture.ears) {
    // Two stubs while it does not listen, and up at their full height while it does.
    const isUp = picture.ears === 'up';
    const tall = isUp ? 3 : 1;
    for (const x of [left + 1, right - 3]) put(x, top - tall, 2, tall, isUp ? ORANGE : ink);
  }
  if (picture.digs) {
    const crumbs = spriteOf(CRUMBS, ORANGE);
    overlay(sprite, crumbs, Math.max(track.left, left), top + height);
  }
  if (picture.bows) put(left, top + height, width, 1, GOLD);
  if (picture.bows === 'now') {
    for (const x of [left - 3, right + 1]) put(x, top + 1, 2, 2, GOLD);
  }
  if (picture.drops) {
    const drop = spriteOf(DROP, BLUE);
    if (left - 4 >= track.left) overlay(sprite, drop, left - 4, top - 1);
    if (right + 4 <= track.left + track.room) overlay(sprite, drop, right + 1, top + height - 2);
  }
  if (picture.startled) {
    const x = right + 2;
    put(x, top - 1, 2, 4, ORANGE);
    put(x, top + 4, 2, 2, ORANGE);
  }
}

/** The colour of the rim while a Mythic makes its own move. */
export const rimOf = ({ glow }: FightPicture): number | undefined =>
  glow === 'good' ? GOLD : glow === 'hard' ? BLUE : glow === 'warns' ? ORANGE : undefined;

/** What each sign means, said under the bar while it shows. */
const WORDS: Partial<Record<SignId, string>> = {
  slides: 'It slides on, past where it aims',
  digs: 'It is about to dig itself in',
  hidden: 'Out of sight. Trust the bump',
  blinks: 'It will be where it blinks',
  gustComes: 'A gust is coming',
  gusts: 'The gust drags the bar along',
  pair: 'Two on one line. Hold both',
  shoulders: 'It shoves the ends of the bar',
  twin: 'Only the real one makes ripples',
  sings: 'It keeps to a tune',
  shies: 'It shies. Come up slowly',
  slips: 'Slippery! Keep it in the middle',
};

/** Before a Mythic's own move, and in it. */
const OWN_WORDS: Partial<Record<SignId, readonly [string, string]>> = {
  'lamp-round': ['It lifts its lamp', 'Stay in the lamplight: twice as fast'],
  sunbeam: ['The clouds part', 'In the sunbeam nothing is lost'],
  tolling: ['It draws breath to toll', 'Stay on it for each of three tolls'],
  'loose-thread': ['A thread comes loose', 'Pull the thread, dead centre'],
  'cloud-over': ['It pulls a cloud over itself', 'Behind the cloud. Trust the bump'],
  'sun-out': ['The sun comes out', 'A fair spell: the line runs easily'],
  answering: ['It asks you something', 'Follow it there and back'],
  'nodding-off': ['Its eyes are closing', 'It dozes. Move the bar gently'],
  downpour: ['It smells of rain', 'It pours. Lean against the flood'],
  'candle-down': ['It lights a candle', 'Stay on it till the candle is out'],
  'first-light': ['It begins to shine', 'Keep to the light, there and on'],
  heaving: ['The deep heaves', 'The swell carries you to it'],
  'wing-dust': ['It spreads its wings', 'Dust on the line: the bar is slow'],
  'new-moon': ['It wanes', 'Dark. It is not far'],
  'fins-up': ['It puts both fins up', 'Stay close, and it comes quietly'],
  'settling-up': ['It opens its ledger', 'Everything counts double now'],
  'going-up': ['Something above wants it', 'It rises to the right: lean left'],
};

/** What to say under the bar on this step: what slows the bar first, then what the fish does. */
export function fightWords(
  sign: FightSign,
  { bar, step, ways }: ReelState,
  { ways: rules }: ReelSetup,
): string | undefined {
  if (!ways || !rules) return undefined;
  if (rules.frost && isOnRime(ways, bar, step)) return 'Frost! The bar is slow on it';
  if (rules.shoulder && step - ways.shovedAt < rules.shoulder.rests / 2)
    return 'It shoved you off!';
  const { id, share, isOwn } = sign;
  if (isOwn) return OWN_WORDS[id]?.[share > 0 ? 1 : 0];
  if (id === 'frosts') return 'It leaves frost where it lingers';
  if (id === 'swells') return share < 0.5 ? 'Small now: dead centre' : 'It swells and shrinks';
  if (id === 'listens')
    return share === 1 ? 'It listens. Quiet hands' : 'It moves when it hears you';
  if (id === 'bows') return share > 0 ? 'It bows: twice as fast' : 'It is about to bow';
  return WORDS[id];
}
