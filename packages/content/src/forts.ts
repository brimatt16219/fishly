import { LAWN } from './maps/rows.ts';
import FORTS_SHAPE from './places/fortPretend.json' with { type: 'json' };
import { FORTS_AT } from './places/simmerdown/at.ts';
import type { AreaId } from './types.ts';

export interface FortCannon {
  id: string;
  x: number;
  y: number;
  z: number;
}

/**
 * The war over the kettle at Fort Pretend. Whoever stands by a cannon sees a mark that goes
 * round on the water by itself, and fires where it is. A ball on a ring dazes the fish there
 * for a while, and warms the kettle: twice as much if the other fort hit just before. When it
 * boils there is tea, and the whole strait is full of fish that nobody shoots at. The mark
 * and the rings go by the room's clock (`packages/shared/src/forts.ts`).
 */
export interface FortRules {
  place: string;
  area: AreaId;
  x: number;
  z: number;
  /** Whoever is within this of its middle is told how it goes. */
  radius: number;
  /** The strait as it is, where fish are dazed, and all of it at tea. */
  quiet: string;
  dazed: string;
  truce: string;
  kettle: { x: number; z: number };
  cannons: readonly FortCannon[];
  /** How near one stands to a cannon, and seconds from one shot of a player to their next. */
  reach: number;
  reload: number;
  /** Seconds that a ball is in the air, and that a page may be behind or before the room. */
  flight: number;
  lag: number;
  /** The mark: the middle of its way, how far it goes to either side, and seconds for each. */
  mark: { x: number; z: number; wide: number; long: number; turns: readonly [number, number] };
  /** The rings: where each lies, how far it drifts, and how near its middle a ball counts. */
  rings: readonly { x: number; z: number }[];
  drift: number;
  hit: number;
  /** How long fish are dazed, and how far round the ring. */
  daze: { seconds: number; r: number };
  /**
   * Hits that boil the kettle, within how many seconds two from both forts count double, and
   * after how long without any it loses one, and then the next ones.
   */
  heat: { full: number; pair: number; cools: number; step: number };
  /** Seconds of tea. */
  tea: number;
  /** The children shoot too, so often, and hit so often. */
  children: { every: readonly [number, number]; hits: number };
  words: {
    near: string;
    hit: string;
    pair: string;
    miss: string;
    boils: string;
    over: string;
    shut: string;
  };
}

const at = ({ x, z }: { x: number; z: number }) => ({ x: FORTS_AT.x + x, z: FORTS_AT.z + z });

export const FORTS: FortRules = {
  place: 'fort-pretend',
  area: 'near-isles',
  ...FORTS_AT,
  radius: 30,
  quiet: 'fort-strait',
  dazed: 'dazed-water',
  truce: 'truce-water',
  kettle: at(FORTS_SHAPE.kettle),
  cannons: FORTS_SHAPE.cannons.map(({ id, x, z }) => ({ id, ...at({ x, z }), y: LAWN })),
  reach: 2.1,
  reload: 2.5,
  flight: 0.8,
  lag: 1.2,
  mark: { ...at({ x: 0, z: -2.8 }), wide: 4.6, long: 8, turns: [6.4, 9.2] },
  rings: FORTS_SHAPE.rings.map(at),
  drift: 0.9,
  hit: 1.5,
  daze: { seconds: 26, r: 2.8 },
  heat: { full: 8, pair: 40, cools: 120, step: 20 },
  tea: 70,
  children: { every: [16, 28], hits: 0.4 },
  words: {
    near: 'Two forts at war over a kettle. Stand by a cannon, and fire as the mark goes over a ring.',
    hit: 'Splash! The fish under that ring are seeing stars. Cast there.',
    pair: 'One from each fort! The kettle warms twice as fast.',
    miss: 'Only water. There is plenty more of it.',
    boils: 'The kettle boils! Tea for both sides, and the whole strait is full of fish.',
    over: 'Tea is over. To your forts!',
    shut: 'Nobody shoots at tea.',
  },
};
