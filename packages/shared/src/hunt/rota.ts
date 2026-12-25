import type { HuntRules } from '@fishly/content';
import { stream } from '../random.ts';

/**
 * Which hunt of the clock comes when: from the time alone, so that every
 * server has the same at the same moment and nothing has to be kept. They take
 * turns, all of them before any comes again, in an order that is new each
 * round: whoever plays at the same hour each day meets them all.
 */

export interface Turn {
  /** The hunt, by its id. */
  hunt: string;
  /** This one coming, and no other: nobody is paid twice for it, on whatever server. */
  visit: string;
  /** Milliseconds since 1970 of its news and of its coming up. */
  told: number;
  comes: number;
  /** How often the rota has gone round, for one that comes to another place each time. */
  round: number;
}

/** The order of a round: a shuffle, whose first is never the last of the round before. */
function roundOrder(ids: readonly string[], round: number): string[] {
  const shuffled = (which: number): string[] => {
    const random = stream(which, 'rota');
    const out = [...ids];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j] as string, out[i] as string];
    }
    return out;
  };
  // With two there is only one way for neither to come twice in a row.
  if (ids.length < 3) return [...ids];
  const order = shuffled(round);
  const [first, second] = order;
  if (first !== shuffled(round - 1).at(-1)) return order;
  // The last stays the last, so the round after this one can go by the plain shuffle.
  return [second as string, first as string, ...order.slice(2)];
}

/** The two rotas of the clock: that of the waters near home, and that of the large places far out. */
export type Rota = 'near' | 'far';
export const ROTAS: readonly Rota[] = ['near', 'far'];

/** The turn of a rota that the moment falls in, or one so many after it. That of the far ones goes half a turn after the other. */
export function turnAt(
  rules: HuntRules,
  milliseconds: number,
  after = 0,
  rota: Rota = 'near',
): Turn | undefined {
  const isFar = rota === 'far';
  const ids = rules.hunts
    .filter(({ begins }) => begins.by === 'clock' && (begins.far ?? false) === isFar)
    .map(({ id }) => id);
  if (ids.length === 0) return undefined;
  const long = rules.clock.minutes * 60_000;
  const later = isFar ? long / 2 : 0;
  const slot = Math.floor((milliseconds - later) / long) + after;
  const round = Math.floor(slot / ids.length);
  const hunt = roundOrder(ids, round)[slot - round * ids.length];
  if (hunt === undefined) return undefined;
  const told = slot * long + later;
  return {
    hunt,
    visit: `${isFar ? 'far' : 'clock'} ${slot}`,
    told,
    comes: told + rules.clock.notice * 1000,
    round,
  };
}
