import type { AreaId, FortRules } from '@fishly/content';

/**
 * The war over the kettle at Fort Pretend. Where the mark and the rings are follows from the
 * room's clock, so that a page draws them where the room reckons them; whether a ball hit, and
 * how warm the kettle is, the room alone decides. `now` is in seconds, by the room's clock.
 */
type Spot = { x: number; z: number };

export interface FortState {
  /** How warm the kettle is, in hits, and when one last landed, and from which cannon. */
  heat: number;
  hitAt: number;
  side?: number;
  /** Where fish are dazed, for each ring, and until when. */
  dazed: ({ until: number } & Spot)[];
  /** Until when there is tea. */
  tea: number;
}

/** What has just come of a ball. */
export interface FortHit {
  ring: number;
  /** The other fort hit just before, so it counted double. */
  pair: boolean;
  boils: boolean;
}

export const fortsAtRest = ({ rings }: FortRules): FortState => ({
  heat: 0,
  hitAt: 0,
  dazed: rings.map(({ x, z }) => ({ x, z, until: 0 })),
  tea: 0,
});

const wave = (now: number, every: number, from = 0): number =>
  Math.sin((now / every + from) * Math.PI * 2);

/** Where the mark of a cannon is on the water. */
export function fortMark({ mark }: FortRules, cannon: number, now: number): Spot {
  const [across, along] = mark.turns;
  return {
    x: mark.x + mark.wide * wave(now, across, cannon * 0.5),
    z: mark.z + mark.long * wave(now, along, cannon * 0.31),
  };
}

/** Where a ring drifts. */
export function fortRing({ rings, drift }: FortRules, ring: number, now: number): Spot {
  const { x, z } = rings[ring] ?? { x: 0, z: 0 };
  return {
    x: x + drift * wave(now, 17 + ring * 3, ring * 0.37),
    z: z + drift * wave(now, 23 - ring * 2, ring * 0.61),
  };
}

export const isTea = (state: FortState, now: number): boolean => now < state.tea;

/** The ring that a ball comes down on, if it is not under already. */
export function fortHits(
  rules: FortRules,
  state: FortState,
  spot: Spot,
  now: number,
): number | undefined {
  if (isTea(state, now)) return undefined;
  const ring = rules.rings.findIndex((_, i) => {
    const { x, z } = fortRing(rules, i, now);
    return now >= (state.dazed[i]?.until ?? 0) && Math.hypot(spot.x - x, spot.z - z) <= rules.hit;
  });
  return ring < 0 ? undefined : ring;
}

/** A ring has been hit from this cannon. The state is changed. */
export function fortStruck(
  rules: FortRules,
  state: FortState,
  cannon: number,
  ring: number,
  now: number,
): FortHit {
  const { heat, daze, tea } = rules;
  const pair = state.side !== undefined && state.side !== cannon && now - state.hitAt <= heat.pair;
  state.dazed[ring] = { ...fortRing(rules, ring, now), until: now + daze.seconds };
  state.heat += pair ? 2 : 1;
  state.hitAt = now;
  state.side = cannon;
  const boils = state.heat >= heat.full;
  if (boils) {
    state.heat = 0;
    state.side = undefined;
    state.tea = now + tea;
    for (const one of state.dazed) one.until = 0;
  }
  return { ring, pair, boils };
}

/** The kettle cools while nobody hits anything. True if it has just lost some of its warmth. */
export function fortCools({ heat }: FortRules, state: FortState, now: number): boolean {
  if (state.heat === 0 || now - state.hitAt < heat.cools) return false;
  state.heat--;
  // The next one goes after a shorter while.
  state.hitAt = now - heat.cools + heat.step;
  state.side = undefined;
  return true;
}

/** What a spot of the strait is for a line that comes down there. */
export function fortWater<W extends { area: AreaId; habitat: string }>(
  rules: FortRules,
  state: FortState,
  water: W,
  spot: Spot,
  now: number,
): W {
  if (water.area !== rules.area || water.habitat !== rules.quiet) return water;
  if (isTea(state, now)) return { ...water, habitat: rules.truce };
  const isDazed = state.dazed.some(
    ({ x, z, until }) => now < until && Math.hypot(spot.x - x, spot.z - z) <= rules.daze.r,
  );
  return isDazed ? { ...water, habitat: rules.dazed } : water;
}

/** The cannon within reach of a spot, by its number. */
export function cannonAt({ cannons }: FortRules, spot: Spot, reach: number): number | undefined {
  const at = cannons.findIndex(({ x, z }) => Math.hypot(x - spot.x, z - spot.z) <= reach);
  return at < 0 ? undefined : at;
}
