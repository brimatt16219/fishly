import type { GearShop, HazardGround } from '../hazardTypes.ts';
import type { Fall } from '../maps/coralSteps.ts';
import type { Row } from '../maps/rows.ts';
import type {
  AreaId,
  BoatDock,
  Corner,
  IslandMap,
  Placement,
  SeaPlace,
  Span,
  Way,
} from '../types.ts';

/** Ground, and all that stands and lies on it, round the middle of the place it belongs to. */
export interface GroundData {
  /** Its ground: models of its own, `isle-<id>` first. */
  shore: readonly Row[];
  /** Ground tall enough to cast shadows, and ground with grass all over it. */
  cliffs?: readonly Row[];
  lawn?: readonly Row[];
  walkways?: readonly Row[];
  lamps?: readonly Row[];
  things: readonly Row[];
  afloat?: readonly Row[];
  land: Readonly<Record<string, readonly Corner[]>>;
  walls?: readonly (readonly Corner[])[];
  /** `area`: whose water it is, where that is not the place's. The first that a spot is in counts. */
  waters: readonly { habitat: string; area?: AreaId; outline: readonly Corner[] }[];
  /** Water on its land that is fished, over the sea; `flow` is the middle of a stream, from its spring on. */
  pools?: readonly {
    habitat: string;
    /** Whose water it is, where that is not the place's. */
    area?: AreaId;
    y: number;
    outline: readonly Corner[];
    /** It is not always there, and the page draws it where that is known. */
    comesAndGoes?: true;
    flow?: readonly Corner[];
    /** So still that it mirrors the sky. */
    still?: true;
    /** It rises and sinks, and `y` is its highest. */
    moves?: true;
    /** No water at all, but cloud, which its model draws whole. */
    cloud?: true;
    /** It is its own lamp: the colour at its rim, over its depth, and of what moves on it. */
    glow?: { rim: number; deep: number; light: number };
    /** Under a cliff: a throw over its edge that falls short runs on until it lies here (`WalkMap.runsOn`). */
    below?: true;
  }[];
  /** Water falling from one level to the next, for the page to draw. */
  falls?: readonly Fall[];
  terraces?: NonNullable<IslandMap['terraces']>;
  ways?: readonly (Omit<Way, 'walkways'> & { walkways: readonly Placement[] })[];
  /** How much of its box each of its own models blocks, as `BLOCKING` for Lanternquay. */
  blocking?: Readonly<Record<string, number>>;
  /**
   * Its leaves are brushed aside by whoever walks through them
   * (`apps/client/src/render/brush.ts`). Plants of the kits always are.
   */
  givesWay?: true;
  /** Where it asks for gear against cold, storm or depth. Of two that lie over each other the first counts. */
  hazards?: readonly HazardGround[];
}

/** A small place as its file writes it, round its own middle. A boat lands on its +z side. */
export interface PlaceData extends GroundData {
  /** Its spot on the chart, and what else belongs to the place itself, such as a sky of its own. */
  sea: SeaPlace;
  /** Whose fish its waters hold: a region of small places, or the open sea. */
  area: AreaId;
  /** Where a boat is called, round the place's own middle like everything else. */
  dock: Omit<BoatDock, 'area'>;
  /** By its shrine, if it has one: where whoever is knocked out near here wakes. */
  wakes?: readonly Corner[];
}

/** Something that is heard at a spot now and then while a player is near, such as a drip or a creak. */
export interface PlaceSound {
  /** One of the page's effects (`apps/client/src/audio`). */
  effect: string;
  x: number;
  z: number;
  /** Seconds between one time and the next. */
  every: Span;
  /** From 0 to 3, as effects have it. */
  size?: number;
}

/**
 * One part of a large place: a piece of its ground with all that stands on
 * it, in a file of its own. The page builds it by itself as a player comes
 * near and takes it down behind them, so a place can be 400 m long and a
 * phone never carries more than what is round the player.
 */
export interface PlacePart extends GroundData {
  /** A short word, unique in its place. Its models may go in a group `islet-<place>-<id>`, a file of their own. */
  id: string;
  /** Where all of it stands, from corner to corner: [lowest x, lowest z, highest x, highest z]. 60 to 100 m a side. */
  box: readonly [minX: number, minZ: number, maxX: number, maxZ: number];
  sounds?: readonly PlaceSound[];
  /**
   * Metres farther off than any other part at which it is there already: for something so tall
   * that its top stands in the picture of somebody who is far behind it.
   */
  tall?: number;
}

/** A place too large to be drawn whole. Everything in it is round its own middle, in whichever part. */
export interface LargePlaceData {
  /** With `half`, if it is far longer than it is wide. */
  sea: SeaPlace;
  /** Whose fish its waters hold. */
  area: AreaId;
  dock: Omit<BoatDock, 'area'>;
  /** Its other landings, for an island that is long to walk. */
  more?: readonly Omit<BoatDock, 'area'>[];
  /** By its shrine: where whoever is knocked out near here wakes. */
  wakes?: readonly Corner[];
  /**
   * The middles of its ways, for the maps. With them the maps also paint its ground in the colours
   * of its own models, level by level (`apps/client/src/map/ground.ts`).
   */
  roads?: readonly (readonly Corner[])[];
  /** Where its gear against cold, storm or depth is sold. */
  gearShop?: Omit<GearShop, 'place'>;
  /** Those that lie nearest the dock first: they are built first for a player who is put down there. */
  parts: readonly PlacePart[];
}
