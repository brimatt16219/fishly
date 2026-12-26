import type { SwallowRules } from '@fishly/content';
import { type Pose, SwallowRoad, type Swimming, swallowSeconds } from '@fishly/shared';
import { Carrier } from './Carrier.ts';
import type { Afloat } from './Fleet.ts';

/** One road for each set of rules: it takes a moment to measure, and never changes. */
const roads = new WeakMap<SwallowRules, SwallowRoad>();
function roadOf(rules: SwallowRules): SwallowRoad {
  const road = roads.get(rules) ?? new SwallowRoad(rules);
  roads.set(rules, road);
  return road;
}

/** Where she counts as lying while she is under water: out of the way of everything afloat. */
const NOWHERE: Pose = { x: 0, z: 99_999, facing: 0 };

/**
 * The back of the Swallow, as the room has it: a place that boats lie against and players
 * climb onto, for as long as she is up. What goes on inside of her is `Swallow.ts`.
 */
export class SwallowCarrier extends Carrier<SwallowRules> {
  readonly road: SwallowRoad;
  private readonly now: () => number;
  /** Development tools: seconds she has been moved on by. */
  private shift = 0;
  /**
   * Whether she shows. It is turned only by the room, between two moves, once everybody
   * on her has been taken in: nobody is ever left standing on a whale that has gone.
   */
  isOut = false;

  /** `now` gives milliseconds since 1970. */
  constructor(rules: SwallowRules, now: () => number = () => Date.now()) {
    super(rules);
    this.road = roadOf(rules);
    this.now = now;
  }

  /** Seconds into her round, which the pages are told now and then. */
  get seconds(): number {
    const { seconds } = this.road;
    return (((swallowSeconds(this.rules, this.now()) + this.shift) % seconds) + seconds) % seconds;
  }

  /** Where she swims, up or under. */
  get swims(): Swimming {
    return this.road.at(this.seconds);
  }

  /** Whether one gets on and off her, in and out: she lies still, with her mouth open. */
  get isOpen(): boolean {
    return this.isOut && this.swims.phase === 'up';
  }

  override get at(): Pose {
    if (!this.isOut) return NOWHERE;
    const { x, z, facing } = this.road.at(this.road.opensAt(this.swims.breath));
    return { x, z, facing };
  }

  override canClimb(from: Pick<Afloat, 'boat' | 'at'>): boolean {
    return this.isOpen && super.canClimb(from);
  }

  /** Development tools: has it be so many seconds into her round. */
  goTo(seconds: number): void {
    this.shift += seconds - this.seconds;
  }

  /** The sea about her is whatever it was. There is none under her. */
  override waterAt(x: number, z: number): null | undefined {
    return this.covers(x, z) ? null : undefined;
  }

  override covers(x: number, z: number): boolean {
    return this.isOut && this.fromSide(x, z) === 0;
  }
}
