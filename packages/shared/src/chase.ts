import type { ChaseRules, Weather } from '@fishly/content';
import type { Along, LineTrack } from './line.ts';
import { stream } from './random.ts';

/**
 * The old pike of the Long Way Down (`chase` in `packages/content/src/lines.ts`), who has
 * never once been first at the sea. While the river is high he comes after a raft. Along
 * the way the quick water goes by one side of each stone; everything that flees goes there
 * too, and a raft that leans the same way draws ahead. The room decides; a page works out
 * the same for itself, so that it need not wait to hear how it went.
 */

/** -1 leans left, 1 leans right, 0 is a raft whose riders do not agree. */
export type Way = -1 | 0 | 1;

/** Seconds that a word from a page may be on its way, and still count for when it was said. */
export const LEAN_LATE = 1;

export interface Gate {
  /** Metres along its leg. */
  s: number;
  /** Where the quick water goes. */
  side: -1 | 1;
  /** The river itself parts here: there is no stone to run into. */
  fork?: true;
}

/** What lies in the water of one leg. The same for everybody who knows the seed. */
export function gatesOf(track: LineTrack, rules: ChaseRules, seed: number, leg: number): Gate[] {
  const here = track.leg(leg);
  const from = track.indexOf(rules.from.leg);
  if (!here || leg < from || leg >= track.indexOf(rules.to)) return [];
  const long = track.long(leg);
  const random = stream(seed, `water ${here.id}`);
  const gates: Gate[] = [];
  let running = 0;
  const side = (): -1 | 1 => {
    const last = gates.at(-1)?.side;
    if (last === undefined) {
      running = 1;
      return random() < 0.5 ? -1 : 1;
    }
    // Never the same three times running, and rather the other than the same.
    const turns = random() < 0.6 || running >= 2;
    running = turns ? 1 : running + 1;
    if (!turns) return last;
    return last === 1 ? -1 : 1;
  };
  // The first stretch is for getting hold of the rail: only where the river parts does it count.
  if (leg !== from) {
    for (let s = rules.first; s <= long - rules.last; s += rules.every) {
      gates.push({ s, side: side() });
    }
  }
  if (here.next.length > 1) gates.push({ s: long - 0.5, side: side(), fork: true });
  return gates;
}

export type Verdict = 'quick' | 'stone' | 'slow';

/** How a raft came past something, by how it leaned. */
export function verdictOf({ side, fork }: Gate, way: Way): Verdict {
  if (way === side) return 'quick';
  return way === 0 || fork ? 'slow' : 'stone';
}

/** Metres that he is behind after a raft came past something. */
export function afterGate({ most, gains, loses }: ChaseRules, lead: number, how: Verdict): number {
  if (how === 'quick') return Math.min(most, lead + gains);
  return how === 'stone' ? lead - loses : lead;
}

/** Metres a second by which he draws nearer in a leg. */
export const closingIn = (track: LineTrack, { closes, pushes }: ChaseRules, leg: number): number =>
  track.leg(leg)?.id === pushes.leg ? pushes.closes : closes;

/** Where most of them lean. */
export function together(ways: Iterable<Way>): Way {
  let sum = 0;
  for (const way of ways) sum += way;
  if (sum === 0) return 0;
  return sum < 0 ? -1 : 1;
}

/** A chase as pages are told of it, beside where its raft is. */
export interface ChaseNow {
  seed: number;
  /** Seconds since it began: what a page says of its leaning is said in these. */
  time: number;
  /** Metres that he is behind. What was passed in the last `LEAN_LATE` seconds is not in it yet. */
  lead: number;
  /** How many lean. */
  riders: number;
  way: Way;
  /** How many small things have come aboard. */
  aboard: number;
}

interface Passed {
  time: number;
  gate: Gate;
}

/** One chase, as the room keeps it. */
export class Chase {
  readonly seed: number;
  time = 0;
  lead: number;
  aboard = 0;
  private readonly track: LineTrack;
  private readonly rules: ChaseRules;
  /** What each has said, oldest first. */
  private readonly leans = new Map<string, { time: number; way: Way }[]>();
  /** Stones that are past, and wait for words that are still on their way. */
  private passed: Passed[] = [];

