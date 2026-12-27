import type { AreaId, DriftRules } from '@fishly/content';
import {
  DriftWay,
  driftShare,
  driftWater,
  isSlot,
  lightUnder,
  type Pose,
  slotLight,
} from '@fishly/shared';
import { Carrier } from './Carrier.ts';
import type { Afloat } from './Fleet.ts';

/** Where it counts as lying by day: out of the way of everything afloat, the Swallow among it. */
const NOWHERE: Pose = { x: 0, z: 88_888, facing: 0 };

/**
 * The raft of the Lantern Drift with the lights about it, as the room has it. The room says which
 * night and hour it is, and takes everybody off before it goes (`Drift.ts`).
 */
export class LanternDrift extends Carrier<DriftRules> {
  readonly way: DriftWay;
  /**
   * Whether it is there. Only `Drift.ts` turns it, once nobody is on it: nobody is ever left
   * standing on a raft that has gone.
   */
  isOut = false;
  private along = 0;
  /** Until when lights are dim, by their number, and who set one down in which slot. */
  private readonly dims = new Map<number, number>();
  private readonly slots = new Map<number, string>();
  private readonly now: () => number;

  /** `now` is any clock in milliseconds. */
  constructor(rules: DriftRules, daySeconds: number, now: () => number = () => performance.now()) {
    super(rules);
    this.way = new DriftWay(rules, daySeconds);
    this.now = now;
  }

  /** What hour of which night it is. Past its hour it lies where it had got to. */
  setTime(night: number, hour: number): void {
    const share = driftShare(this.rules, hour);
    if (share !== undefined) this.along = this.way.secondsAt(night, share);
  }

  /** Seconds along its way, or -1 by day, as the pages are told it. */
  get seconds(): number {
    return this.isOut ? this.along : -1;
  }

  override get at(): Pose {
    return this.isOut ? this.way.at(this.along) : NOWHERE;
  }

  override canClimb(from: Pick<Afloat, 'boat' | 'at'>): boolean {
    return this.isOut && super.canClimb(from);
  }

  override waterAt(x: number, z: number): { area: AreaId; habitat: string } | null | undefined {
    if (!this.isOut) return undefined;
    return driftWater(this.rules, this.at, { x, z }, (light) => this.burns(light));
  }

  override covers(x: number, z: number): boolean {
    return this.isOut && this.waterAt(x, z) === null;
  }

  // ------------------------------------------------------------ the lights

  /** Another evening: every light is bright, and nobody has set one down. */
  begin(): void {
    this.dims.clear();
    this.slots.clear();
  }

  private burns(light: number): boolean {
    if ((this.dims.get(light) ?? 0) > this.now()) return false;
    const { jellies } = this.rules;
    return !isSlot(this.rules, light) || this.slots.has(light - jellies.length);
  }

  /** The bright light that a spot in the sea lies on. */
  lightAt(x: number, z: number): number | undefined {
    if (!this.isOut) return undefined;
    return lightUnder(this.rules, this.toDeck(x, z), (light) => this.burns(light));
  }

  /** A fish came up from under it. */
  dim(light: number): void {
    const { dims } = this.rules;
    const seconds = isSlot(this.rules, light) ? dims.set : dims.jelly;
    this.dims.set(light, this.now() + seconds * 1000);
  }

  hasSet(who: string): boolean {
    return [...this.slots.values()].includes(who);
  }

  /**
   * Somebody sets theirs down: in the first free slot, or where the one lies that was set down
   * longest ago, which is only made bright again by it.
   */
  set(who: string): void {
    const free = this.rules.slots.findIndex((_, slot) => !this.slots.has(slot));
    const [oldest = 0] = this.slots.keys();
    const slot = free < 0 ? oldest : free;
    this.slots.delete(slot);
    this.slots.set(slot, who);
    this.dims.delete(slotLight(this.rules, slot));
  }

  get lights(): { set: number[]; dim: [light: number, seconds: number][] } {
    const now = this.now();
    return {
      set: [...this.slots.keys()].sort((a, b) => a - b),
      dim: [...this.dims].flatMap(([light, until]): [number, number][] =>
        until > now ? [[light, Math.ceil((until - now) / 1000)]] : [],
      ),
    };
  }
}
