import type { DeepRules } from '@fishly/content';
import {
  type AtLip,
  type Deepness,
  deepWater,
  depthCosts,
  isAnswered,
  isUnderLip,
  lipAt,
  marksBelow,
} from '@fishly/shared';

interface Spot {
  x: number;
  z: number;
}

type Stood = { aboard?: unknown } | undefined;

/**
 * The Godsdeep in the room (task 5.27): where a line is let down and not
 * thrown, in whose water it stops, what that costs, and the light in the Ink.
 * All of it follows from where a player stands and the hour, so there is
 * nothing here to keep or to send.
 */
export class Deep {
  private readonly rules: () => DeepRules;

  constructor(rules: () => DeepRules) {
    this.rules = rules;
  }

  /** The edge a player stands at, if they are ashore. */
  private at(seat: Stood, { x, z }: Spot): AtLip | undefined {
    return !seat || seat.aboard ? undefined : lipAt(this.rules(), x, z);
  }

  /** Where a line goes that is let down from here, whichever way its player faces. */
  lands(seat: Stood, x: number, z: number): Spot | undefined {
    const at = this.at(seat, { x, z });
    return at && { x: at.x, z: at.z };
  }

  /** The water a line hangs in that is let down with this share of its gauge out. */
  water<W extends Parameters<typeof deepWater>[1]>(
    seat: Stood,
    water: W,
    from: Spot,
    out: number,
  ): W {
    const at = this.at(seat, from);
    return at ? deepWater(this.rules(), water, at.lip, out) : water;
  }

  /** What its depth costs a line from here, before the gear eases it. */
  costs(seat: Stood, from: Spot, out: number): Deepness | undefined {
    const rules = this.rules();
    const at = this.at(seat, from);
    return at && depthCosts(rules, marksBelow(rules, at.lip, out));
  }

  /** What is left of the wait beside the light that answers. */
  wait(habitat: string, x: number, z: number, hour: number): number | undefined {
    const rules = this.rules();
    if (habitat !== rules.answer.habitat || !isAnswered(rules, x, z, hour)) return undefined;
    return rules.answer.wait;
  }

  /** Whether a line in this spot was let down: it hangs from no kite. */
  isUnder(x: number, z: number): boolean {
    return isUnderLip(this.rules(), x, z);
  }
}
