import type { Tell } from './bite.ts';
import type { ReelSetup } from './reel.ts';
import type { FishSize } from './weight.ts';

/**
 * What the browser and the server say to each other about fishing. The
 * server decides everything; the browser sends what the player did and
 * draws what it is told. Nothing here names the fish before `result`.
 */

/** From the browser. */
export type ClientMessage =
  /** The bobber has been thrown. `facing` is in radians, `power` the charge from 0 to 1. */
  | { type: 'cast'; x: number; z: number; facing: number; power: number }
  /** Pressed while the bobber was under. */
  | { type: 'hook' }
  /** The reel input changed on this step of the fight. It starts released. */
  | { type: 'input'; step: number }
  /** The browser's fight has ended. The server replays the input and decides. */
  | { type: 'done' }
  /** The line was pulled in, or the player walked away. */
  | { type: 'cancel' }
  | { type: 'equip'; rodId: string };

/** A landed fish, as the reveal shows it. */
export interface CaughtFish {
  fishId: string;
  grams: number;
  size: FishSize;
  /** Coins a merchant would pay. */
  value: number;
  /** XP given, with the clean bonus if it was earned. */
  xp: number;
  clean: boolean;
  /** The first of its species for this player. */
  isNew: boolean;
}

/** Where the player stands after a catch. */
export interface Standing {
  level: number;
  /** XP into this level, and what the level needs. */
  into: number;
  needed: number;
  /** How many species the player has caught at least once. */
  species: number;
}

/** From the server. */
export type ServerMessage =
  | { type: 'welcome'; rodId: string; standing: Standing }
  /** The cast cannot be fished: `reason` says why in words for the player. */
  | { type: 'refused'; reason: string }
  /** The cast is good. `habitat` is the id of the water the bobber is in. */
  | { type: 'fishing'; habitat: string }
  /** A twitch with no fish. */
  | { type: 'nibble' }
  /** A fish has taken the bait. The player must hook it before `missed` comes. */
  | { type: 'bite'; tell: Tell }
  | { type: 'missed' }
  /** The fight begins. `path` is the fish marker's first steps. */
  | { type: 'fight'; setup: ReelSetup; path: number[] }
  /** More of the fish marker's path, starting at step `from`. */
  | { type: 'path'; from: number; path: number[] }
  | { type: 'result'; outcome: 'landed'; fish: CaughtFish; standing: Standing }
  | { type: 'result'; outcome: 'escaped' }
  | { type: 'equipped'; rodId: string };
