import { type ActId, INSIDE_ROOMS, type Note, SEA, UNDERTOW } from '@fishly/content';

const { plug, tune, fleet } = UNDERTOW;
type Spot = { x: number; z: number };

const hole = SEA.places.find(({ id }) => id === plug.place) ?? { x: 0, z: 0 };
/** The middle of the whirl, over the dark that is drawn below it (tools/models/place_plughole.py). */
export const WHIRL_AT = { x: hole.x + 1, y: 0.5, z: hole.z - 4 } as const;

/** From one row of a ship's windows to the next, as the model has it (tools/models/place_upright_fleet.py). */
export const DECK_HEIGHT = 3.2;
/** How high a ship hangs with this deck at the water. */
export const goesTo = (deck: number): number => 0.24 - deck * DECK_HEIGHT;
/** Whether the camera looks at the ships from before them. */
export const shipsSeen = (yaw: number): boolean => Math.cos(yaw) > -0.1;

export const LINK_LONG = 0.34;
/** Where the chain comes over its wheel, and the water that stands in the hatch of the last stair. */
export const CHAIN_HANGS = { x: plug.chain.x + 0.32, y: 4.9, z: plug.chain.z + 0.98 } as const;
const bowl = INSIDE_ROOMS.find(({ room }) => room.id === plug.bowl);
const [, hatchX = 0, hatchY = 0, hatchZ = 0, hatchTurn = 0] =
  bowl?.room.things.find(([model]) => model === 'plug-stair-down') ?? [];
export const BED_HATCH = {
  x: (bowl?.sea.x ?? 0) + hatchX,
  y: hatchY,
  z: (bowl?.sea.z ?? 0) + hatchZ,
  turn: (hatchTurn / 180) * Math.PI,
} as const;

/** The three voices, in half tones. */
export const PITCHES: Readonly<Record<Note, number>> = { low: -5, middle: 0, high: 7 };
/** Seconds from one note of the pool to the next. */
const BEAT = 0.62;

/** Which note of a tune is to be heard so many seconds after it began: none before it, or once it is over. */
export function noteAt(seconds: number, count: number): number | undefined {
  const now = Math.floor(seconds / BEAT);
  return now >= 0 && now < count ? now : undefined;
}

/** Where a quest that asks for the plug, a tune or level ships leads. */
export function undertowSpot(act: ActId, from: Spot): (Spot & { reach: number }) | undefined {
  if (act === 'plug') return plug.chain;
  if (act === 'tune') return tune.pipes[1];
  if (act !== 'dress') return undefined;
  const away = ({ x, z }: Spot): number => Math.hypot(x - from.x, z - from.z);
  return fleet.ships.map(({ capstan }) => capstan).sort((a, b) => away(a) - away(b))[0];
}
