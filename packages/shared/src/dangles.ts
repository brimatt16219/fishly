import type { DangleBridge, DangleId, DangleIsle, DanglesRules } from '@fishly/content';
import { smooth } from './placetest/messages.ts';
import { inside } from './walk.ts';

/**
 * The Dangles: isles that hang on lines from the clouds, as the page and the room both
 * reckon them. A cloud holds each by a line that swings. Tug in time with it, and it thinks
 * that it has a bite: the whole isle goes up one height with everybody on it, hangs there
 * for a while and comes down again. Bridges hold only between isles that hang level, and
 * the water of a higher one falls into the pond of a lower one. All times are the room's.
 */

/** How an isle hangs: it is on its way from one height to another, or was. */
export interface DangleHang {
  from: number;
  to: number;
  /** When it sets out, which is told before. */
  at: number;
  /** When the cloud loses interest. Nothing for one that is where it rests. */
  until?: number;
}

export type Hangs = Readonly<Partial<Record<DangleId, DangleHang>>>;
/** What has been tugged at a line: how many good ones, and how many hands were at it. */
export type Tugged = Readonly<Partial<Record<DangleId, { count: number; hands: number }>>>;

/** From the browser. */
export type DanglesRequest =
  /** A tug at the line whose post the player stands at, by the room's clock. */
  | { type: 'tug'; at: number }
  /** Something to be hung on the loose line, for whoever has a quest that asks for it, and a pull at it. */
  | { type: 'bait' }
  | { type: 'pull' };

/** What becomes of a bait on the loose line. */
export const BAIT_NEWS = ['hung', 'twitch', 'bite', 'early', 'missed', 'down'] as const;
export type BaitNews = (typeof BAIT_NEWS)[number];

/** From the room. `now` is its clock as it was sent. */
export type DanglesMessage =
  | { type: 'view'; now: number; hangs: Hangs; tugged: Tugged }
  /** Somebody tugged, in time or not. */
  | { type: 'tugged'; isle: DangleId; id: string; good: boolean }
  /** The bobber has a bite: whoever is in it is taken up this many seconds after `at`. */
  | { type: 'ride'; now: number; at: number }
  /** To the one whose bait it is, as it happens: nobody is told of a bite before it comes. */
  | { type: 'bait'; news: BaitNews }
  /** The player has come up. */
  | { type: 'caught' };

export function readDanglesRequest(value: unknown): DanglesRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, at } = value as Record<string, unknown>;
  if (type === 'bait' || type === 'pull') return { type };
  if (type !== 'tug' || typeof at !== 'number' || !Number.isFinite(at)) return undefined;
  return { type, at };
}

export const dangleIsle = (rules: DanglesRules, id: DangleId): DangleIsle | undefined =>
  rules.isles.find((isle) => isle.id === id);

/** How many heights up an isle hangs, and whether it hangs still. */
export function hungAt(
  rules: DanglesRules,
  hangs: Hangs,
  id: DangleId,
  now: number,
): { height: number; isStill: boolean } {
  const hang = hangs[id];
  if (!hang) return { height: dangleIsle(rules, id)?.rest ?? 0, isStill: true };
  const { from, to, at } = hang;
  return {
    height: from + (to - from) * smooth((now - at) / rules.rises),
    isStill: from === to || now < at || now >= at + rules.rises,
  };
}

/** Metres that an isle hangs over where the map has it. */
export const isleLift = (rules: DanglesRules, hangs: Hangs, id: DangleId, now: number): number =>
  (hungAt(rules, hangs, id, now).height - (dangleIsle(rules, id)?.rest ?? 0)) * rules.height;

/** Whether a bridge holds: both its ends still, and level. Steps always do. */
export function holds(
  rules: DanglesRules,
  hangs: Hangs,
  { a, b, stair }: Pick<DangleBridge, 'a' | 'b' | 'stair'>,
  now: number,
): boolean {
  if (stair) return true;
  const [one, other] = [hungAt(rules, hangs, a, now), hungAt(rules, hangs, b, now)];
  return one.isStill && other.isStill && Math.abs(one.height - other.height) < 0.01;
}

/** The bridges that hold, by their ids, for the ways of the map. */
export const bridgesHeld = (rules: DanglesRules, hangs: Hangs, now: number): string[] =>
  rules.bridges.filter((bridge) => holds(rules, hangs, bridge, now)).map(({ id }) => id);

/** The isle a spot is on. */
export const isleAt = (rules: DanglesRules, x: number, z: number): DangleIsle | undefined =>
  rules.isles.find(({ outline }) => inside(outline, x, z));