  constructor(track: LineTrack, rules: ChaseRules, seed: number) {
    this.track = track;
    this.rules = rules;
    this.seed = seed;
    this.lead = rules.lead;
  }

  /** A rider leans. `time` is what their page had when they did, and is believed only so far back. */
  lean(id: string, way: Way, time: number): void {
    const said = this.leans.get(id) ?? [];
    const from = Math.max(this.time - LEAN_LATE, said.at(-1)?.time ?? 0);
    said.push({ way, time: Math.max(from, Math.min(this.time, time)) });
    // Of what lies before the time that is still open, only the newest is ever asked for.
    while (said.length > 1 && (said[1]?.time ?? 0) < this.time - LEAN_LATE * 2) said.shift();
    this.leans.set(id, said);
  }

  /** Where the raft leaned at a time, with these on it. */
  wayAt(time: number, riders: readonly string[]): Way {
    return together(
      riders.map((id) => {
        let way: Way = 0;
        for (const said of this.leans.get(id) ?? []) if (said.time <= time) way = said.way;
        return way;
      }),
    );
  }

  /** The raft went on from one spot to another in so many seconds. Tells how it ends, once it does. */
  step(
    from: Along,
    to: Along,
    seconds: number,
    riders: readonly string[],
  ): 'first' | 'passed' | undefined {
    const { track, rules } = this;
    const began = this.time;
    this.time += seconds;
    this.lead -= closingIn(track, rules, from.leg) * seconds;
    if (from.leg === to.leg) this.pass(from.leg, from.s, to.s, began - from.s / rules.speed);
    else {
      const long = track.long(from.leg);
      this.pass(from.leg, from.s, long, began - from.s / rules.speed);
      this.pass(to.leg, 0, to.s, began + (long - from.s) / rules.speed);
    }
    const isThere = track.leg(to.leg)?.id === rules.to;
    this.settle(isThere ? this.time : this.time - LEAN_LATE, riders);
    // Nothing is lost while there is a stone that may still have gone well.
    if (this.lead <= 0 && this.passed.length === 0) return 'passed';
    return isThere ? 'first' : undefined;
  }

  /** What lies between two spots of a leg is behind. `at` is the time at which the leg began. */
  private pass(leg: number, after: number, until: number, at: number): void {
    const { track, rules, seed } = this;
    for (const gate of gatesOf(track, rules, seed, leg)) {
      if (gate.s <= after || gate.s > until) continue;
      this.passed.push({ gate, time: at + gate.s / rules.speed });
    }
  }

  private settle(until: number, riders: readonly string[]): void {
    const done = this.passed.filter(({ time }) => time <= until);
    this.passed = this.passed.filter(({ time }) => time > until);
    for (const { gate, time } of done) {
      const how = verdictOf(gate, this.wayAt(time, riders));
      this.lead = afterGate(this.rules, this.lead, how);
      if (how === 'quick') this.aboard++;
    }
  }

  now(riders: readonly string[]): ChaseNow {
    const plain = (value: number): number => Math.round(value * 100) / 100;
    return {
      seed: this.seed,
      time: plain(this.time),
      lead: plain(this.lead),
      riders: riders.length,
      way: this.wayAt(this.time, riders),
      aboard: this.aboard,
    };
  }
}

/** Whether the river is high: it rains, or has rained within so many hours of the clock. */
export class HighWater {
  private dry = Number.POSITIVE_INFINITY;
  private last: number | undefined;

  tick(
    { weathers, after }: Pick<ChaseRules, 'weathers' | 'after'>,
    hour: number,
    weather: Weather,
  ): boolean {
    const passed = this.last === undefined ? 0 : (hour - this.last + 24) % 24;
    this.last = hour;
    this.dry = weathers.includes(weather) ? 0 : this.dry + passed;
    return this.dry < after;
  }
}

// ------------------------------------------------------------ what is kept of it

/** A record that is no quest: `count` is how often they were first, `found` the last day it was paid in full. */
export const CHASE_RECORD = 'old-pike';

export const chaseWins = (
  quests: readonly { quest: string; count: number }[] | undefined,
): number => quests?.find(({ quest }) => quest === CHASE_RECORD)?.count ?? 0;
