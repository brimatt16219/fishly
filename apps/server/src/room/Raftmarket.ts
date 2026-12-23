import type { AreaId, RaftmarketRules, Swap } from '@fishly/content';
import { type Pose, raftAt, raftWater, type Stay, shadeOf, stayAt, wantOf } from '@fishly/shared';
import { Carrier } from './Carrier.ts';

/** Raftmarket, as the room has it: at one berth for a day of the game, and then at the next. */
export class Raftmarket extends Carrier<RaftmarketRules> {
  private readonly now: () => number;
  /** Development tools: milliseconds it has been moved on by. */
  private shift = 0;

  /** `now` gives milliseconds since 1970. */
  constructor(rules: RaftmarketRules, now: () => number = () => Date.now()) {
    super(rules);
    this.now = now;
  }

  /** The stay it is on, which the pages are told, and the seconds left of it. */
  get stay(): Stay {
    return stayAt(this.rules, this.now() + this.shift);
  }

  override get at(): Pose {
    return raftAt(this.rules, this.stay.number);
  }

  override waterAt(x: number, z: number): { area: AreaId; habitat: string } | null | undefined {
    const lies = raftWater(this.rules, this.at, { x, z });
    if (lies === undefined) return undefined;
    return lies === 'boards' ? null : shadeOf(this.rules);
  }

  override covers(x: number, z: number): boolean {
    return raftWater(this.rules, this.at, { x, z }) === 'boards';
  }

  /** Something on a stall, by its id. */
  swapOf(id: string): Swap | undefined {
    return this.rules.swaps.find((swap) => swap.id === id);
  }

  /** What the stall wants for it now. */
  wants(swap: Swap): Swap['wants'][number] {
    return wantOf(swap, this.stay.number);
  }

  /** Development tools: goes on by so many berths, or to a little before it casts off. */
  goOn(by: number | 'leaves'): void {
    const { staySeconds } = this.rules;
    this.shift += (by === 'leaves' ? this.stay.left - 12 : by * staySeconds) * 1000;
  }
}
