import type { SleeperRules } from '@fishly/content';
import { anvilNext, sleeperAt } from '@fishly/shared';

/**
 * The giant of Emberjaw Caldera in one room. While he stirs, by the clock of
 * the room, anybody may strike the anvil that the lullaby comes to next. Played
 * to its end it makes him sigh, and for a while fish in his area bite sooner,
 * for everybody. Nobody loses anything if it is not.
 */
export class Sleeper {
  private readonly rules: SleeperRules;
  private readonly hourSeconds: number;
  private count = 0;
  private stirring = false;
  private warmUntil = Number.NEGATIVE_INFINITY;

  /** `hourSeconds`: real seconds to an hour of the game. */
  constructor(rules: SleeperRules, hourSeconds: number) {
    this.rules = rules;
    this.hourSeconds = hourSeconds;
  }

  /** How many strokes of the lullaby have been played this time. Each time he stirs it begins again. */
  struck(hour: number): number {
    const stirs = sleeperAt(this.rules, hour).state === 'stirs';
    if (stirs !== this.stirring) this.count = 0;
    this.stirring = stirs;
    return this.count;
  }

  /** The anvil that is to be struck now, if he stirs and the lullaby is not played out. */
  next(hour: number): number | undefined {
    const struck = this.struck(hour);
    return this.stirring ? anvilNext(this.rules, struck) : undefined;
  }

  /** Strikes an anvil. Says whether it was the right one; a wrong one takes nothing back. */
  strike(anvil: number, hour: number, now: number): boolean {
    if (this.next(hour) !== anvil) return false;
    this.count++;
    if (this.next(hour) === undefined) this.sigh(now);
    return true;
  }

  /** He sighs: for the lullaby, or because somebody has found what he dreams of. */
  sigh(now: number): void {
    this.warmUntil = now + this.rules.breath * this.hourSeconds;
  }

  /** Whether his warm breath still hangs over the place. */
  sighs(now: number): boolean {
    return now < this.warmUntil;
  }
}
