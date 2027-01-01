import type { Song } from './choirTypes.ts';
import type { CrewId } from './crewTypes.ts';
import type { ChainId } from './glowering.ts';
import type { HazardGround, HazardKind } from './hazardTypes.ts';
import type { BookId } from './lendingTypes.ts';
import type { Fall } from './maps/coralSteps.ts';
import type { Pool } from './maps/islets.ts';
import type { Row } from './maps/rows.ts';
import type { RainId } from './templeTypes.ts';
import type { AreaId, Corner, HiddenPlace, SeaPlace, TimeOfDay, Way, Weather } from './types.ts';

/**
 * What lies indoors, as data: caves, cellars, halls and homes. An inside is a
 * group of rooms joined by doors, stairs, ladders and lifts. Each room is a
 * floor of its own far off on the sea's one map, so that walking, fishing,
 * people, quests and hidden places work in it as they do out of doors, and
 * whoever is in another room is simply too far away to be seen or heard.
 * `packages/content/README.md`, "Adding an inside", says how to write one.
 */

/** How one goes through. It gives the sound, how long it is dark, and what the button would say. */
export const DOOR_KINDS = ['door', 'stairs', 'ladder', 'lift', 'crawl', 'slide', 'page'] as const;
export type DoorKind = (typeof DOOR_KINDS)[number];

/** One side of a door. In a room its place is round the room's middle, out of doors in the sea's metres. */
export interface DoorSide {
  /** The room it is in. Out in the world if left out. */
  room?: string;
  x: number;
  z: number;
  reach: number;
  /** What its button says. */
  label: string;
  /** Where whoever comes in by it is put down, and which way they face, in degrees. */
  stand: { x: number; z: number; facing: number };
}

/** What a player must have done. All that is named has to hold. */
export interface Opens {
  /** A quest finished, or taken as far as this step, counted from 0. */
  quest?: { id: string; from?: number };
  /** A hidden place found. */
  found?: string;
  /** The hour, for something that is shut by day or by night. */
  time?: readonly TimeOfDay[];
  /** Something whispered to the giant of Emberjaw that he is dreaming of now (`dreams.ts`). */
  dreams?: true;
  /** All of these rains let back in at the temple of Swelter (`temple.ts`). */
  rains?: readonly RainId[];
  /** The least rank with each crew of Lashings that is named. */
  ranks?: Readonly<Partial<Record<CrewId, number>>>;
  /** Tonight's word said to whoever is behind it (`undersold.ts`): it holds until the next night. */
  word?: true;
  /** A rod of the player's own that is sold there, or one of these: it is looked at and handed back. */
  shows?: { soldIn?: AreaId; rods?: readonly string[] };
  /** Any gear against this that they own: it is felt between two fingers, and never taken. */
  warm?: HazardKind;
  /** The few seconds after a seventh wave of the Stormcrown Isles (`storm.ts`), when the sea has sucked it dry. */
  wave?: true;
  /** This song of the Sunken Choir, or the moment between two (`choir.ts`). */
  song?: Song | 'between';
  /** The nights on which no moon lies in the Moon Basin (`latePlaces.ts`). */
  moonless?: true;
  /** Only in one of these weathers, as at the foot of the rainbow (`fleeting.ts`). */
  weather?: readonly Weather[];
  /** The slab of the Upturned Glass, while somebody has it lifted (`placeTricks.ts`). */
  slab?: true;
  /** The bed of the Plughole, while somebody has the plug out (`undertow.ts`). */
  plug?: true;
  /** The thirteenth door of Longwhile: for an hour of the game after noon (`longwhile.ts`). */
  thirteenth?: true;
  /** The great splash of Thunderhearth, while the tune that somebody rang stands in it (`thunderhearth.ts`). */
  tune?: true;
  /** A door under Glowering, while the light of this chain stands at it (`glowering.ts`). */
  chain?: ChainId;
  /** This book of the Lending Rocks out in their name (`lending.ts`). Until then its door is not there at all. */
  book?: BookId;
  /** To have stood in one fight with this boss, by its id, whether it was won or lost. */
  fought?: string;
}

