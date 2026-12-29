import type { IslesRules, SeaRules } from '@fishly/content';
import { placeNamed } from '@fishly/content';
import { beamCovers, lampHolds } from '@fishly/shared';

/**
 * The lamp of the Snuffed Light in one room, the same for everyone in it.
 * Somebody lights it after dusk and it burns until dawn. Its beam goes round
 * by the clock of the room, and fish bite sooner where it lies.
 */
export class SnuffedLight {
  private readonly rules: IslesRules;
  private readonly at: { x: number; z: number };
  private lit = false;

  constructor(rules: IslesRules, sea: SeaRules) {
    this.rules = rules;
    const place = placeNamed(sea, rules.beam.place);
    if (!place) throw new Error(`There is no ${rules.beam.place} for a lamp to stand on`);
    this.at = place;
  }

  /** Whether it burns at an hour. Dawn puts it out until somebody lights it again. */
  burns(hour: number): boolean {
    if (!lampHolds(this.rules, hour)) this.lit = false;
    return this.lit;
  }

  /** Lights it, if it is dark enough. Says whether it burns. */
  light(hour: number): boolean {
    this.lit = lampHolds(this.rules, hour);
    return this.lit;
  }

  /** Whether a bobber here lies in the beam. */
  covers(x: number, z: number, hour: number): boolean {
    return this.burns(hour) && beamCovers(this.rules, x - this.at.x, z - this.at.z, hour);
  }
}
