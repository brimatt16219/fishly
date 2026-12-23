import type { AreaId, CrustCrack, CrustRules } from '@fishly/content';

/**
 * The crust of Slagwater Cut, and the slag that drips into the sea beside it.
 * Both follow from the hour of the day alone, so the room and every page reckon
 * them alike and nothing is sent.
 */

export type CrackState =
  /** Shut, and how long until it begins to glow, in hours of the day. */
  | { state: 'shut'; left: number }
  /** Still shut, but it will part: `left` until it does, `share` how far through it is, from 0 to 1. */
  | { state: 'glows'; left: number; share: number }
  /** Open, and how long until it shuts. */
  | { state: 'open'; left: number }
  /** Open still, and about to shut. */
  | { state: 'dulls'; left: number; share: number };

const wrap = (hour: number, every: number): number => ((hour % every) + every) % every;

/** What a crack does at an hour. */
export function crackState({ beats }: CrustRules, crack: CrustCrack, hour: number): CrackState {
  const { every, open, dulls, glows } = beats[crack.kind];
  const since = wrap(hour - crack.first, every);
  if (since < open) {
    const left = open - since;
    return left > dulls
      ? { state: 'open', left }
      : { state: 'dulls', left, share: 1 - left / dulls };
  }
  const left = every - since;
  return left > glows
    ? { state: 'shut', left: left - glows }
    : { state: 'glows', left, share: 1 - left / glows };
}

/** Which crack a spot in the sea lies in, open or not. It is widest in its middle and ends in points. */
export function crackAt({ cracks }: CrustRules, x: number, z: number): CrustCrack | undefined {
  return cracks.find((crack) => {
    const [dx, dz] = [x - crack.x, z - crack.z];
    // As the crack lies: along it, and across it.
    const along = (dx * Math.cos(crack.turn) - dz * Math.sin(crack.turn)) / (crack.long / 2);
    const across =
      dx * Math.sin(crack.turn) + dz * Math.cos(crack.turn) + crack.bend * along * along;
    return Math.abs(along) < 1 && Math.abs(across) <= (crack.wide / 2) * (1 - along * along);
  });
}

/**
 * What a cast into the field of lava finds: the water of the crack it lands
 * in, if that is open, and `covered` where the crust is shut. Any other water
 * stays what it is. The room allows `slack` hours, for a page a moment behind.
 */
export function crustWater<W extends { area: AreaId; habitat: string }>(
  rules: CrustRules,
  water: W,
  spot: { x: number; z: number },
  hour: number,
  slack = 0,
): W & { covered?: true } {
  if (water.area !== rules.area || water.habitat !== rules.habitat) return water;
  const crack = crackAt(rules, spot.x, spot.z);
  const isOpen = (at: number): boolean =>
    crack !== undefined && ['open', 'dulls'].includes(crackState(rules, crack, at).state);
  if (!crack || !(isOpen(hour) || isOpen(hour - slack) || isOpen(hour + slack))) {
    return { ...water, covered: true };
  }
  return { ...water, habitat: rules.beats[crack.kind].habitat };
}

/** Where slag drips at an hour, by its place in the list, since how long, and whether the water there is warm yet. */
export function dripAt(
  { drips }: CrustRules,
  hour: number,
): { spot: number; since: number; warm: boolean } {
  const { every, warm, spots } = drips;
  const now = wrap(hour, 24);
  const since = wrap(now, every);
  return { spot: Math.floor(now / every) % spots.length, since, warm: since < warm };
}

/** Whether a spot lies in water that has just been dripped into. */
export function isWarm(rules: CrustRules, x: number, z: number, hour: number): boolean {
  const { spot, warm } = dripAt(rules, hour);
  const at = rules.drips.spots[spot];
  return warm && at !== undefined && Math.hypot(x - at.x, z - at.z) <= rules.drips.radius;
}
