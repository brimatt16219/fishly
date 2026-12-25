/**
 * Things that a coat puts on a fish, so that one knows it by its shape and not by its colours
 * alone (task 5.97). Each is drawn onto any fish by `apps/client/src/fish/wears.ts`, sized by the
 * fish that wears it. Colours are written as 0xRRGGBB and are the thing's own.
 */
export type WornThing =
  /** On its head. `lid` is a pot's, `cap` a toadstool's. */
  | {
      thing: 'hat';
      shape: 'crown' | 'straw' | 'lid' | 'cap' | 'moon';
      color: number;
      second: number;
      glows?: true;
    }
  /** Stands on its back, alight. `second` is the flame. */
  | { thing: 'candle'; color: number; second: number }
  /** Hangs before its nose from a bent rod. `second` is the light. */
  | { thing: 'lantern'; color: number; second: number }
  /** Wound round it so many times between two places, from 0 at the nose to 1 at the tail. */
  | {
      thing: 'wound';
      from: number;
      to: number;
      turns: number;
      /** How wide each turn is, as a share of the way from one to the next. */
      wide: number;
      color: number;
      second: number;
      /** How far the lower side of a turn lies behind the upper, as a share of the body. */
      slant?: number;
    }
  /** Round its neck, with an end that hangs. */
  | { thing: 'scarf'; color: number; second: number }
  /** A bow of ribbon on its back. */
  | { thing: 'bow'; at: number; color: number }
  /** The back of it is in a block, such as of ice. `second` is where the light falls. */
  | { thing: 'block'; from: number; color: number; second: number }
  /** Pulled over its tail end, in two colours by turns. */
  | { thing: 'sock'; from: number; color: number; second: number }
  /** In a bottle up to the gills, with the neck and the cork behind. */
  | { thing: 'bottle'; from: number; color: number; second: number; cork: number }
  /** They stand out along its back: long and sharp, or square as salt is. */
  | {
      thing: 'shards';
      shape: 'sharp' | 'cube';
      count: number;
      color: number;
      second: number;
      glows?: true;
    }
  /** Flowers along its back. `second` is their hearts. */
  | { thing: 'posy'; count: number; colors: readonly number[]; second: number; glows?: true }
  /** Leaves round its neck. */
  | { thing: 'garland'; colors: readonly number[] }
  /** A key in its back to wind it up by. */
  | { thing: 'key'; color: number }
  /** Hangs under its chin: a bell, a padlock, or a weight as of a scale. */
  | { thing: 'hung'; shape: 'bell' | 'lock' | 'weight'; color: number; second: number }
  /** Over its head, open. */
  | { thing: 'umbrella'; color: number; second: number }
  /** Under it, as if it had somewhere to walk to. */
  | { thing: 'stilts'; color: number; second: number }
  /** A small house on its back, with somebody at home. */
  | { thing: 'hut'; wall: number; roof: number; light: number }
  /** A row of pipes on its back, long to short. */
  | { thing: 'pipes'; color: number; second: number }
  /** A string behind its tail, with bows on it. */
  | { thing: 'streamer'; colors: readonly number[] }
  /** A twig grows out of its back, with one fruit. */
  | { thing: 'twig'; wood: number; leaf: number; fruit: number };

/** What a coat does to the shape of the fish itself. */
export interface WornShape {
  /** How many times as deep and as wide it is: pressed flat, or blown up. */
  deep?: number;
  wide?: number;
  /** It swims with its belly up. */
  upsideDown?: true;
}
