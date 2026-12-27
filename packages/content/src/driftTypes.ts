import type { AreaId, Corner } from './types.ts';
import type { CarrierRules } from './wanderTypes.ts';

/**
 * The Lantern Drift: a raft that goes over the sea with a crowd of lights, by night and only by
 * night. `drift.ts` has its numbers, `packages/shared/src/drift.ts` its rules.
 */
export interface DriftRules extends CarrierRules {
  area: AreaId;
  /** What the chart and the arrows call it to whoever has not been on it. */
  rumour: string;
  /** Its way over the sea, and over how many nights it goes along all of it. */
  way: readonly Corner[];
  nights: number;
  /** Where each of those nights goes, as the notice board says it. */
  where: readonly string[];
  /** The hours of the day at which it comes and goes. It is there over midnight. */
  comes: number;
  goes: number;
  /** Seconds before it goes that everybody on it is told. */
  warns: number;
  /** Seconds it waits at most past its hour for whoever has a fish on the line. */
  waits: number;
  /** How far from its middle its waters reach, in metres. */
  waters: number;
  /** Its three waters: between the lights, under one of them, and under one that somebody set down. */
  dark: string;
  lights: string;
  set: string;
  /** Where the lights lie about it, and where those lie that players set down, in this order. */
  jellies: readonly Corner[];
  slots: readonly Corner[];
  /** A bobber this near the middle of a light has come down on it, in metres. */
  under: number;
  /** Seconds a light is dim after a fish was landed from under it: one that swam up by itself, and one set down. */
  dims: { jelly: number; set: number };
  /** Where a light is taken from and set down. */
  rack: { x: number; z: number; reach: number };
  words: {
    set: string;
    again: string;
    warns: string;
    /** To whoever was put into their boat at dawn, and to whoever was put ashore. */
    boat: string;
    shore: string;
    /** Why a line comes in then. */
    line: string;
  };
}
