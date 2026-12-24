import type { Follower, Walker, WalkerAct, WalkerSpot, WalkerThing } from '@fishly/content';

/**
 * People who go about their day (`packages/content/src/walkers.ts`). Where
 * each of them is follows from the hour alone, so every page has them in the
 * same place and nothing of it is sent. They are only to be looked at: no rule
 * of the game knows of them, and nobody is in their way.
 */

/** Where somebody is and what they are at. */
export interface WalkerStand {
  x: number;
  y: number;
  z: number;
  /** Which way they face, in radians: 0 is +z. */
  facing: number;
  doing: WalkerAct | 'walk';
  /** Seconds they have been at it, and metres they have walked since they last stood still. */
  since: number;
  gone: number;
  with?: WalkerThing | undefined;
  /** Indoors, and not to be seen. */
  away: boolean;
}

interface Spot {
  x: number;
  y: number;
  z: number;
}

/** A piece of the day: a straight walk, or a while in one place. Times are seconds since midnight. */
interface Piece {
  from: number;
  until: number;
  a: Spot;
  b: Spot;
  facing: number;
  doing: WalkerStand['doing'];
  /** Metres walked before this piece, since they last stood still. */
  before: number;
  with: WalkerThing | undefined;
  away: boolean;
}

/** A whole day of somebody's, from the hour it begins. */
export interface WalkerDay {
  pieces: readonly Piece[];
  /** Seconds in a game hour. */
  hour: number;
}

const HOURS = 24;

/** The end of a line of pieces: where somebody is, and since when. */
interface Tip {
  time: number;
  at: Spot;
  facing: number;
  gone: number;
}

/**
 * Lays out somebody's day, piece by piece. `middle` is that of their town,
 * which their spots are written round, and `hour` how long one lasts, in seconds.
 */
export function layDay(
  { day, speed }: Pick<Walker, 'day' | 'speed'>,
  middle: { x: number; z: number },
  hour: number,
): WalkerDay {
  const spot = ([x, z, y]: WalkerSpot, from: Spot): Spot => ({
    x: middle.x + x,
    z: middle.z + z,
    y: y ?? from.y,
  });
  const walk = (pieces: Piece[], tip: Tip, to: Spot, thing?: WalkerThing): Tip => {
    const long = Math.hypot(to.x - tip.at.x, to.z - tip.at.z);
    if (long < 0.01) return tip;
    const facing = Math.atan2(to.x - tip.at.x, to.z - tip.at.z);
    const time = tip.time + long / speed;
    pieces.push({
      ...{ from: tip.time, until: time, a: tip.at, b: to, facing, doing: 'walk' },
      ...{ before: tip.gone, with: thing, away: false },
    });
    return { time, at: to, facing, gone: tip.gone + long };
  };
  const stay = (
    pieces: Piece[],
    tip: Tip,
    seconds: number,
    { act, turn, with: thing }: { act: WalkerAct; turn?: number; with?: WalkerThing },
    away = false,
  ): Tip => {
    if (seconds <= 0) return tip;
    const facing = turn === undefined ? tip.facing : (turn * Math.PI) / 180;
    const time = tip.time + seconds;
    const { at } = tip;
    pieces.push({
      ...{ from: tip.time, until: time, a: at, b: at, facing, doing: act },
      ...{ before: 0, with: thing, away },
    });
    return { time, at, facing, gone: 0 };
  };

  // Everybody begins where the last part of their day has left them.
  const ways = day.flatMap(({ there = [] }) => there);
  const last = ways.at(-1) ?? [0, 0];
  const height = ways.flatMap(([, , y]) => y ?? []).at(-1) ?? 0;
  const first = day[0]?.from ?? 0;
  let tip: Tip = {
    time: first * hour,
    at: spot(last, { x: 0, y: height, z: 0 }),
    facing: 0,
    gone: 0,
  };
  const pieces: Piece[] = [];
  day.forEach((stretch, i) => {
    const until = (day[i + 1]?.from ?? first + HOURS) * hour;
    for (const to of stretch.there ?? []) tip = walk(pieces, tip, spot(to, tip.at), stretch.with);
    const base = tip.at;
    const goRound = (into: Piece[], from: Tip): Tip => {
      let now = from;
      for (const leg of stretch.round ?? []) {
        now =
          'to' in leg
            ? walk(into, now, spot(leg.to, now.at), leg.with)
            : stay(into, now, leg.seconds, leg);
      }
      return walk(into, now, base);
    };
    const takes = goRound([], tip).time - tip.time;
    // As many whole rounds as there is time for.
    if (takes > 0) while (tip.time + takes <= until) tip = goRound(pieces, tip);
    tip = stay(pieces, tip, until - tip.time, stretch.rests ?? { act: 'stand' }, stretch.away);
  });
  return { pieces, hour };
}

/** Where somebody is at an hour of the game's day, which may lie past midnight or before. */
export function walkerAt({ pieces, hour }: WalkerDay, at: number): WalkerStand {
  const [first] = pieces;
  if (!first) throw new Error('Nobody has a day with nothing in it');
  const length = HOURS * hour;
  const time = first.from + ((((at * hour - first.from) % length) + length) % length);
  // The first that is not over yet, by halves.
  let [low, high] = [0, pieces.length - 1];
  while (low < high) {
    const middle = (low + high) >> 1;
    if ((pieces[middle]?.until ?? 0) > time) high = middle;
    else low = middle + 1;
  }
  const piece = pieces[low] ?? first;
  const since = Math.max(0, time - piece.from);
  const share = Math.min(1, since / (piece.until - piece.from));
  const { a, b } = piece;
  const long = Math.hypot(b.x - a.x, b.z - a.z);
  return {
    x: a.x + (b.x - a.x) * share,
    y: a.y + (b.y - a.y) * share,
    z: a.z + (b.z - a.z) * share,
    facing: piece.facing,
    doing: piece.doing,
    since,
    gone: piece.before + long * share,
    with: piece.with,
    away: piece.away,
  };
}

/** How many seconds something is behind whom it follows, at an hour. It changes over a minute of the day, not at once. */
export function lagAt(lags: Follower['lags'], at: number, hour: number): number {
  const wrapped = ((at % HOURS) + HOURS) % HOURS;
  const begun = lags.filter(({ from }) => from <= wrapped).length;
  const now = lags[begun - 1] ?? lags.at(-1);
  const before = lags[begun - 2] ?? lags.at(-1);
  if (!now || !before) return 0;
  const gone = (((wrapped - now.from + HOURS) % HOURS) * hour) / CHANGES;
  return before.seconds + (now.seconds - before.seconds) * Math.min(1, gone);
}
/** Seconds in which it does. */
const CHANGES = 8;

/** Where something is that goes after a walker, or before them. */
export function followerAt(
  { lags, beside: [ahead, aside], rides }: Pick<Follower, 'lags' | 'beside' | 'rides'>,
  day: WalkerDay,
  at: number,
): WalkerStand {
  const stand = walkerAt(day, at - lagAt(lags, at, day.hour) / day.hour);
  const [s, c] = [Math.sin(stand.facing), Math.cos(stand.facing)];
  return {
    ...stand,
    x: stand.x + s * ahead + c * aside,
    y: stand.y + (rides?.up ?? 0),
    z: stand.z + c * ahead - s * aside,
    ...(rides && { doing: rides.act ?? stand.doing, with: rides.with }),
  };
}
