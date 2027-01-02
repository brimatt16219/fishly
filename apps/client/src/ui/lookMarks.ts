import type { MomentLook } from '@fishly/content';
import {
  closedBy,
  darkLeft,
  isSkyFull,
  lampsLit,
  lungesOf,
  type MomentKept,
  type MomentStep,
  maskOn,
  type ReelState,
  readyOf,
  ribbonOn,
  stainOf,
} from '@fishly/shared';
import { BLUE, CREAM, DARK, GOLD, GREEN, LIFT, ORANGE, PINK, SHADE, VIOLET } from './palette';
import { blank, fill, overlay, type Sprite, stamp } from './pixelArt';

/*
 * The moments of the older rods on the track (task 5.145). What one of them stands at is the same few
 * numbers for all (`LookPicture`), read off its rule; how that is drawn goes by its look (`DRAWN`).
 * All of them work by themselves, so nothing here asks for anything: it shows what is coming.
 */

export interface LookPicture {
  look: MomentLook;
  /** How near it is to its moment, or how far along, 0 to 1. */
  share: number;
  /** Of things that come one after another: how many have, and of how many. */
  count: number;
  of: number;
  /** Where on the track it is, for what has a place of its own. */
  at?: number;
  /** It works now, and not only comes. */
  isOn: boolean;
  /** Which of four pictures, for what moves. */
  tick: number;
}

interface Track {
  left: number;
  top: number;
  room: number;
  tall: number;
}
interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Steps in which a share is shown, so that the picture is not drawn anew each frame. */
const fine = (share: number): number => Math.floor(Math.min(1, Math.max(0, share)) * 20) / 20;
const placed = (at: number): number => Math.round(at * 200) / 200;

/** How a moment stands. `ahead`: where the fish will be, for a lamp that shows it. */
export function lookPicture(
  moment: MomentStep,
  own: MomentKept,
  { step, progress, bar }: ReelState,
  rate: number,
  ahead?: number,
): LookPicture | undefined {
  const { look } = moment;
  if (!look) return undefined;
  const tick = Math.floor((step / rate) * 6) % 4;
  const since = (step - own.at) / rate;
  const isOn = own.at > 0 && since >= 0 && since < 0.45;
  const plain = { look, count: 0, of: 1, tick, share: 0, isOn };
  switch (moment.kind) {
    case 'works':
      return { ...plain, share: fine(readyOf(moment, own)) };
    case 'closes':
      return { ...plain, share: placed(closedBy(moment, own)), isOn: own.count > 0 };
    case 'stairs':
      return { ...plain, count: own.count, of: moment.count, share: fine(progress) };
    case 'ribbons': {
      const ribbon = ribbonOn(moment, own, step);
      return { ...plain, count: own.count, ...(ribbon && { at: placed(ribbon.at) }) };
    }
    case 'pours':
      return { ...plain, share: fine(1 - own.held / moment.lasts), isOn: own.held < moment.lasts };
    case 'stains':
      return { ...plain, share: fine(stainOf(moment, own)) };
    case 'wisps':
      return { ...plain, count: own.count, of: moment.left };
    case 'poles': {
      const pushes = step >= moment.every && step % moment.every < moment.takes * 2;
      const share = fine((step % moment.every) / moment.every);
      return { ...plain, share, at: placed(bar), isOn: pushes };
    }
    case 'pricks':
      return { ...plain, share: fine((step - own.at) / moment.rests), count: own.count };
    case 'foresees':
      if (own.count === 0) return undefined;
      return { ...plain, isOn: true, ...(ahead !== undefined && { at: placed(ahead) }) };
    case 'masks': {
      const { face, share } = maskOn(moment, own);
      return { ...plain, count: face, of: 3, share: fine(share) };
    }
    case 'lamps':
      return {
        ...plain,
        count: isOn && own.done > 0 ? moment.count : lampsLit(moment, own),
        of: moment.count,
      };
    case 'echo':
      return { ...plain, at: placed(own.spot), isOn: own.count > 0 };
    case 'strikes':
      return { ...plain, count: own.count, of: moment.count, share: fine(readyOf(moment, own)) };
    case 'stabs':
      return {
        ...plain,
        count: lungesOf(moment, own) ?? 0,
        of: moment.count,
        share: fine(readyOf(moment, own)),
      };
    case 'eclipse': {
      const left = darkLeft(moment, own, step);
      return { ...plain, share: fine(left > 0 ? left : readyOf(moment, own)), isOn: left > 0 };
    }
    case 'aurora':
      return {
        ...plain,
        count: own.count,
        of: moment.count,
        share: fine(readyOf(moment, own)),
        isOn: isSkyFull(moment, own, step),
      };
    default:
      return undefined;
  }
}

