import { type AreaId, HEARTH, type HearthRules } from '@fishly/content';
import { type HearthState, hearthNow, hearthWater, takesWood } from '@fishly/shared';

/**
 * The fire in the cabin of the Rest of Winter in one room, the same for everybody: what
 * is in the stove, how far the pool has thawed, and who has wood in their arms. Times are
 * in seconds.
 */
export class Hearth {
  private readonly rules: HearthRules;
  private was = { fuel: 0, thaw: 0, at: 0 };
  /** Who carries an armful, by the ids of their seats. */
  private readonly laden = new Set<string>();

  constructor(rules: HearthRules = HEARTH) {
    this.rules = rules;
  }

  /** How it stands, for a page. */
  now(at: number): HearthState {
    const { fuel, thaw } = hearthNow(this.rules, { ...this.was, ago: at - this.was.at });
    return { fuel, thaw, ago: 0 };
  }

  carries(id: string): boolean {
    return this.laden.has(id);
  }

  /** Somebody by the pile takes an armful. */
  take(id: string): void {
    this.laden.add(id);
  }

  leave(id: string): void {
    this.laden.delete(id);
  }

  /** Somebody by the stove puts in what they carry. Gives why not, if it did not go in. */
  feed(id: string, at: number): 'empty' | 'full' | undefined {
    if (!this.laden.has(id)) return 'empty';
    const { fuel, thaw } = this.now(at);
    if (!takesWood(this.rules, fuel)) return 'full';
    this.laden.delete(id);
    this.was = { fuel: Math.min(this.rules.most, fuel + this.rules.armful), thaw, at };
    return undefined;
  }

  /** For looking at it: thawed so far, with all the wood there is room for, or none. */
  force(thaw: number, at: number): void {
    const open = Math.max(0, Math.min(1, thaw));
    this.was = { fuel: open > 0 ? this.rules.most : 0, thaw: open, at };
  }

  water<W extends { area: AreaId; habitat: string }>(
    water: W,
    { z }: { z: number },
    at: number,
  ): W | undefined {
    return hearthWater(this.rules, water, z, this.now(at).thaw);
  }
}
