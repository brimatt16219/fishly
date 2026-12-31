import { BEAMS_CHAIN, CRYSTAL_BED, GARDEN_CHAIN } from './insides/gloweringChains.ts';
import type { CaveId } from './insides/gloweringDeep.ts';
import { inRoom } from './insides/index.ts';
import { LEVEL, onGlowering } from './places/glowering/at.ts';

/**
 * Glowering, the high cliffs with their luminescent caverns (task 5.143): what players do in them.
 * Chains of light that open doors, and a crystal of one's own that grows in the Unpicked Garden.
 * What of it page and room work out alike is in `packages/shared/src/glowering.ts`.
 */
interface Spot {
  x: number;
  z: number;
}

/** A crystal that shines for a while once it has been touched. */
export interface ChainStone extends Spot {
  /** Seconds that it shines. One of ice is out again soon, one of gold keeps. */
  holds: number;
  /** How it looks: its place among the colours of `glow-stone` in `tools/models/inside_glowering.py`. */
  form: number;
}

/**
 * Light goes from its source to every stone that shines within `jump` metres, and on from there. Once
 * it is that near the door, the door stands open. In what order they are touched does not matter.
 */
export interface LightChain {
  id: ChainId;
  room: CaveId;
  source: Spot;
  door: Spot;
  stones: readonly ChainStone[];
  jump: number;
  /** How near one stands to touch a stone. */
  reach: number;
  /** Seconds that the door stays open. */
  opens: number;
}
export const CHAIN_IDS = ['garden-slide', 'last-door'] as const;
export type ChainId = (typeof CHAIN_IDS)[number];

/** A colour that a crystal of one's own takes for a day. */
export interface CrystalColour {
  id: 'rose' | 'amber' | 'lime' | 'ice' | 'violet';
  name: string;
  /** What the grown piece is painted, by its place among the paints of the furniture. */
  paint: number;
}
export interface OwnCrystalRules {
  /** The bed in the Garden, where everybody sees their own. */
  bed: Spot & { reach: number };
  days: number;
  /** Hours by the room's clock that one of its days is long. */
  hours: number;
  colours: readonly CrystalColour[];
  /** What becomes of it: the piece for a crystal that was given so many different colours, or more. */
  becomes: readonly { colours: number; piece: string }[];
}

export interface GloweringRules {
  chains: readonly LightChain[];
  crystal: OwnCrystalRules;
  /** The hatch on the ledge, over the ladder of the Shallows. */
  hatch: Spot & { y: number };
}

const chainOf = (
  id: ChainId,
  room: CaveId,
  { source, door, stones }: typeof GARDEN_CHAIN,
): LightChain => ({
  id,
  room,
  source: inRoom(room, ...source),
  door: inRoom(room, ...door),
  stones: stones.map(([x, z, holds, form]) => ({ ...inRoom(room, x, z), holds, form })),
  jump: 14.5,
  reach: 2.1,
  opens: 90,
});

export const GLOWERING_RULES: GloweringRules = {
  hatch: { ...onGlowering(-30, 85.6), y: LEVEL.ledge },
  chains: [
    chainOf('garden-slide', 'glow-garden', GARDEN_CHAIN),
    chainOf('last-door', 'glow-beams', BEAMS_CHAIN),
  ],
  crystal: {
    bed: { ...inRoom('glow-garden', ...CRYSTAL_BED), reach: 4.2 },
    days: 5,
    hours: 24,
    colours: [
      { id: 'rose', name: 'Rose', paint: 6 },
      { id: 'amber', name: 'Amber', paint: 3 },
      { id: 'lime', name: 'Lime', paint: 2 },
      { id: 'ice', name: 'Ice', paint: 4 },
      { id: 'violet', name: 'Violet', paint: 5 },
    ],
    becomes: [
      { colours: 0, piece: 'own-crystal-spire' },
      { colours: 2, piece: 'own-crystal-twins' },
      { colours: 4, piece: 'own-crystal-bloom' },
    ],
  },
};
