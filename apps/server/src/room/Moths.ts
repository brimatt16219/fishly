import { MOTHS, type MothRules, type TimeOfDay } from '@fishly/content';
import { MOTH_ODDS } from '@fishly/content/secret';
import { type Moth, type MothSeen, mothAt, mothKind, netTakes, stream } from '@fishly/shared';

interface Flying extends Moth {
  /** When its flight began, and when it leaves the wood. */
  at: number;
  until: number;
  from?: { x: number; z: number };
}

/** What a swing did: the moths in the net, and those that fled from it. */
export interface Swung {
  caught: Moth[];
  startled: MothSeen[];
}

/** A page sees a moth where it was a moment ago: as far back as that is allowed, in seconds, and how much more reach. */
const BEHIND = [0, 0.12, 0.25, 0.38] as const;
const SLACK = 0.3;

/**
 * The moths of Mothwick Wood in one room, the same for everybody there: how
 * many are about by the hour, where each is, and who has it in the net first.
 * Times are in seconds.
 */
export class Moths {
  private readonly flying = new Map<string, Flying>();
  private readonly swungAt = new Map<string, number>();
  private readonly seed: () => number;
  private readonly rules: MothRules;
  private count = 0;
  private nextAt = 0;

  constructor(seed: () => number, rules: MothRules = MOTHS) {
    this.seed = seed;
    this.rules = rules;
  }

  /** All that are about, as a page is told of them. */
  all(now: number): MothSeen[] {
    return [...this.flying.values()].map((moth) => this.seen(moth, now));
  }

  private seen({ id, kind, seed, at, from }: Flying, now: number): MothSeen {
    return { id, kind, seed, ago: now - at, ...(from && { from }) };
  }

  /** Lets one more come where there are too few for the hour, and the oldest go where there are too many. */
  tick(now: number, time: TimeOfDay): { come?: MothSeen; gone: string[] } {
    const { about, shares, every } = MOTH_ODDS;
    const gone = [...this.flying.values()].filter(({ until }) => now > until).map(({ id }) => id);
    if (this.flying.size - gone.length > about[time]) {
      const [oldest] = [...this.flying.keys()].filter((id) => !gone.includes(id));
      if (oldest) gone.push(oldest);
    }
    for (const id of gone) this.flying.delete(id);
    if (this.flying.size >= about[time] || now < this.nextAt) return { gone };
    // An empty wood fills quickly, as at dusk; after that they come one by one.
    this.nextAt = now + (this.flying.size < about[time] / 2 ? 1 : every);
    const seed = this.seed();
    const moth: Flying = {
      id: String(++this.count),
      kind: mothKind(shares[time], seed),
      seed,
      at: now,
      // Some stay longer than others, so that the wood never empties all at once.
      until: now + this.rules.stays * (0.6 + 0.8 * stream(seed, 'stays')()),
    };
    this.flying.set(moth.id, moth);
    return { come: this.seen(moth, now), gone };
  }

  /** Somebody's net goes round. Nothing at all if they have only just swung it. */
  swing(
    by: string,
    from: { x: number; z: number; facing: number },
    now: number,
  ): Swung | undefined {
    // The page counts the same rest, and may be a little quick.
    if (now - (this.swungAt.get(by) ?? Number.NEGATIVE_INFINITY) < this.rules.rests * 0.8) {
      return undefined;
    }
    this.swungAt.set(by, now);
    const caught = [...this.flying.values()].filter((moth) =>
      BEHIND.some((back) => {
        const spot = mothAt(this.rules, moth, now - moth.at - back);
        return netTakes(this.rules, from, spot, SLACK);
      }),
    );
    for (const { id } of caught) this.flying.delete(id);
    const startled = caught.length > 0 ? [] : this.startle(from, now);
    return { caught: caught.map(({ id, kind, seed }) => ({ id, kind, seed })), startled };
  }

  private startle(from: { x: number; z: number }, now: number): MothSeen[] {
    const near = [...this.flying.values()].flatMap((moth) => {
      const spot = mothAt(this.rules, moth, now - moth.at);
      return Math.hypot(spot.x - from.x, spot.z - from.z) <= this.rules.startles
        ? [{ moth, spot }]
        : [];
    });
    return near.map(({ moth, spot }) => {
      moth.seed = this.seed();
      moth.at = now;
      moth.from = { x: spot.x, z: spot.z };
      return this.seen(moth, now);
    });
  }

  left(by: string): void {
    this.swungAt.delete(by);
  }
}
