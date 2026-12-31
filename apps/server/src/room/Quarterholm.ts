import { QUARTERS, type QuarterRules, type SeaRules } from '@fishly/content';
import { ODD_DAY_WAIT } from '@fishly/content/secret';
import {
  fishedSeason,
  isOddDay,
  NEW_YEAR,
  oddDayLeft,
  placeSky,
  pondOf,
  type Year,
  type YearMessage,
} from '@fishly/shared';

interface Spot {
  x: number;
  z: number;
}

/**
 * How far round the year each player in a room is on Quarterholm, and for
 * whom the basin in the middle is open. Nothing of it is saved: a round takes
 * a few minutes, and what is caught at the end of it is. Times are in seconds.
 */
export class Quarterholm {
  private readonly years = new Map<string, Year>();
  private readonly sea: SeaRules;
  private readonly rules: QuarterRules;

  constructor(sea: SeaRules, rules: QuarterRules = QUARTERS) {
    this.sea = sea;
    this.rules = rules;
  }

  /** What a cast into this water comes to for a player: nothing of note, a quicker bite, or a shut lid. */
  over(
    id: string,
    water: { area: string; habitat: string; wait?: number },
    now: number,
  ): { wait?: number; shut?: string } {
    if (!isOddDay(this.rules, water)) return {};
    if (oddDayLeft(this.yearOf(id), now) === undefined) return { shut: this.rules.shut };
    return { wait: Math.min(ODD_DAY_WAIT, water.wait ?? 1) };
  }

  /** A fish came out of a water, landed from a spot. Says whether that took the player on. */
  landed(
    id: string,
    water: { area: string; habitat: string },
    from: Spot,
    now: number,
    /** By how many quarters the seasons have gone on, or had until just now (`Longwhile.ts`). */
    shifts: readonly number[] = [0],
  ): YearMessage | undefined {
    const season = pondOf(this.rules, water);
    // Reaching over the line does not count.
    const isThere = shifts.some(
      (shift) =>
        placeSky(this.sea, from.x, from.z, { hour: 0, weather: 'clear', shift }).season === season,
    );
    if (!season || !isThere) return undefined;
    const before = this.yearOf(id);
    const after = fishedSeason(this.rules, before, season, now);
    if (after === before) return undefined;
    this.years.set(id, after);
    return this.tell(id, now);
  }

  /** How things stand for a player, for their page. */
  tell(id: string, now: number): YearMessage {
    const year = this.yearOf(id);
    const left = oddDayLeft(year, now);
    return { type: 'year', lit: [...year.lit], ...(left !== undefined && { left }) };
  }

  /** A development tool: opens the basin at once. */
  open(id: string, now: number): YearMessage {
    this.years.set(id, { lit: [], until: now + this.rules.odd.lasts });
    return this.tell(id, now);
  }

  left(id: string): void {
    this.years.delete(id);
  }

  private yearOf(id: string): Year {
    return this.years.get(id) ?? NEW_YEAR;
  }
}
