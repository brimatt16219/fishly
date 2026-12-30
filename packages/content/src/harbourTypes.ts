import type { AreaId, Boat, Corner } from './types.ts';

/**
 * What moves in Burnishaw, the machine harbour (task 5.138): a railway round it, steam lifts, a
 * crane that lifts a ship, a bridge that opens for masts, machines that one wakes, and airships.
 * All of it but the bridge and the machines goes by the clock alone, so that it is the same for
 * everybody and has nothing to keep. The rules are in `packages/shared/src/harbour.ts`.
 */
export interface HarbourSpot {
  x: number;
  z: number;
}

/** A stop of the railway. */
export interface HarbourStop extends HarbourSpot {
  id: string;
  name: string;
  /** Where one stands to get on and is put down, in the sea's metres. */
  platform: HarbourSpot;
}

export interface HarbourTrain {
  /** The rails, closed, in the sea's metres and the way the trains go. */
  rails: readonly Corner[];
  y: number;
  stops: readonly HarbourStop[];
  trains: number;
  carriages: number;
  /** Metres from the middle of one carriage to that of the next, and from the first to the engine. */
  coupled: number;
  /** Seconds for all the way round, metres a second, and how much of that it gathers in a second. */
  round: number;
  speed: number;
  gathers: number;
  /** How far from a platform's middle one may get on. */
  reach: number;
  body: Boat;
}

/** A steam lift: it goes up and down by itself. */
export interface HarbourLift extends HarbourSpot {
  id: string;
  name: string;
  /** Where one gets on and is put down, below and above. */
  low: HarbourSpot;
  high: HarbourSpot;
  /** Which way its open sides lie, in radians: along its own z. */
  facing: number;
  /** Seconds that it is ahead of the others. */
  ahead: number;
}

export interface HarbourLifts {
  low: number;
  high: number;
  /** Seconds that it stands at each end, and that it is on its way. */
  stands: number;
  travels: number;
  reach: number;
  body: Boat;
  each: readonly HarbourLift[];
}

export interface HarbourCrane extends HarbourSpot {
  /** Metres from its middle to the hook, and how high over the sea the beam is. */
  reach: number;
  beam: number;
  /** Which way it points over the ship's berth and over her cradle, in degrees from +z towards +x. */
  berth: number;
  cradle: number;
  /** Which way the ship's bow points in the water and in the cradle, in degrees the same way. */
  lies: readonly [afloat: number, stood: number];
  /** How high her keel is over the sea in the water, in the cradle, and while she is swung. */
  floats: number;
  stood: number;
  swung: number;
  /** Seconds for all of it, there and back. */
  round: number;
}

export interface HarbourBridge extends HarbourSpot {
  /** Its length along x and half its width. */
  long: number;
  half: number;
  /** The model on the sea's map that a mast does not go under while it is down. */
  model: string;
  way: string;
  /** Metres from it, along the way in and to each side, at which a boat with a mast is heard. */
  hears: { along: number; aside: number };
  /** Seconds that its bell rings first, that it takes to rise or come down, and that it stays up at least. */
  rings: number;
  moves: number;
  stays: number;
  /** Seconds after which a boat that lies still is not waited for. */
  waits: number;
  /** Where whoever still stands on it is walked to. */
  ends: readonly [HarbourSpot, HarbourSpot];
}

/** What one wakes by a lever or a valve, for everybody. */
export interface HarbourMachine extends HarbourSpot {
  id: MachineId;
  name: string;
  /** On the button. */
  label: string;
  /** Said to everybody near by as it wakes, to whoever pulls it while it is awake, and as it sleeps. */
  wakes: string;
  awake: string;
  sleeps: string;
  reach: number;
}
export const MACHINE_IDS = ['lamps', 'fountains', 'outflow'] as const;
export type MachineId = (typeof MACHINE_IDS)[number];

/** It goes round an oval: its middle, half of its length and width, and how high over the sea. */
export interface HarbourAirship extends HarbourSpot {
  wide: number;
  deep: number;
  y: number;
  /** Seconds for all of it, below nothing the other way round, and how far along it is at the start of the clock, from 0 to 1. */
  round: number;
  from: number;
}

export interface HarbourRules {
  place: string;
  area: AreaId;
  train: HarbourTrain;
  lifts: HarbourLifts;
  crane: HarbourCrane;
  bridge: HarbourBridge;
  /** Seconds that a machine is awake. */
  awake: number;
  machines: readonly HarbourMachine[];
  airships: readonly HarbourAirship[];
  /** From this near an airship what floats by a player's boat may be a parcel of theirs, in metres. */
  drops: number;
}