/** The isle whose pond a spot is in. */
export const pondAt = (rules: DanglesRules, x: number, z: number): DangleIsle | undefined =>
  rules.isles.find(({ pond }) => pond && inside(pond.outline, x, z));

/** The bridge or the steps that a spot is on, off the ground of either isle. */
export function bridgeAt(rules: DanglesRules, x: number, z: number): DangleBridge | undefined {
  if (isleAt(rules, x, z)) return undefined;
  return rules.bridges.find((bridge) => {
    const angle = (bridge.turn * Math.PI) / 180;
    const [dx, dz] = [x - bridge.x, z - bridge.z];
    const along = dx * Math.sin(angle) + dz * Math.cos(angle);
    const aside = dx * Math.cos(angle) - dz * Math.sin(angle);
    return Math.abs(along) < 4.6 && Math.abs(aside) < 1.6;
  });
}

/** The isle whose post is in reach of a spot. */
export const postAt = (
  rules: DanglesRules,
  x: number,
  z: number,
  slack = 0,
): DangleIsle | undefined =>
  rules.isles.find(({ post }) => post && Math.hypot(post.x - x, post.z - z) <= rules.reach + slack);

/** Which isles have their water fall into the pond of one now: those beside it that hang higher. */
export function fallsInto(
  rules: DanglesRules,
  hangs: Hangs,
  id: DangleId,
  now: number,
): DangleId[] {
  const { height, isStill } = hungAt(rules, hangs, id, now);
  if (!isStill) return [];
  return rules.falls
    .filter(({ from, to }) => {
      if (to !== id) return false;
      const over = hungAt(rules, hangs, from, now);
      return over.isStill && over.height > height + 0.5;
    })
    .map(({ from }) => from);
}

/** Whether what falls into the pond of an isle has come down through another isle on its way. */
export const fallsThrough = (
  rules: DanglesRules,
  hangs: Hangs,
  id: DangleId,
  now: number,
): boolean =>
  fallsInto(rules, hangs, id, now).some((over) => fallsInto(rules, hangs, over, now).length > 0);

/**
 * What water a line that is thrown into a pond lies in. What bites there is what lives there
 * and what is falling into it: of every so many fish some come only where two waters meet, and
 * the rest are of either. `chance` and `which` are two draws from 0 to 1.
 */
export function mixedWater(
  rules: DanglesRules,
  hangs: Hangs,
  id: DangleId,
  now: number,
  chance: number,
  which: number,
): string | undefined {
  const own = dangleIsle(rules, id)?.pond?.habitat;
  const falling = fallsInto(rules, hangs, id, now);
  if (!own || falling.length === 0) return own;
  if (chance >= 1 - rules.through.share && fallsThrough(rules, hangs, id, now)) {
    return rules.through.habitat;
  }
  if (chance < rules.met.share) return rules.met.habitat;
  const from = [own, ...falling.flatMap((one) => dangleIsle(rules, one)?.pond?.habitat ?? [])];
  return from[Math.min(from.length - 1, Math.floor(which * from.length))];
}

/** How far through a swing a line is, from 0 at one end to 1 at the same end again. */
export const swingOf = ({ swings }: Pick<DanglesRules, 'swings'>, now: number): number => {
  const share = now / swings;
  return share - Math.floor(share);
};

/** The number of the swing that a moment is nearest to the end of. */
export const swingNear = ({ swings }: Pick<DanglesRules, 'swings'>, at: number): number =>
  Math.round(at / swings);

/** Whether a tug at this moment comes as the line is at the end of its swing. */
export function isTimely(rules: Pick<DanglesRules, 'swings' | 'window'>, at: number): boolean {
  const share = swingOf(rules, at);
  return Math.min(share, 1 - share) * rules.swings <= rules.window;
}

/** How often an isle waits for somebody on one of its bridges, and seconds each time. For a fish it waits as long as it takes. */
const WAITS_ON_BRIDGE = 6;
const WAIT = 1.2;

/** Seconds that a tug may have been under way: more than that is not believed. */
const LATE = 0.8;

interface Pulled {
  count: number;
  /** Who tugged in which swing: once is enough for each. */
  last: Map<string, number>;
  at: number;
}

/** What the lines have to know of who is up there. */
export interface UpThere {
  /** Somebody has a fish on: on this isle, or in its pond. */
  isFighting(isle: DangleId): boolean;
  /** Somebody is on one of its bridges. */
  isCrossed(isle: DangleId): boolean;
}

