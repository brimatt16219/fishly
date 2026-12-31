import { inRoom } from './insides/index.ts';
import {
  MAST,
  onThunderhearth,
  RINGING,
  SHOP,
  THUNDERHEARTH_AT,
} from './places/thunderhearth/at.ts';
import { OLD_FIRE, STRUCK_COVE } from './places/thunderhearth/shape.ts';
import type { AreaId } from './types.ts';

/**
 * What Thunderhearth, the island of fire and lightning, does by itself (task 5.142): the great rod
 * of copper, which calls down the next stroke and charges the water under it; the tongs that one
 * borrows for the lava; and the great trees of glass, which open a room for whoever plays them
 * right. Seconds are real ones. The rules are in `packages/shared/src/thunderhearth.ts`.
 */
interface Spot {
  x: number;
  z: number;
}

/** The great rod: only luck and which water it is change by it, for everybody alike. */
export interface GreatRodRules {
  mast: Spot & { reach: number };
  /** Seconds that it takes to stand, and until the stroke has come down it, from the first pull. */
  stands: number;
  strikes: number;
  /** Seconds that the water stays charged, and that the rod rests afterwards. */
  lasts: number;
  rests: number;
  /** What the water is while it is charged. */
  charges: Readonly<Record<string, string>>;
  /** Luck in it, times what else there is: the cap on all of that together holds here too. */
  luck: number;
}

/** Something that holds a line over the lava of this island, for whoever has no rod that can. */
export interface TongsRules {
  counter: Spot & { reach: number };
  price: number;
  /** Seconds that they are borrowed for, wherever one goes in them. */
  lasts: number;
  /** The lava they are good for. */
  over: readonly string[];
}

export interface RingingRules {
  /** The seven great trees, the lowest first, and how near one has to be to ring one. */
  trees: readonly Spot[];
  reach: number;
  /** Which are rung, one after another, by their number. */
  tune: readonly number[];
  /** A pause of so many seconds, and one begins again. */
  forgets: number;
  /** Seconds that the splash stands open. */
  opens: number;
  /** Where the Organ breathes the same tune, how often in seconds, and how far off it is heard. */
  organ: Spot & { every: number; heard: number };
}

export interface ThunderhearthRules {
  place: string;
  area: AreaId;
  middle: Spot;
  rod: GreatRodRules;
  tongs: TongsRules;
  tune: RingingRules;
}

export const THUNDERHEARTH_RULES: ThunderhearthRules = {
  place: 'thunderhearth',
  area: 'ember-isles',
  middle: THUNDERHEARTH_AT,
  rod: {
    mast: { ...onThunderhearth(MAST.x, MAST.z), reach: 4.6 },
    stands: 4,
    strikes: 9,
    lasts: 240,
    rests: 300,
    charges: { [STRUCK_COVE]: 'charged-cove', [OLD_FIRE]: 'woken-fire' },
    luck: 1.5,
  },
  tongs: {
    counter: { ...onThunderhearth(SHOP.x, SHOP.z), reach: 3.4 },
    price: 1_200,
    lasts: 1_800,
    over: [OLD_FIRE, 'woken-fire'],
  },
  tune: {
    trees: RINGING.map(({ x, z }) => onThunderhearth(x, z)),
    reach: 2.6,
    tune: [0, 2, 4, 3, 6],
    forgets: 20,
    opens: 60,
    organ: { ...onThunderhearth(4, -84), every: 26, heard: 46 },
  },
};

export const RINGING_ROOM = 'the-ringing-room';
/** The middle of the room under the splash, on the map of the sea. */
export const ringingRoomAt = (x: number, z: number): Spot => inRoom(RINGING_ROOM, x, z);
