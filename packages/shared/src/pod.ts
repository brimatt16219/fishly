import type { PodRules, SwallowRules } from '@fishly/content';
import type { QuestRecord } from './quests.ts';

/**
 * Where the travelling whales are (`packages/content/src/pod.ts`). It follows from the time
 * alone, which is handed in, so nothing is sent while they swim, and room and page agree.
 * Their clock goes once round while each place of the Swallow has had them, which is a whole
 * number of her rounds too: at every full hour they lie beside her.
 */

/** Kept as one more quest without an end: how many whole minutes somebody has kept them company. */
export const POD_RECORD = 'pod-company';
export const podMinutes = (quests: readonly QuestRecord[] | undefined): number =>
  quests?.find(({ quest }) => quest === POD_RECORD)?.count ?? 0;

interface Spot {
  x: number;
  z: number;
}

/** `comes`, `goes`: on their way to her and from her. `rests`: beside her. `along`: above her as she swims. */
export type PodPhase = 'comes' | 'rests' | 'along' | 'goes';

export interface PodNow {
  phase: PodPhase;
  /** Which crossing it is, and which place of the Swallow it goes to first. */
  crossing: number;
  /** Metres along the road that the first of them is. */
  metres: number;
  /** 0 at the surface, 1 out of sight: as they come up at the one end and go down at the other. */
  sunk: number;
  /** Seconds until they are gone. */
  left: number;
}

export interface WhaleNow extends Spot {
  facing: number;
}

const smooth = (t: number): number => t * t * (3 - 2 * t);

/** Pieces that each corner is rounded with. */
const BENDS = 6;

/** A line over the sea, measured, with its corners rounded. */
class Line {
  readonly length: number;
  private readonly spots: readonly (Spot & { from: number })[];

  constructor(corners: readonly Spot[], rounds: number) {
    const line = corners.flatMap((at, i) => {
      const [before, after] = [corners[i - 1], corners[i + 1]];
      if (!before || !after) return [at];
      const [a, b] = [toward(at, before, rounds), toward(at, after, rounds)];
      return Array.from({ length: BENDS + 1 }, (_, k) => {
        const [t, u] = [k / BENDS, 1 - k / BENDS];
        const [pa, pc, pb] = [u * u, 2 * u * t, t * t];
        return { x: a.x * pa + at.x * pc + b.x * pb, z: a.z * pa + at.z * pc + b.z * pb };
      });
    });
    let from = 0;
    this.spots = line.map((spot, i) => {
      const last = line[i - 1];
      if (last) from += Math.hypot(spot.x - last.x, spot.z - last.z);
      return { ...spot, from };
    });
    this.length = from;
  }

  /** A point so many metres along, or on past an end. */
  at(metres: number): Spot {
    const { spots } = this;
    let i = 0;
    while (i < spots.length - 2 && (spots[i + 1]?.from ?? 0) < metres) i++;
    const a = spots[i] ?? { x: 0, z: 0, from: 0 };
    const b = spots[i + 1] ?? a;
    const share = b.from > a.from ? (metres - a.from) / (b.from - a.from) : 0;
    return { x: a.x + (b.x - a.x) * share, z: a.z + (b.z - a.z) * share };
  }

  /** How far along the point nearest to a spot is. */
  nearest({ x, z }: Spot): number {
    let best = 0;
    let least = Number.POSITIVE_INFINITY;
    for (let along = 0; along <= this.length; along += 1) {
      const at = this.at(along);
      const away = Math.hypot(at.x - x, at.z - z);
      if (away >= least) continue;
      least = away;
      best = along;
    }
    return best;
  }
}

/** A spot so many metres from a corner toward the next, or less where the two are near. */
function toward(at: Spot, to: Spot, metres: number): Spot {
  const far = Math.hypot(to.x - at.x, to.z - at.z);
  const share = far > 0 ? Math.min(metres, far / 2.5) / far : 0;
  return { x: at.x + (to.x - at.x) * share, z: at.z + (to.z - at.z) * share };
}

/** How far ahead and behind the way a whale faces is taken from, in metres. */
const LOOKS = 14;
/** Seconds in which they get under way, and in which they come to rest. */
const EASES = 10;

/** How much of a leg is behind them, from 0 to 1. */
function share(since: number, lasts: number): number {
  const pace = 1 / (lasts - EASES);
  if (since < EASES) return (since * since * pace) / (2 * EASES);
  const left = lasts - since;
  if (left < EASES) return 1 - (left * left * pace) / (2 * EASES);
  return (since - EASES / 2) * pace;
}