type At = readonly [left: number, top: number];

const put = (
  sprite: Sprite,
  rows: readonly string[],
  colour: number,
  [left, top]: At,
  flip = false,
): void => {
  const picture = stamp(blank(rows[0]?.length ?? 0, rows.length), rows, colour, flip);
  overlay(sprite, picture, left, top);
};
const ROUND = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
] as const;
/** The same with a dark line round it. */
const edged = (
  sprite: Sprite,
  rows: readonly string[],
  colour: number,
  [left, top]: At,
  flip = false,
): void => {
  for (const [x, y] of ROUND) put(sprite, rows, DARK, [left + x, top + y], flip);
  put(sprite, rows, colour, [left, top], flip);
};

const BOLT = ['..##', '.##.', '####', '.##.', '##..', '#...'];
const CLOUD = ['...###...', '.#######.', '#########', '.#######.'];
const LADLE = ['#......', '#......', '#######', '.#####.', '..###..'];
const PIN = ['.#.', '###', '.#.', '.#.', '.#.'];
const LAMP = ['..#..', '.###.', '#####', '#####', '.###.'];
const BELL = ['..#..', '.###.', '.###.', '#####', '..#..'];
const FLOWER = ['.#.#.', '#####', '.###.', '#####', '.#.#.'];
const BRANCH = ['#.#.#', '.###.', '..#..', '..#..'];
const MOON = ['.###.', '#####', '#####', '#####', '.###.'];
const SLEEPER = ['.###.#', '######', '.###.#'];
const ZED = ['###', '..#', '.#.', '#..', '###'];
const FLAMES = [
  ['..#..', '.##..', '.###.'],
  ['..#..', '..##.', '.###.'],
] as const;
/** Three masks: shut eyes, slanted eyes, a smile. */
const MASKS = [
  ['.#####.', '#######', '#..#..#', '#######', '##...##', '.#####.'],
  ['.#####.', '#.###.#', '##.#.##', '#######', '###.###', '.#####.'],
  ['.#####.', '#.#.#.#', '#######', '#.###.#', '##...##', '.#####.'],
] as const;
const MASK_INKS = [BLUE, ORANGE, GOLD];
const PANES = [PINK, GOLD, BLUE, GREEN];
/** How far each row of a front of ice stands back. */
const ICE = [0, 2, 4, 2, 0, 3, 5, 3, 1];

type Draw = (sprite: Sprite, picture: LookPicture, track: Track, fish: Box) => void;
interface Drawn {
  /** Over the bar and under the fish. */
  under?: Draw;
  over?: Draw;
}

const within = ({ left, room }: Track, x: number, wide: number): number =>
  Math.min(left + room - wide, Math.max(left, x));
const middleOfFish = ({ left, width }: Box): number => left + Math.floor(width / 2);
/** Something over the fish, above the track. */
const overFish = (track: Track, fish: Box, wide: number): number =>
  within(track, fish.left + Math.floor((fish.width - wide) / 2), wide);

/** A column on the track, if it is on it. */
function column(
  sprite: Sprite,
  { left, top, room, tall }: Track,
  x: number,
  cut: number,
  ink: number,
) {
  if (x < left + 1 || x >= left + room - 1) return;
  fill(sprite, x - 1, top + cut, 3, tall - cut * 2, DARK);
  fill(sprite, x, top + cut, 1, tall - cut * 2, ink);
}

/** A thin line along the lower edge that comes in from both ends as something gets near. */
function near(sprite: Sprite, share: number, { left, top, room, tall }: Track, ink: number): void {
  const half = Math.round((share * room) / 2);
  fill(sprite, left, top + tall - 2, room, 2, DARK);
  fill(sprite, left, top + tall - 1, half, 1, ink);
  fill(sprite, left + room - half, top + tall - 1, half, 1, ink);
}

