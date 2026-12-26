import type { AreaId, Corner } from './types.ts';

/** How a great beast of Old Daylight is built and how it carries: a neck that comes down, a back, or wings. */
export type BeastKindId =
  'longneck' | 'crested' | 'plated' | 'sailed' | 'horned' | 'armoured' | 'flyer';

/** Where those it carries stand: metres ahead of the middle of its body, and up from the ground. */
export interface BeastReach {
  ahead: number;
  up: number;
}

export interface BeastKind {
  /** Metres a second on its round, and through the air for one that flies. */
  speed: number;
  /** How high it flies between two places. */
  flies?: number;
  /** Its body without neck and tail, which nobody walks through. */
  body: { long: number; wide: number; high: number };
  /** Where they stand while it walks, while it bows to let them up or down, and while it carries them. */
  walks: BeastReach;
  bows: BeastReach;
  carries: BeastReach;
  /** Half of what they stand on, across and along. */
  top: { x: number; z: number };
}

/** A place where a beast stands for some hours of its day. */
export interface BeastStand {
  /** A spot of the roads (`places/oldDaylight.json`), and the way it faces there, in degrees: 0 is towards +z. */
  at: string;
  turn: number;
  /** How high the ground is there. */
  y: number;
  /** Where those it carries get on and off, in the sea: firm ground beside its head or its flank. */
  down: Corner;
  /** What one fishes from there, for the words on the page. */
  over?: string;
  /** Metres a second on the way there, if it takes its time. */
  pace?: number;
}

export interface Beast {
  /** `aboard` of a player is this, as it would be a boat's owner. Never change it. */
  id: string;
  name: string;
  kind: BeastKindId;
  /** Against the measures of its kind. */
  scale: number;
  /** Which colours it wears: a version of its model. */
  look: number;
  /** Its place in the ring, from 0 to 12. The seventh, 6, is nobody's. */
  ring: number;
  /** Its round: where it stands, and until which hour. It begins in the ring, and its last stand ends before the evening. */
  round: readonly { stand: string; until: number }[];
}

/** The hours of the evening ring, in order. */
export interface RingHours {
  /** The light begins to sink, and is down. */
  sinks: number;
  down: number;
  /** Every beast is in its place by then, and the first breath is drawn. */
  breathes: number;
  /** The last breath is out, and the light rises until it is up. */
  rises: number;
  up: number;
  /** What a full ring brought is gone again. */
  dawn: number;
}

/** The line of the light: how far it reaches from its middle, with x squeezed by `across`. */
export interface LightRules {
  x: number;
  z: number;
  across: number;
  dusk: number;
  usual: number;
  full: number;
}

export interface DaylightRules {
  /** The place in the sea, and whose page its fish are on. */
  place: string;
  area: AreaId;
  light: LightRules;
  /** How high its ground is, but for the High Shelf. */
  ground: number;
  /** Seconds of one hour of the game (`world.ts`). */
  hour: number;
  hours: RingHours;
  /** Seconds of one breath, in and out. */
  breath: number;
  /** The hollow in the bank, in the sea, and how many seconds of the breathing one stands in it to have been there. */
  hollow: { x: number; z: number; halfX: number; halfZ: number; stands: number };
  /** The water that is there only after a full ring. */
  hollows: string;
  kinds: Readonly<Record<BeastKindId, BeastKind>>;
  stands: Readonly<Record<string, BeastStand>>;
  beasts: readonly Beast[];
  /** The one that has its back to the lake in the ring. */
  oldest: string;
  /** The spots of the roads, in the sea, and the roads between them. */
  nodes: Readonly<Record<string, Corner>>;
  roads: readonly (readonly string[])[];
  /**
   * How one is lifted, out of the rough test of a neck (task 5.65.3): the calmer
   * of its ways, which holds its head low and stands still while one fishes. The
   * owner has yet to play that test, so every number of it is here and in `kinds`.
   */
  lift: {
    /** Seconds one stands still, and how near the spot where it bows. */
    still: number;
    near: number;
    /** Seconds of each thing it does. */
    bows: number;
    waits: number;
    /** After the first is up it waits so long for others. */
    others: number;
    lifts: number;
    carries: number;
    lowers: number;
    /** Somebody who comes on this near its head at more than `runs` metres a second has it turn away, for so long. */
    shies: { near: number; runs: number; seconds: number };
    places: number;
    /** It bows to nobody with less than so many hours left where it stands, or where it is going. */
    spare: number;
    /** Nor between these hours, when they all have somewhere to be. */
    evening: readonly [from: number, until: number];
  };
  /** Where the egg of the tale lies in the grass, beside the thirteenth place. */
  egg: { x: number; z: number };
  /**
   * The walk: with somebody beside it who carries some of the light, the oldest goes on past
   * where it has always stopped, into the surf, and looks out until the morning.
   */
  walk: {
    /** Its round on such a night. It parts from its usual one as it leaves the ring, and comes back to it in the day. */
    round: Beast['round'];
    stand: string;
    /** How near one has to be to it, from its tail to its head, in metres, as it sets out, and for what share of the way. */
    near: number;
    share: number;
    /** The hour by which it is back on its usual round. */
    over: number;
    /** Metres from one of the green spots where it has trodden to the next. */
    treads: number;
  };
  /** The roots that lead down off the High Shelf: where one takes hold, and where one lands. */
  roots: { x: number; z: number; reach: number; to: { x: number; z: number } };
  /** What a player's evenings in the ring bring, by how many: they know one, the first fern that stays green, and a title. */
  evenings: { ferns: number; title: number; titleId: string };
  /** Ferns at the line that stay green for good for whoever has been there often: the first for `evenings.ferns`, and one more each evening. */
  ferns: readonly Corner[];
  /** Spots past the line that never lost their colours, and how far round: a fire, and pools that the lake feeds. */
  kept: readonly { x: number; z: number; keeps: number }[];
  /** Whose fish come up as a black lump: the water of the Pans. */
  tar: string;
}