/** The roads of the pod, measured. */
export class PodRoad {
  /** Seconds until all begins again. */
  readonly seconds: number;
  /** Seconds that one crossing takes, from coming up to going down. */
  readonly takes: number;
  private readonly rules: PodRules;
  private readonly up: number;
  private readonly under: number;
  /** Each with how far along its two rests are. */
  private readonly roads: readonly { line: Line; first: number; second: number }[];

  constructor(rules: PodRules, { up, under }: Pick<SwallowRules, 'up' | 'under'>) {
    this.rules = rules;
    this.up = up;
    this.under = under;
    this.seconds = rules.every * rules.roads.length;
    this.takes = rules.comes * 2 + up * 2 + under;
    this.roads = rules.roads.map((road, i) => {
      const next = rules.roads[(i + 1) % rules.roads.length] ?? road;
      const corners = [
        ...[...road.out].reverse(),
        road.rest,
        ...road.on,
        next.rest,
        ...next.out,
      ].map(([x, z]) => ({ x, z }));
      const line = new Line(corners, rules.rounds);
      const [first, second] = [road.rest, next.rest].map(([x, z]) => line.nearest({ x, z }));
      return { line, first: first ?? 0, second: second ?? 0 };
    });
  }

  /** What they do so many seconds into their clock, or nothing while they are away. */
  at(seconds: number): PodNow | undefined {
    const { comes, every, rises, roads, slack } = this.rules;
    const now = this.wrap(seconds + comes);
    const crossing = Math.floor(now / every) % roads.length;
    const into = now % every;
    const road = this.roads[crossing];
    if (into >= this.takes || !road) return undefined;
    const { line, first, second } = road;
    const left = this.takes - into;
    const told = { crossing, left, sunk: 1 - smooth(Math.min(1, into / rises, left / rises)) };
    const legs = [
      { phase: 'comes', lasts: comes, from: 0, to: first },
      { phase: 'rests', lasts: this.up - slack, from: first, to: first },
      { phase: 'along', lasts: this.under + slack * 2, from: first, to: second },
      { phase: 'rests', lasts: this.up - slack, from: second, to: second },
      { phase: 'goes', lasts: comes, from: second, to: line.length },
    ] as const;
    let since = into;
    for (const { phase, lasts, from, to } of legs) {
      if (since < lasts)
        return { ...told, phase, metres: from + (to - from) * share(since, lasts) };
      since -= lasts;
    }
    return undefined;
  }

  /** The second of their clock at which a crossing is so many seconds old, for tests and for looking at them. */
  into(crossing: number, seconds: number): number {
    return this.wrap(crossing * this.rules.every - this.rules.comes + seconds);
  }

  /** A point of a road, so many metres along it. It goes straight on past both ends, for those behind the first. */
  spot(crossing: number, metres: number): Spot {
    return this.roads[crossing]?.line.at(metres) ?? { x: 0, z: 0 };
  }

  /** Where each whale is, in the order of `whales`. */
  whales({ crossing, metres }: Pick<PodNow, 'crossing' | 'metres'>): WhaleNow[] {
    return this.rules.whales.map(({ behind, aside }) => {
      const along = metres - behind;
      const at = this.spot(crossing, along);
      const [back, on] = [this.spot(crossing, along - LOOKS), this.spot(crossing, along + LOOKS)];
      const facing = Math.atan2(on.x - back.x, on.z - back.z);
      const [x, z] = [at.x + Math.cos(facing) * aside, at.z - Math.sin(facing) * aside];
      return { x, z, facing };
    });
  }

  /** Whether a spot lies in the water behind them, where they were a little while ago. */
  inWake(seconds: number, x: number, z: number): boolean {
    const now = this.at(seconds);
    if (!now) return false;
    const { wake, whales } = this.rules;
    const before = this.at(seconds - wake.seconds);
    const last = Math.max(...whales.map(({ behind }) => behind));
    const from = Math.max(0, (before?.crossing === now.crossing ? before.metres : 0) - last);
    for (let along = now.metres; along >= from; along -= 2) {
      const at = this.spot(now.crossing, along);
      if (Math.hypot(at.x - x, at.z - z) <= wake.wide) return true;
    }
    return false;
  }

  /** Metres from a spot to the nearest whale, or nothing while they are away. */
  away(seconds: number, x: number, z: number): number | undefined {
    const now = this.at(seconds);
    return now && Math.min(...this.whales(now).map((at) => Math.hypot(at.x - x, at.z - z)));
  }

  private wrap(seconds: number): number {
    return ((seconds % this.seconds) + this.seconds) % this.seconds;
  }
}

/** From the room: how many whole minutes somebody has kept the whales company, and whether one has just passed. */
export interface PodMessage {
  minutes: number;
  passed?: true;
}