/** What has closed in from both ends. `back`: how far row `y` of its edge stands back. */
function ends(
  sprite: Sprite,
  share: number,
  { left, top, room, tall }: Track,
  [body, edge]: readonly [number, number],
  back: (y: number) => number,
): void {
  const wide = Math.round(share * room);
  for (let y = 0; y < tall; y++) {
    const long = wide - back(y);
    if (long < 1) continue;
    fill(sprite, left, top + y, long + 1, 1, DARK);
    fill(sprite, left + room - long - 1, top + y, long + 1, 1, DARK);
    fill(sprite, left, top + y, long, 1, body);
    fill(sprite, left + room - long, top + y, long, 1, body);
    fill(sprite, left + long - 1, top + y, 1, 1, edge);
    fill(sprite, left + room - long, top + y, 1, 1, edge);
  }
}

/** So many things in a row along the track, each in its place. */
function row(
  { left, room }: Track,
  of: number,
  each: (i: number, middle: number, wide: number) => void,
): void {
  const wide = room / of;
  for (let i = 0; i < of; i++) each(i, left + Math.round((i + 0.5) * wide), Math.floor(wide));
}

const DRAWN: Readonly<Record<MomentLook, Drawn>> = {
  // Courses of stone, with their joints.
  blocks: {
    under: (sprite, { share }, track) => {
      const { left, top, room, tall } = track;
      ends(sprite, share, track, [SHADE, CREAM], () => 0);
      const wide = Math.round(share * room);
      for (const y of [2, 5]) {
        fill(sprite, left, top + y, wide, 1, DARK);
        fill(sprite, left + room - wide, top + y, wide, 1, DARK);
      }
      for (let x = 4; x < wide - 1; x += 8) {
        for (const [y, off, high] of [
          [0, 0, 2],
          [3, 4, 2],
          [6, 0, tall - 6],
        ] as const) {
          if (x + off >= wide - 1) continue;
          fill(sprite, left + x + off, top + y, 1, high, DARK);
          fill(sprite, left + room - 1 - x - off, top + y, 1, high, DARK);
        }
      }
    },
  },
  // Steps that go up along the lower edge, as far as they are climbed in gold.
  stairway: {
    under: (sprite, { count, of }, { left, top, room, tall }) => {
      const wide = Math.floor(room / of);
      for (let i = 0; i < of; i++) {
        const high = 1 + Math.round((i / (of - 1)) * (tall - 4));
        const y = top + tall - high;
        fill(sprite, left + i * wide, y - 1, wide, high + 1, DARK);
        fill(sprite, left + i * wide, y, wide - 1, 1, i < count ? GOLD : LIFT);
      }
    },
  },
  // A ribbon that floats by.
  wish: {
    over: (sprite, { at, tick, count, isOn }, track, fish) => {
      const ink = count > 0 ? PINK : GOLD;
      if (at !== undefined) {
        const from = track.left + Math.round(at * track.room) - 8;
        for (let i = 0; i < 16; i++) {
          const x = from + i;
          if (x < track.left || x >= track.left + track.room) continue;
          const y = track.top + 3 + ([0, 1, 2, 1][((i >> 1) + tick) % 4] ?? 0);
          fill(sprite, x, y - 1, 1, 4, DARK);
          fill(sprite, x, y, 1, 2, i % 5 === 4 ? CREAM : ink);
        }
      }
      if (isOn) edged(sprite, FLOWER, GOLD, [overFish(track, fish, 5), 1]);
    },
  },
  // Water that runs down over all of the track, until it is through.
  spate: {
    under: (sprite, { share, isOn, tick }, { left, top, room, tall }) => {
      if (!isOn) return;
      for (let x = 2; x < room; x += 5) {
        const y = (x * 3 + tick * 2) % (tall - 1);
        fill(sprite, left + x, top, 1, tall, BLUE);
        fill(sprite, left + x, top + y, 1, 2, CREAM);
      }
      fill(sprite, left, top, room, 1, DARK);
      fill(sprite, left, top, Math.round(share * room), 1, CREAM);
    },
  },
  ladle: {
    under: (sprite, { share }, track) => near(sprite, share, track, ORANGE),
    over: (sprite, { share, isOn }, track, fish) => {
      const x = overFish(track, fish, 7);
      if (isOn) fill(sprite, x + 3, 6, 2, track.top - 2, ORANGE);
      edged(sprite, LADLE, CREAM, [x, 1]);
      fill(sprite, x + 1, 3, Math.round(share * 5), 1, ORANGE);
    },
  },
  coral: {
    under: (sprite, { count, of, isOn }, track) =>
      row(track, of, (i, x) => {
        const foot = track.top + track.tall;
        if (i >= count) {
          fill(sprite, x, foot - 2, 1, 2, LIFT);
          return;
        }
        const rows = isOn ? FLOWER : BRANCH;
        edged(sprite, rows, i % 2 === 0 ? PINK : ORANGE, [x - 2, foot - rows.length]);
      }),
  },
  // It runs down from the upper edge, farther the longer, and into the fish.
  bogwater: {
    under: (sprite, { share, tick }, { left, top, room }) => {
      fill(sprite, left, top, room, 1, DARK);
      for (let x = 1; x < room - 2; x += 4) {
        const long = Math.round(share * (2 + ((x * 7) % 6)));
        if (long > 0) fill(sprite, left + x, top, 2, long, VIOLET);
        if (share >= 1 && (x >> 2) % 4 === tick) fill(sprite, left + x, top + long, 1, 1, CREAM);
      }
    },
    over: (sprite, { share }, _, fish) => {
      const rows = Math.round(share * fish.height);
      for (let y = 0; y < rows; y++) {
        for (let x = (y % 2) + 1; x < fish.width - 1; x += 3) {
          fill(sprite, fish.left + x, fish.top + y, 1, 1, VIOLET);
        }
      }
    },
  },
  // Little lights about the fish, one for each clean catch.
  strays: {
    over: (sprite, { count, tick }, track, fish) => {
      for (let i = 0; i < count; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const x = within(track, middleOfFish(fish) + side * (7 + (i >> 1) * 5) - 1, 3);
        const y = track.top + 2 + ((i * 3 + tick) % 4);
        fill(sprite, x - 1, y - 1, 5, 5, DARK);
        fill(sprite, x, y, 3, 3, GREEN);
        fill(sprite, x + 1, y + 1, 1, 1, CREAM);
      }
    },
  },
  // The pole stands at the side of the bar it pushes from.
  ferry: {
    under: (sprite, { share, isOn, at = 0.5 }, track, fish) => {
      near(sprite, share, track, GOLD);
      if (!isOn) return;
      const bar = track.left + Math.round(at * track.room);
      const way = middleOfFish(fish) >= bar ? 1 : -1;
      const x = within(track, bar - way * 9, 3);
      const tall = track.top + track.tall;
      fill(sprite, x - 1, 0, 5, tall, DARK);
      fill(sprite, x, 0, 3, tall, ORANGE);
      fill(sprite, x + 1, 0, 1, tall, CREAM);
    },
  },
  pins: {
    over: (sprite, { share, isOn }, track, fish) => {
      if (share < 1 && !isOn) return;
      edged(sprite, PIN, isOn ? GOLD : CREAM, [overFish(track, fish, 3), isOn ? 5 : 1]);
    },
  },
  // Where the fish will be.
  lamplight: {
    under: (sprite, { at }, track) => {
      if (at === undefined) return;
      const x = within(track, track.left + Math.round(at * track.room) - 4, 9);
      fill(sprite, x, track.top, 9, track.tall, GOLD);
      fill(sprite, x + 2, track.top + 1, 5, track.tall - 2, CREAM);
    },
    over: (sprite, { at }, track) => {
      if (at === undefined) return;
      const x = within(track, track.left + Math.round(at * track.room) - 2, 5);
      edged(sprite, LAMP, GOLD, [x, 1]);
    },
  },
  faces: {
    under: (sprite, { share, count }, track) =>
      near(sprite, share, track, MASK_INKS[count] ?? CREAM),
    over: (sprite, { count }, track, fish) => {
      const x = overFish(track, fish, 7);
      edged(sprite, MASKS[count] ?? MASKS[0], MASK_INKS[count] ?? CREAM, [x, 1]);
    },
  },
  // Fire from where the fish was to where it is.
  trail: {
    under: (sprite, { at = 0.5, isOn, tick }, { left, top, room, tall }, fish) => {
      const was = left + Math.round(at * (room - 1));
      const is = middleOfFish(fish);
      const [from, to] = [Math.min(was, is), Math.max(was, is)];
      const ink = isOn ? GOLD : ORANGE;
      fill(sprite, from, top + tall - 2, to - from + 1, 2, ink);
      for (let x = from + 2; x <= to - 2; x += 5) {
        edged(sprite, FLAMES[((x >> 1) + tick) % 2] ?? FLAMES[0], ink, [x - 2, top + tall - 4]);
      }
    },
  },
  // The moon lies on the track, and is drawn to the fish.
  rake: {
    under: (sprite, { share, isOn }, track, fish) => {
      const middle = middleOfFish(fish);
      const isLeft = middle > track.left + track.room / 2;
      const far = isLeft ? track.left + 4 : track.left + track.room - 9;
      const x = Math.round(far + (middle - 2 - far) * share);
      const y = track.top + 2;
      for (let i = 1; i <= 3; i++) {
        fill(sprite, within(track, x + (isLeft ? -i : i) * 4, 3), y + 2, 3, 1, BLUE);
      }
      edged(sprite, MOON, isOn ? GOLD : CREAM, [within(track, x, 5), y]);
    },
  },
  // Both edges go up and down like a boat, and it nods off.
  cradle: {
    under: (sprite, { share, tick }, { left, top, room, tall }) => {
      const sway = [-1, 0, 1, 0][tick] ?? 0;
      for (let x = 0; x < room; x += 4) {
        const lean = Math.round((x / room - 0.5) * sway * 2);
        fill(sprite, left + x, top + 1 + lean, 2, 1, BLUE);
        fill(sprite, left + x, top + tall - 3 + lean, 2, 1, BLUE);
      }
      const half = Math.round((share * room) / 2);
      fill(sprite, left + (room >> 1) - half, top + tall - 1, half * 2, 1, CREAM);
    },
    over: (sprite, { isOn }, track, fish) => {
      if (isOn) edged(sprite, ZED, CREAM, [within(track, overFish(track, fish, 3) + 7, 3), 1]);
    },
  },
  whiteheat: {
    under: (sprite, { share, isOn, tick }, { left, top, room, tall }) => {
      const ink = share > 0.75 || isOn ? CREAM : share > 0.4 ? GOLD : ORANGE;
      const half = Math.round(((isOn ? 1 : share) * room) / 2);
      for (const y of [top, top + tall - 1]) {
        fill(sprite, left + (room >> 1) - half, y, half * 2, 1, ink);
      }
      if (!isOn) return;
      for (let x = 3; x < room - 3; x += 9) {
        fill(sprite, left + x, top + ((x + tick * 2) % (tall - 2)), 3, 2, CREAM);
      }
    },
  },
  // Rings that come in to the fish: everything listens.
  hush: {
    under: (sprite, { share, isOn }, track, fish) => {
      for (const i of [0, 1, 2]) {
        const apart = isOn ? 8 + i * 4 : Math.round((1 - share) * 24) + 8 + i * 6;
        for (const side of [-1, 1]) {
          const x = middleOfFish(fish) + side * apart;
          column(sprite, track, x, 1 + i, isOn ? CREAM : VIOLET);
        }
      }
    },
  },
  icing: {
    under: (sprite, { share, isOn }, track) => {
      ends(sprite, share, track, [BLUE, CREAM], (y) => ICE[y] ?? 0);
      if (!isOn) return;
      for (const y of [track.top, track.top + track.tall - 1]) {
        fill(sprite, track.left, y, track.room, 1, CREAM);
      }
    },
  },
  // Wind, then rain, then lightning.
  weather: {
    under: (sprite, { share, count, of, tick }, track) => {
      near(sprite, share, track, count % of === of - 1 ? GOLD : BLUE);
      const { left, top, room } = track;
      for (let x = 3; x < room - 5; x += 9) {
        const y = top + 1 + ((x + tick * 2) % 6);
        if (count % of === 0) fill(sprite, left + ((x + tick * 3) % (room - 5)), y, 5, 1, CREAM);
        else fill(sprite, left + x, y, 1, 2, BLUE);
      }
    },
    over: (sprite, { count, of, isOn }, track, fish) => {
      const x = overFish(track, fish, 9);
      if (isOn && count % of === 0) edged(sprite, BOLT, GOLD, [x + 3, 5]);
      edged(sprite, CLOUD, count % of === of - 1 ? VIOLET : CREAM, [x, 1]);
    },
  },
  // A crown that closes round the fish.
  crown: {
    under: (sprite, { share, isOn }, track, fish) => {
      const apart = isOn ? 2 : Math.round((1 - share) * 22) + 3;
      for (const [x, way] of [
        [fish.left - apart, 1],
        [fish.left + fish.width - 1 + apart, -1],
      ] as const) {
        column(sprite, track, x, 0, isOn ? CREAM : VIOLET);
        for (const y of [track.top + 1, track.top + track.tall - 2]) {
          fill(sprite, way > 0 ? x + 1 : x - 2, y, 2, 1, GOLD);
        }
      }
    },
    over: (sprite, { isOn }, track, fish) => {
      if (isOn) edged(sprite, BOLT, GOLD, [overFish(track, fish, 4), 2]);
    },
  },
  // It swings farther and farther, and its sound goes out to both sides, twice.
  bell: {
    under: (sprite, { share, count, isOn }, track, fish) => {
      near(sprite, share, track, GOLD);
      if (!isOn && count === 0) return;
      for (const side of [-1, 1]) {
        for (let i = 0; i <= count; i++) {
          column(sprite, track, middleOfFish(fish) + side * (9 + i * 6), 2, GOLD);
        }
      }
    },
    over: (sprite, { share, tick, isOn }, track, fish) => {
      const far = isOn || share > 0.8 ? 2 : share > 0.4 ? 1 : 0;
      const x = within(track, overFish(track, fish, 5) + ([-1, 0, 1, 0][tick] ?? 0) * far, 5);
      edged(sprite, BELL, isOn ? CREAM : GOLD, [x, 1]);
    },
  },
  // Coloured glass along the upper edge, in its lead.
  panes: {
    under: (sprite, { count, of, isOn }, track) =>
      row(track, of, (i, middle, wide) => {
        const from = middle - (wide >> 1);
        const tall = isOn ? track.tall : 4;
        fill(sprite, from, track.top, wide, tall, DARK);
        const ink = i < count ? (PANES[i % PANES.length] ?? CREAM) : LIFT;
        fill(sprite, from + 1, track.top, wide - 2, tall - 1, ink);
        if (i < count) fill(sprite, from + 1, track.top, 1, tall - 1, CREAM);
      }),
  },
  // Something very large goes by underneath, and then it pulls.
  deep: {
    under: (sprite, { share, isOn, tick }, track, fish) => {
      const { left, top, room, tall } = track;
      const middle = middleOfFish(fish);
      const half = Math.round((isOn ? 1 : share) * 34);
      for (let y = 0; y < 5; y++) {
        const wide = half - (4 - y) * 5;
        if (wide < 1) continue;
        const from = Math.max(left, middle - wide);
        const long = Math.min(left + room, middle + wide) - from;
        fill(sprite, from, top + tall - 5 + y, long, 1, y === 0 ? VIOLET : DARK);
      }
      if (!isOn) return;
      for (const side of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          column(sprite, track, middle + side * (26 - i * 5 - tick), 3, VIOLET);
        }
      }
    },
  },
  // Dark from both edges, a lamp over the fish, and whoever comes to it.
  sleepers: {
    under: (sprite, { count, of, isOn, share }, track, fish) => {
      const { left, top, room, tall } = track;
      const dark = isOn ? 3 : Math.round((count / of) * 2);
      fill(sprite, left, top, room, dark, DARK);
      fill(sprite, left, top + tall - dark, room, dark, DARK);
      for (let i = 0; i < Math.min(of, count + 1); i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const away = i < count ? 0 : Math.round((1 - share) * 20);
        const x = middleOfFish(fish) + side * (11 + (i >> 1) * 9 + away) - 3;
        if (x <= left || x + 7 > left + room) continue;
        edged(sprite, SLEEPER, i < count ? CREAM : VIOLET, [x, top + 3], side > 0);
      }
    },
    over: (sprite, { isOn }, track, fish) =>
      edged(sprite, LAMP, isOn ? CREAM : GOLD, [overFish(track, fish, 5), 1]),
  },
};

export function drawLooks(
  sprite: Sprite,
  looks: readonly LookPicture[],
  layer: keyof Drawn,
  track: Track,
  fish: Box,
): void {
  for (const picture of looks) DRAWN[picture.look][layer]?.(sprite, picture, track, fish);
}