/** The lines of the Dangles for a whole room: who tugs, what goes up, and when it comes down again. */
export class DangleLines {
  private readonly rules: DanglesRules;
  private readonly hung: Partial<Record<DangleId, DangleHang>> = {};
  private readonly pulled = new Map<DangleId, Pulled>();
  /** How often each has put off its way for somebody on a bridge. */
  private readonly waited = new Map<DangleId, number>();
  /** Goes up whenever something changed that a page has to know. */
  version = 0;

  constructor(rules: DanglesRules) {
    this.rules = rules;
  }

  get hangs(): Hangs {
    return this.hung;
  }

  get tugged(): Tugged {
    return Object.fromEntries(
      [...this.pulled].map(([id, { count, last }]) => [id, { count, hands: last.size }]),
    );
  }

  /** Whether an isle can be tugged at now: it hangs still, is not about to move, and there is a height above it. */
  canRise(id: DangleId, now: number): boolean {
    const isle = dangleIsle(this.rules, id);
    if (!isle?.post) return false;
    const hang = this.hung[id];
    if (!hang) return isle.rest < this.rules.heights;
    if (now < hang.at + this.rules.rises || hang.to >= this.rules.heights) return false;
    // Nobody tugs at what has been told to come down.
    return hang.until === undefined || now < hang.until;
  }

  /** A hand at a line. Says whether it came in time, or nothing if there is nothing to tug at. */
  tug(id: DangleId, who: string, said: number, now: number): boolean | undefined {
    if (!this.canRise(id, now)) return undefined;
    const { rules } = this;
    const at = Math.min(now, Math.max(now - LATE, said));
    const swing = swingNear(rules, at);
    const pulled = this.pulled.get(id) ?? { count: 0, last: new Map<string, number>(), at: now };
    const isGood = isTimely(rules, at) && pulled.last.get(who) !== swing;
    // A slip costs one of those that were good.
    pulled.count = Math.max(0, pulled.count + (isGood ? 1 : -1));
    pulled.last.set(who, swing);
    pulled.at = now;
    this.pulled.set(id, pulled);
    this.version += 1;
    if (pulled.count >= rules.tugs) this.bites(id, now);
    return isGood;
  }

  private bites(id: DangleId, now: number): void {
    const { rules } = this;
    const from = this.hung[id]?.to ?? dangleIsle(rules, id)?.rest ?? 0;
    const at = now + rules.warns.up;
    this.hung[id] = { from, to: from + 1, at, until: at + rules.rises + rules.hangs };
    this.pulled.delete(id);
    this.version += 1;
  }

  /** Call it several times a second. */
  tick(now: number, up: UpThere): void {
    const { rules } = this;
    for (const [id, { at }] of this.pulled) {
      if (now - at < rules.forgets) continue;
      this.pulled.delete(id);
      this.version += 1;
    }
    for (const id of Object.keys(this.hung) as DangleId[]) {
      const hang = this.hung[id];
      if (!hang) continue;
      // It never sets out with a fish on a line there, or somebody on one of its bridges.
      const isDue = now < hang.at && now > hang.at - 0.5;
      const waited = this.waited.get(id) ?? 0;
      const isCrossed = isDue && waited < WAITS_ON_BRIDGE && up.isCrossed(id);
      if (isDue && (isCrossed || up.isFighting(id))) {
        if (isCrossed) this.waited.set(id, waited + 1);
        const late = now + WAIT - hang.at;
        hang.at += late;
        if (hang.until !== undefined) hang.until += late;
        this.version += 1;
      }
      const rest = dangleIsle(rules, id)?.rest ?? 0;
      if (hang.until !== undefined && now >= hang.until) {
        this.hung[id] = { from: hang.to, to: rest, at: now + rules.warns.down };
        this.pulled.delete(id);
        this.version += 1;
      } else if (hang.until === undefined && now >= hang.at + rules.rises) {
        delete this.hung[id];
        this.version += 1;
      }
      if (now >= hang.at) this.waited.delete(id);
    }
  }

  /** For looking at things: hangs an isle at a height at once. */
  force(id: DangleId, height: number, now: number): void {
    const isle = dangleIsle(this.rules, id);
    if (!isle?.post) return;
    const to = Math.max(0, Math.min(this.rules.heights, Math.round(height)));
    if (to === isle.rest) delete this.hung[id];
    else {
      const at = now - this.rules.rises;
      this.hung[id] = { from: to, to, at, until: now + this.rules.hangs };
    }
    this.pulled.delete(id);
    this.version += 1;
  }
}