export interface InsideDoor {
  id: string;
  kind: DoorKind;
  /** Going from `a` to `b` is going in, or farther in. */
  a: DoorSide;
  b: DoorSide;
  /** Only from `a` to `b`. */
  oneWay?: true;
  /**
   * What opens it from `a`. From `b` everything is always open, so that
   * nobody is ever shut in. `shut` is what is said of it until then.
   */
  opens?: Opens;
  shut?: string;
}

/** Small things that drift in the air of a room. */
export interface Motes {
  /** From first to last, as they fade. */
  colors: readonly number[];
  /** Metres a second they rise, below nothing if they sink. */
  rise: number;
  /** How many a second are let go within sight. */
  every: number;
  /** A ring for a bubble, a dot for dust. */
  shape: 'dot' | 'ring' | 'plus';
  /** Only from here, and this far round it. All over the picture if left out. */
  from?: { x: number; y: number; z: number; within: number };
}

/** A sound that is heard in a room now and then, from one spot in it or from nowhere. */
export interface RoomSound {
  effect: string;
  /** Seconds between one and the next, at least and at most. Nothing sounds all the time. */
  every: readonly [number, number];
  at?: { x: number; z: number };
}

/**
 * How a room looks and sounds. One colour rules it and one other breaks it:
 * they are written down first, and `wears` says what wears the second.
 */
export interface RoomLook {
  rules: number;
  breaks: number;
  wears: string;
  /** The light from overhead and how strong it is. */
  light: { color: number; strength: number };
  /** The soft light from above and from below, and how strong both are. */
  soft: { above: number; below: number; strength: number };
  /** The colour of a lamp's light on the ground here. Warm orange if left out. */
  lamps?: number;
  /** How strongly its lamps shine on what is round them, from 0 to 1. A little over half if left out. */
  lampsLit?: number;
  /** What lies past the walls: near black, with some of the ruling colour in it. */
  dark: number;
  /** Nothing lights it but the lamps that are carried and left there, so it may be as dark as it likes. */
  ownLamp?: true;
  motes?: readonly Motes[];
  sounds?: readonly RoomSound[];
  /** What is underfoot, for footsteps. Stone if left out. */
  underfoot?: 'boards' | 'stone' | 'grass' | 'sand';
  /** The share of the rain that is heard in here. */
  rain?: number;
}

/** Water in a room. It lies over nothing: its glow is the lamp of the room. */
export interface RoomPool {
  area: AreaId;
  habitat: string;
  /** Which of the room's pools in its shape file it is. */
  pool: string;
  /** Its own light: the colour at its rim, over its depth, and of what moves on it. */
  glow: {
    rim: number;
    deep: number;
    light: number;
    /**
     * Where its light comes from: wide pale bands along its rim if left out, no more than a line of
     * them, or out of the deep, with something large that goes by down there now and then.
     */
    from?: 'thin' | 'deep';
    /** With this it is dark at its shore, and this is what shines up out of its middle. */
    below?: number;
  };
  /** Where its light falls on the room, round the room's middle. */
  shines?: readonly { x: number; y: number; z: number }[];
  /** What water it is, and how it looks, follows from what its player has whispered (`dreams.ts`). */
  dreamt?: true;
  /** It rises and sinks, so the page draws it by itself. Its height on the map is its highest. */
  moves?: true;
  /** No water at all, but cloud, which the page draws. */
  cloud?: true;
}

