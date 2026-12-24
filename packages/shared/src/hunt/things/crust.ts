import type { HuntThing } from '@fishly/content';
import type { HuntPlayer } from '../run.ts';
import { Thing, type ThingSight } from './thing.ts';

type Rules = Extract<HuntThing, { kind: 'crust' }>;

/** How much farther from an anvil than the page allows a stroke still counts, in metres. */
const SLACK = 0.6;
/** Seconds between two strokes of one player that count. */
const STRIKES_AGAIN = 0.35;

/** The anvil that somebody stands at, by its place in the list. */
export const anvilAt = (
  { anvils, reach }: Pick<Rules, 'anvils' | 'reach'>,
  x: number,
  z: number,
  slack = 0,
): number | undefined => {
  const at = anvils.findIndex(([ax, az]) => Math.hypot(ax - x, az - z) <= reach + slack);
  return at < 0 ? undefined : at;
};

/**
 * Slowburn: a crust over it that no hook goes through. A stroke counts if the
 * last one was on the other anvil, so two people strike by turns; at an anvil
 * where nobody stands the town's smith does it. With the crust off it glows
 * for a while, and can be held.
 */
export class Crust extends Thing<Rules> {
  private chips = 0;
  private last: number | undefined;
  private struckAt = 0;
  private readonly struck = new Map<string, number>();

  begin(now: number): void {
    this.run.enter('cools', now);
  }

  tick(now: number): void {
    const { run, rules } = this;
    if (run.mood === 'glows') {
      if (now - run.moodAt < rules.glows) return;
      run.pull?.end(now);
      this.chips = 0;
      this.last = undefined;
      run.enter('cools', now);
      return;
    }
    if (this.last === undefined || now - this.struckAt < rules.smith) return;
    const other = 1 - this.last;
    const [x, z] = rules.anvils[other as 0 | 1];
    const manned = run
      .everybody()
      .some((one) => one.ready && Math.hypot(one.x - x, one.z - z) <= rules.reach + SLACK);
    if (!manned) this.strike(other, now);
  }

  private strike(anvil: number, now: number): void {
    const { run, rules } = this;
    this.last = anvil;
    this.struckAt = now;
    this.chips++;
    if (this.chips < rules.strokes) return;
    run.enter('glows', now);
    run.pull?.begin(now);
  }

  override work({ id, x, z }: HuntPlayer, now: number): boolean | undefined {
    const { run, rules } = this;
    const anvil = anvilAt(rules, x, z, SLACK);
    if (run.mood !== 'cools' || anvil === undefined) return undefined;
    if (now - (this.struck.get(id) ?? -99) < STRIKES_AGAIN) return undefined;
    this.struck.set(id, now);
    if (anvil === this.last) return false;
    this.strike(anvil, now);
    return true;
  }

  /** It never closes over a line. */
  override get mayLeave(): boolean {
    return this.run.mood === 'cools';
  }

  /** Strokes so far, and the anvil that was struck last. */
  override get sight(): ThingSight {
    return { count: this.chips, taken: this.last === undefined ? [] : [this.last], next: 0 };
  }
}
