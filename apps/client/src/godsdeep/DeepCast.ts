import type { DeepRules, Lip } from '@fishly/content';
import { type AtLip, letDown, lipAt, marksBelow, marksOf, metresOut } from '@fishly/shared';

/** What the gauge at the side of the player shows while a line runs down. */
export interface DeepGauge {
  /** The share of the line that is out, and the place of the mark it is at. */
  out: number;
  mark: number;
  names: readonly string[];
  metres: number;
  /** The mark that something is known to lie at, and those where nothing is. */
  lies?: number;
  not?: readonly number[];
}

/**
 * A line let down over an edge of the Godsdeep, as the page plays it: whether
 * one stands at an edge, and how far down it is after so long. The room says
 * the same by the same rules (`packages/shared/src/deep.ts`).
 */
export class DeepCast {
  constructor(private readonly rules: DeepRules) {}

  /** The edge a line goes down over from here. */
  at(x: number, z: number): AtLip | undefined {
    return lipAt(this.rules, x, z);
  }

  /** The share of the gauge after holding for so long. */
  out(lip: Lip, seconds: number): number {
    return letDown(this.rules, lip, seconds);
  }

  gauge(lip: Lip, out: number): DeepGauge {
    return {
      out,
      mark: marksBelow(this.rules, lip, out),
      names: marksOf(this.rules, lip).map(({ name }) => name),
      metres: metresOut(this.rules, lip, out),
    };
  }
}
