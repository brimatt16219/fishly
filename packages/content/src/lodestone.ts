import { LODE_POOL_Y, LODESTONE_AT, LODESTONE_SHAPE } from './places/lodestoneRock.ts';
import type { AreaId } from './types.ts';

/** Something of iron that stands in the pool, and the water round it that is its own. */
export interface LodeIron {
  x: number;
  z: number;
  r: number;
  habitat: string;
}

/**
 * How a bobber slides at Lodestone Rock: straight to the stone, always as fast, from where it
 * came down. The room and every page reckon it by the same rule
 * (`packages/shared/src/lodestone.ts`), so nothing is sent for it.
 */
export interface LodeRules {
  place: string;
  area: AreaId;
  /** The middle of the stone, and the height of the water. */
  x: number;
  y: number;
  z: number;
  /** The water of the pool that belongs to nothing in it. */
  open: string;
  /** The water at the foot of the stone, and how far out that goes. */
  foot: { habitat: string; r: number };
  irons: readonly LodeIron[];
  /** Metres a second, and how far from the middle of the stone it comes to rest. */
  pace: number;
  stops: number;
  words: { near: string; clack: string };
}

const { stone, irons } = LODESTONE_SHAPE;

export const LODESTONE: LodeRules = {
  place: 'lodestone-rock',
  area: 'far-isles',
  x: LODESTONE_AT.x + stone.x,
  y: LODE_POOL_Y,
  z: LODESTONE_AT.z + stone.z,
  open: 'sliding-water',
  foot: { habitat: 'stone-foot', r: stone.foot },
  irons: irons.map(({ kind, x, z, r }) => ({
    x: LODESTONE_AT.x + x,
    z: LODESTONE_AT.z + z,
    r,
    habitat: kind === 'nails' ? 'among-nails' : 'anchor-side',
  })),
  pace: 0.4,
  stops: stone.stops,
  words: {
    near: 'No bobber stays put here. It slides to the black stone, and what it is passing when a fish comes decides which fish.',
    clack: 'Clack. It is fast to the stone.',
  },
};
