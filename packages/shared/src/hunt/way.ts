import type { Hunt } from '@fishly/content';
import { firstSpot, guestStop } from './things/guest.ts';
import type { HuntMood } from './things/thing.ts';

/** A spot on the way of a great fish, and which way it swims there, in radians. */
export interface OnWay {
  x: number;
  z: number;
  heading: number;
}

interface Stretch {
  x: number;
  z: number;
  /** Metres from the start of the way to here. */
  from: number;
}

/** How often each corner is cut. Twice is round enough for the eye. */
const ROUNDS = 2;

/**
 * The way of a great fish over the sea, from the corners in the game data.
 * Page and room both work out from it where it is, so nothing is sent while it
 * swims.
 */
export class HuntWay {
  readonly length: number;
  readonly closed: boolean;
  private readonly spots: readonly Stretch[];

  constructor(way: Pick<Hunt['way'], 'corners' | 'closed' | 'stops'>) {
    const { corners } = way;
    const closed = way.closed ?? false;
    let line = corners.map(([x, z]) => ({ x, z }));
    const rounds = way.stops ? 0 : ROUNDS;
    for (let i = 0; i < rounds && line.length > 2; i++) line = cut(line, closed);
    if (closed && line[0]) line.push(line[0]);
    let from = 0;
    this.spots = line.map(({ x, z }, i) => {
      const before = line[i - 1];
      if (before) from += Math.hypot(x - before.x, z - before.z);
      return { x, z, from };
    });
    this.length = from;
    this.closed = closed;
  }

  /** Metres to a corner of a way whose corners are stops, by its place in the list. */
  stop(corner: number): number {
    return this.spots[corner]?.from ?? 0;
  }

  /** The corner of such a way that is nearest to so many metres along it. */
  stopAt(along: number): number {
    let best = 0;
    this.spots.forEach(({ from }, i) => {
      if (Math.abs(from - along) < Math.abs(this.stop(best) - along)) best = i;
    });
    return best;
  }

  /** The spot so many metres along. Round and round if it is closed, and else no farther than its ends. */
  at(along: number): OnWay {
    const { spots, length, closed } = this;
    const [first] = spots;
    if (!first || length === 0) return { x: first?.x ?? 0, z: first?.z ?? 0, heading: 0 };
    const metres = closed
      ? ((along % length) + length) % length
      : Math.min(length, Math.max(0, along));
    let low = 0;
    let high = spots.length - 1;
    while (high - low > 1) {
      const middle = (low + high) >> 1;
      if ((spots[middle]?.from ?? 0) <= metres) low = middle;
      else high = middle;
    }
    const a = spots[low] ?? first;
    const b = spots[high] ?? a;
    const share = b.from > a.from ? (metres - a.from) / (b.from - a.from) : 0;
    return {
      x: a.x + (b.x - a.x) * share,
      z: a.z + (b.z - a.z) * share,
      heading: Math.atan2(b.x - a.x, b.z - a.z),
    };
  }
}

/** Cuts each corner off a quarter of the way along its two sides. The ends of an open line stay. */
function cut(line: readonly { x: number; z: number }[], closed: boolean) {
  const between = (a: { x: number; z: number }, b: { x: number; z: number }, share: number) => ({
    x: a.x + (b.x - a.x) * share,
    z: a.z + (b.z - a.z) * share,
  });
  const out: { x: number; z: number }[] = [];
  const count = closed ? line.length : line.length - 1;
  for (let i = 0; i < count; i++) {
    const a = line[i];
    const b = line[(i + 1) % line.length];
    if (!a || !b) continue;
    if (!closed && i === 0) out.push(a);
    else out.push(between(a, b, 0.25));
    if (!closed && i === count - 1) out.push(b);
    else out.push(between(a, b, 0.75));
  }
  return out;
}

/** How far it has come: so many metres at some moment, and this fast since. */
export interface Going {
  along: number;
  speed: number;
  since: number;
}

export const goneBy = ({ along, speed, since }: Going, now: number): number =>
  along + speed * Math.max(0, now - since);

/** What a great fish is about while boats have to keep off its body: it lies at the surface. */
const AFLOAT: ReadonlySet<HuntMood> = new Set([
  'sleeps',
  'draws',
  'yawns',
  'shuts',
  'up',
  'rings',
  'walks',
  'cools',
  'glows',
  'pulls',
  'leans',
  'slips',
  'poses',
  'gapes',
  'bickers',
  'feeds',
  'lumbers',
  'sways',
  'rolls',
  'follows',
  'strays',
  'lands',
]);
export const liesAfloat = (mood: HuntMood): boolean => AFLOAT.has(mood);

const waysOf = new WeakMap<Hunt['way'], HuntWay>();
/** The way of a hunt. It is worked out once. */
export function wayOf({ way }: Pick<Hunt, 'way'>): HuntWay {
  const known = waysOf.get(way) ?? new HuntWay(way);
  waysOf.set(way, known);
  return known;
}

/** How high the water is that it lies in so many metres along its way; between two pools it is between their heights. */
export function waterOf({ way, lies = 0 }: Pick<Hunt, 'way' | 'lies'>, along: number): number {
  const { heights } = way;
  if (!heights) return lies;
  const line = wayOf({ way });
  const near = line.stopAt(along);
  const at = line.stop(near);
  const next = along > at ? near + 1 : near - 1;
  const span = Math.abs(line.stop(next) - at);
  const [here = 0, there = here] = [heights[near], heights[next]];
  return span > 0 ? here + (there - here) * (Math.abs(along - at) / span) : here;
}

/** Where one is as it comes up, in metres along its way. `turn` counts its visits. */
export function startOf({ way, thing }: Pick<Hunt, 'way' | 'thing'>, turn: number): number {
  const line = wayOf({ way });
  if (thing.kind === 'guest') return line.stop(firstSpot(thing, turn));
  return thing.kind === 'lamps' ? line.stop(thing.lamps.length - 1) : 0;
}

/** Where it is in words, its news and what is said to whoever comes near: for one on a tour those of its stop. */
export function placeWords(
  { way, thing, words }: Pick<Hunt, 'way' | 'thing' | 'words'>,
  along: number,
): { where: string; news: string; near: string } {
  if (thing.kind !== 'guest') return words;
  return guestStop(thing, wayOf({ way }).stopAt(along)) ?? words;
}

/** How far a spot is from the side of a body that lies at a place of its way, in metres. Below 0 inside it. */
export function fromBody(body: Hunt['body'], at: OnWay, x: number, z: number): number {
  const sin = Math.sin(at.heading);
  const cos = Math.cos(at.heading);
  let least = Number.POSITIVE_INFINITY;
  for (const [across, ahead, radius] of body) {
    const bodyX = at.x + sin * ahead + cos * across;
    const bodyZ = at.z + cos * ahead - sin * across;
    least = Math.min(least, Math.hypot(x - bodyX, z - bodyZ) - radius);
  }
  return least;
}
