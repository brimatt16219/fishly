import type { AreaId, BreathRules } from '@fishly/content';
import type { BookRecord } from './book.ts';
import { type EarnRules, isEarned } from './loadout.ts';

/**
 * The breath of the giant of Emberjaw, as it is met inside his chest. All of it
 * follows from the hour of the day, so the room and every page reckon it alike
 * and nothing is sent: how high the lava stands, whether the ledges are dry,
 * and which fish are up.
 */

export interface Breath {
  /**
   * `in`: he has breathed in, or is doing so, and the lava is low or sinking.
   * `warns`: it is low, and is about to rise. `out`: it rises, or stands high.
   */
  state: 'in' | 'warns' | 'out';
  /** How long until the next of the three, in hours of the day. */
  left: number;
  /** How far up the lava is: 0 at its lowest and 1 at its highest. */
  height: number;
}

/** What he does at an hour. */
export function breathAt(rules: BreathRules, hour: number): Breath {
  const { every, first, sinks, rises, climbs, warns } = rules;
  const since = (((hour - first) % every) + every) % every;
  if (since < rises) {
    const height = Math.max(0, 1 - since / sinks);
    const left = rises - since;
    return left > warns
      ? { state: 'in', left: left - warns, height }
      : { state: 'warns', left, height };
  }
  return { state: 'out', left: every - since, height: Math.min(1, (since - rises) / climbs) };
}

/**
 * Whether the ledges can be walked on: from when they are dry until he breathes
 * out. The room holds them `slack` hours longer, so that nobody is set back for
 * a page a moment behind.
 */
export function ledgesHold(rules: BreathRules, hour: number, slack = 0): boolean {
  const { every, first, sinks, rises } = rules;
  const since = (((hour - first) % every) + every) % every;
  return since >= sinks * 0.8 - slack && since < rises + slack;
}

/** Which water it is, by how high the lava stands. Any that is not his stays what it is. */
export function breathWater<W extends { area: AreaId; habitat: string }>(
  rules: BreathRules,
  water: W,
  hour: number,
): W {
  if (water.area !== rules.area) return water;
  const turn = rules.turns.find(({ habitat }) => habitat === water.habitat);
  if (!turn) return water;
  return { ...water, habitat: breathAt(rules, hour).height > 0.5 ? turn.high : turn.low };
}

/** Whether the hatch opens to a player: for a page half full, and ever after to whoever has been through it. */
export function opensBellows(
  { hidden, needs }: BreathRules,
  content: EarnRules,
  book: Iterable<BookRecord>,
  places: readonly string[],
): boolean {
  return places.includes(hidden) || isEarned(needs, content, book);
}
