import type { AreaId, IslesRules } from '@fishly/content';

/**
 * What the small places do by the hour of the day. The room and the page both
 * reckon it from the hour alone, so it is the same for everybody and needs no
 * message of its own.
 */

/** An hour brought into one day, from 0 to 24. */
const wrap = (hour: number, day = 24): number => ((hour % day) + day) % day;

export type KettleState =
  /** Quiet, and how long until it next whistles, in hours of the day. */
  | { state: 'calm'; left: number }
  /** `left` until it boils, or is quiet again; `share`, how far through it is, from 0 to 1. */
  | { state: 'whistles' | 'boils'; left: number; share: number };

/** What the pool of Kettle Rock does at an hour. It begins to boil on the hour. */
export function kettleAt({ kettle }: IslesRules, hour: number): KettleState {
  const { every, whistles, boils } = kettle;
  const since = wrap(hour, every);
  if (since < boils) return { state: 'boils', left: boils - since, share: since / boils };
  const left = every - since;
  if (left <= whistles) return { state: 'whistles', left, share: 1 - left / whistles };
  return { state: 'calm', left: left - whistles };
}

/** Which water it is at an hour, where a place has one that turns into another for a time. */
export function waterNow<W extends { area: AreaId; habitat: string }>(
  rules: IslesRules,
  water: W,
  hour: number,
): W {
  const turn = rules.turns.find(
    ({ area, habitat }) => area === water.area && habitat === water.habitat,
  );
  if (!turn || kettleAt(rules, hour).state !== 'boils') return water;
  return { ...water, habitat: turn.becomes };
}
