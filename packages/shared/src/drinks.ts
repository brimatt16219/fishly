/** The record in which the room keeps what a player has drunk, and until when each helps. */
export const DRINK_RECORD = 'drinks';

export interface DrinkRequest {
  drink: string;
  /** From parts, in place of coins. */
  brew?: boolean;
}

export type DrinkProblem = 'trading' | 'away' | 'coins' | 'parts' | 'busy' | 'lesson' | 'rests';

export type DrinkMessage =
  /** What helps now, and for how many seconds more. */
  | { type: 'on'; helps: { drink: string; left: number }[] }
  | { type: 'drank'; drink: string }
  | { type: 'over'; drink: string }
  | { type: 'refused'; problem: DrinkProblem };

const ID = /^[a-z-]{1,32}$/;

export function readDrinkRequest(value: unknown): DrinkRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { drink, brew } = value as Record<string, unknown>;
  if (typeof drink !== 'string' || !ID.test(drink)) return undefined;
  return { drink, ...(brew === true && { brew: true }) };
}

/** Until when each drink helps, as it is kept: `id:second`. What no longer helps is left out. */
export const untilsKept = (untils: ReadonlyMap<string, number>, now: number): string[] =>
  [...untils].filter(([, until]) => until > now).map(([id, until]) => `${id}:${Math.ceil(until)}`);

export function readUntils(found: readonly string[], now: number): Map<string, number> {
  const untils = new Map<string, number>();
  for (const one of found) {
    const [id = '', until = ''] = one.split(':');
    if (Number(until) > now) untils.set(id, Number(until));
  }
  return untils;
}
