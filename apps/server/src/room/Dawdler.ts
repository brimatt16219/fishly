import type { DawdlerRules } from '@fishly/content';
import { DawdlerRound, dawdlerSeconds, dawdlerWater, type Walking } from '@fishly/shared';
import { Carrier } from './Carrier.ts';

/** One round for each set of rules: it takes a moment to measure, and never changes. */
const rounds = new WeakMap<DawdlerRules, DawdlerRound>();
function roundOf(rules: DawdlerRules): DawdlerRound {
  const round = rounds.get(rules) ?? new DawdlerRound(rules);
  rounds.set(rules, round);
  return round;
}

/** The Dawdler, as the room has it: a place that walks. */
export class Dawdler extends Carrier<DawdlerRules> {
  private readonly round: DawdlerRound;
  private readonly now: () => number;
  /** Development tools: seconds it has been moved on by. */
  private shift = 0;

  /** `now` gives milliseconds since 1970. */
  constructor(rules: DawdlerRules, now: () => number = () => Date.now()) {
    super(rules);
    this.round = roundOf(rules);
    this.now = now;
  }

  /** Seconds into its round, which the pages are told now and then. */
  get seconds(): number {
    return (dawdlerSeconds(this.rules, this.now()) + this.shift) % this.round.seconds;
  }

  override get at(): Walking {
    return this.round.at(this.seconds);
  }

  /** Development tools: walks it on to where its round comes nearest a spot. */
  bring(spot: { x: number; z: number }): void {
    const { seconds } = this.round;
    this.shift = (this.shift + this.round.nearest(spot) - this.seconds + seconds * 2) % seconds;
  }

  /** Its own two waters. The pond is out of reach of everybody who is not on it. */
  override waterAt(
    x: number,
    z: number,
    isOn: boolean,
  ): { area: DawdlerRules['area']; habitat: string } | null | undefined {
    const { rules } = this;
    const lies = dawdlerWater(rules, this.at, { x, z });
    if (lies === undefined) return undefined;
    if (lies === 'back' || (lies === 'pond' && !isOn)) return null;
    return { area: rules.area, habitat: lies === 'pond' ? rules.pondWater : rules.stirredWater };
  }

  override covers(x: number, z: number): boolean {
    return dawdlerWater(this.rules, this.at, { x, z }) === 'back';
  }
}
