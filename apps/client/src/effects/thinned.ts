/**
 * Sparks as much of them as somebody wants to see (task 5.62): all, one in three, or none. For
 * what flies about other players; the player's own are never thinned.
 */

import type { OthersSparks } from '../ui/settings';
import type { Spark, Sparks } from './Sparks';

export function thinned(sparks: Sparks, much: () => OthersSparks): Sparks {
  let turn = 0;
  const some = {
    add(spark: Spark): void {
      const now = much();
      if (now === 'none') return;
      turn = (turn + 1) % 3;
      if (now === 'all' || turn === 0) sparks.add(spark);
    },
    howMany: (count: number): number => sparks.howMany(count),
  };
  // Whatever throws sparks asks only these two of them.
  return some as unknown as Sparks;
}
