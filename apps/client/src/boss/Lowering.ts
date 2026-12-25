import type { DeepGauge } from '../godsdeep/DeepCast';

/** How the line of a boss or a hunt runs down: by the rules that the room reads the share by. */
export interface LoweringRules {
  names: readonly string[];
  /** The share of the gauge after holding for so long, and the mark and metres at a share. */
  out: (seconds: number) => number;
  mark: (out: number) => number;
  metres: (out: number) => number;
}

/**
 * A line that is let down for something great: it runs for as long as the button is held,
 * and stops where it is let go. It says only how far it is out; the room says what is there.
 */
export class Lowering {
  /** What the gauge beside the player shows, or nothing while no line runs down. */
  gauge: DeepGauge | undefined;
  private since = 0;

  constructor(private readonly rules: LoweringRules) {}

  get isOn(): boolean {
    return this.gauge !== undefined;
  }

  begin(now: number, known: Pick<DeepGauge, 'lies' | 'not'> = {}): void {
    this.since = now;
    this.gauge = this.at(0, known);
  }

  stop(): void {
    this.gauge = undefined;
  }

  /** Lets it run on, and gives the share that is out as it is let go. */
  update(
    now: number,
    holding: boolean,
    known: Pick<DeepGauge, 'lies' | 'not'> = {},
  ): number | undefined {
    if (!this.gauge) return undefined;
    const out = this.rules.out(now - this.since);
    if (!holding) {
      this.stop();
      return out;
    }
    this.gauge = this.at(out, known);
    return undefined;
  }

  private at(out: number, known: Pick<DeepGauge, 'lies' | 'not'>): DeepGauge {
    const { names, mark, metres } = this.rules;
    return { out, mark: mark(out), names, metres: metres(out), ...known };
  }
}
