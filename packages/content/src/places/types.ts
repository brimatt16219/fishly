import type { Fall } from '../maps/coralSteps.ts';
import type { Row } from '../maps/rows.ts';
import type { AreaId, BoatDock, Corner, IslandMap, Placement, SeaPlace, Way } from '../types.ts';

/** A small place as its file writes it, round its own middle. A boat lands on its +z side. */
export interface PlaceData {
  /** Its spot on the chart, and what else belongs to the place itself, such as a sky of its own. */
  sea: SeaPlace;
  /** Whose fish its waters hold: a region of small places, or the open sea. */
  area: AreaId;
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
  waters: readonly { habitat: string; outline: readonly Corner[] }[];
  /** Water on its land that is fished, over the sea; `flow` is the middle of a stream, from its spring on. */
  pools?: readonly {
    habitat: string;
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
  }[];
  /** Water falling from one level to the next, for the page to draw. */
  falls?: readonly Fall[];
  terraces?: NonNullable<IslandMap['terraces']>;
  ways?: readonly (Omit<Way, 'walkways'> & { walkways: readonly Placement[] })[];
  /** How much of its box each of its own models blocks, as `BLOCKING` for Lanternquay. */
  blocking?: Readonly<Record<string, number>>;
  /** Where a boat is called, round the place's own middle like everything else. */
  dock: Omit<BoatDock, 'area'>;
}
