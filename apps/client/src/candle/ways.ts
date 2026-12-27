import type { BoatGate, GateSide } from '@fishly/content';

/**
 * Which gate a boat takes first from one hall to another, by the fewest of them. The open sea is
 * no room. Nothing if it is there already, or if no way goes there.
 */
export function boatWay(
  gates: readonly Pick<BoatGate, 'a' | 'b'>[],
  from: string | undefined,
  to: string | undefined,
): GateSide | undefined {
  if (from === to) return undefined;
  const ways = gates.flatMap(({ a, b }) => [
    { by: a, room: b.room },
    { by: b, room: a.room },
  ]);
  const seen = new Set<string | undefined>([from]);
  let edge: { room: string | undefined; first?: GateSide }[] = [{ room: from }];
  while (edge.length > 0) {
    const next: typeof edge = [];
    for (const { room, first } of edge) {
      for (const way of ways) {
        if (way.by.room !== room || seen.has(way.room)) continue;
        seen.add(way.room);
        const by = first ?? way.by;
        if (way.room === to) return by;
        next.push({ room: way.room, first: by });
      }
    }
    edge = next;
  }
  return undefined;
}