/** The outlines of a room, which Blender builds its shell from. */
export interface RoomShape {
  /** How high its floor is. */
  floor: number;
  /** The foot of its walls, going round. */
  shell: readonly Corner[];
  /** How high the walls behind it stand. Those before it are cut low. */
  wall: number;
  /** Raised floors, the highest first, each with the openings of its stairs. */
  raised?: Readonly<
    Record<
      string,
      {
        y: number;
        outline: readonly Corner[];
        gaps?: readonly { x: number; z: number; width: number; depth: number }[];
      }
    >
  >;
  /** Water, and the bridges over it, where nobody is stopped at its edge. */
  pools?: Readonly<
    Record<
      string,
      {
        y: number;
        /**
         * It covers all of the room that is no raised floor, and is gone while the
         * spirit bell of Mistmere Fen rings: then what is under it is walked on.
         */
        drains?: true;
        /**
         * Boats sail in it (`candlemouth.ts`): it goes from wall to wall at the height of the
         * sea, and the only floor is the raised ones, whose edges boats lie against.
         */
        sails?: true;
        /** It stands over the floor for this song of the Sunken Choir, and is a floor to walk on for the other. */
        song?: Song;
        /** It stands higher than the lowest floor, behind the brink of this raised one. */
        behind?: string;
        outline: readonly Corner[];
        gaps?: readonly { x: number; z: number; width: number; depth: number }[];
      }
    >
  >;
  /**
   * It is no room but isles over nothing: only on these does one stand. Each has a model of its own,
   * `inside-<room>-<isle>`, and with `lifts` the page moves all of it up and down (`dangles.ts`).
   */
  isles?: Readonly<Record<string, { y: number; outline: readonly Corner[]; lifts?: true }>>;
  /** Parts of the shell with no wall at all: an edge one looks over. */
  open?: readonly { x: number; z: number; width: number; depth: number }[];
}

/** One room, written round its own middle. */
export interface InsideRoom {
  id: string;
  name: string;
  shape: RoomShape;
  look: RoomLook;
  /**
   * It has no roof: the light, the hour and the rain of the sky are its own, and
   * `look` says only what lies past it and what is heard.
   */
  openAir?: true;
  /** With `openAir`: the place of the sea whose own light and lamps it has too, but not its mist. */
  lightOf?: string;
  /** How it is looked at, where that is not simply whole: how much nearer than usual, and how many metres lower. */
  view?: { zoom: number; down: number };
  /** How it looks once the player has done something there: the last that holds counts. */
  turns?: readonly {
    once: Opens;
    look: Partial<RoomLook>;
    /** Light that falls on the room from then on, as from lamps the player has lit. */
    shines?: readonly { x: number; y: number; z: number; color: number }[];
  }[];
  /**
   * How it was, for as long as the spirit bell rings: its look then, what
   * stands in it only then and only now, and who is there.
   */
  past?: {
    look: Partial<RoomLook>;
    thenOnly?: readonly Row[];
    nowOnly?: readonly Row[];
    folk?: readonly {
      as: 'man' | 'woman' | 'child' | 'old';
      x: number;
      y: number;
      z: number;
      turn: number;
    }[];
  };
  pools?: readonly RoomPool[];
  falls?: readonly Fall[];
  /** Everything that stands in it. What hangs on a wall goes in `hung`, so that it goes when its wall does. */
  things: readonly Row[];
  hung?: readonly Row[];
  walkways?: readonly Row[];
  walls?: readonly (readonly Corner[])[];
  /** What is there to be walked on only at times, round the room's middle too. */
  ways?: readonly (Omit<Way, 'walkways'> & { walkways: readonly Row[] })[];
  /** How much of its box each of its own models blocks. */
  blocking?: Readonly<Record<string, number>>;
  /** Where it asks for gear against cold, storm or depth, round the room's own middle. */
  hazards?: readonly HazardGround[];
}

export interface Inside {
  id: string;
  name: string;
  /** The place in the sea it belongs to, or whoever carries it about. */
  of: string;
  /** No door of it leads out into the world: whoever is in it goes out by something of its own (`swallow.ts`, `halfPint.ts`, `lines.ts`). */
  noWayOut?: 'swallow' | 'half-pint' | 'line';
  /** The models of all its rooms are in one file, `inside-<pack>`, sent for near its first door. */
  pack: string;
  /** From how near a door out in the world that file is sent for, in metres, if less far than usual: where every new player passes by. */
  sentWithin?: number;
  rooms: readonly InsideRoom[];
  doors: readonly InsideDoor[];
}

/** A room as it stands on the sea's map. */
export interface PlacedRoom {
  sea: SeaPlace;
  inside: Inside;
  room: InsideRoom;
}

export type { Corner, HiddenPlace, Pool };
