import type { Boss, RingBoss } from './bossTypes.ts';
import { CLAMORNE } from './clamorne.ts';
import { placeNamed } from './districts.ts';
import { ORROWEN } from './orrowen.ts';
import { SEA } from './sea.ts';
import { STILL_ON_LINE } from './stillOnLine.ts';
import { WEATHERBACK } from './weatherback.ts';

export type * from './bossTypes.ts';
export {
  BED_MARKS,
  BED_WAVES,
  ICE_MARKS,
  ICE_WAVES,
  LINE_ATTACKS,
  NAVE_MARKS,
  NAVE_WAVES,
  RING_MARKS,
  SEA_MARKS,
  SEA_WAVES,
  WAVES,
} from './bossTypes.ts';

/**
 * The great bosses, as every player may know them. How each fights is in the
 * secret half (`secret/bosses.ts`), and the rules in `packages/shared/src/boss`.
 * The design is in section 7 of the design bible and sections 5 and 6 of
 * `docs/research/mistmere-fen-plan.md`. Numbers are first-pass targets, tried
 * with stand-in players by `pnpm boss`.
 */

const fen = placeNamed(SEA, 'mistmere-fen') ?? { x: 0, z: 0 };

export const ITHMERE: RingBoss = {
  id: 'ithmere',
  ground: 'ring',
  name: 'Ithmere',
  title: 'Ithmere, the Three-Masked',
  area: 'mistmere-fen',
  book: {
    unmet: 'Something wears three faces under the pale ring. Every catch in the Fen stirs it.',
    met: [
      'It has worn the masks so long that the water forgot what is under them.',
      'Whoever saw its own face says the same: there is none. There is a night with a moon in it.',
    ],
  },
  news: {
    called: 'All six eyes are open. Ithmere is coming up in Mistmere Fen!',
    way: 'The mist lets every boat in. Follow the lamps, far out to the west.',
    sank: 'Ithmere has sunk back into the black water. It sleeps lightly now.',
    beaten: 'The last mask is broken. Ithmere has gone back to moonlight.',
  },
  coat: 'moonmasked',
  shard: { id: 'mask-shard', names: 'Mask Shards' },
  rod: { id: 'ithmere-rod', shards: 12 },
  phases: [
    {
      id: 'tide',
      name: 'The Tide Mask',
      says: 'The water turns. Keep the bar out of the whirlpools.',
    },
    {
      id: 'moon',
      name: 'The Moon Mask',
      says: 'The mirrors light up. Be gone before the light burns.',
    },
    {
      id: 'hollow',
      name: 'The Hollow Mask',
      says: 'The lamps go out. Something reaches from both ends.',
    },
    {
      id: 'bare',
      name: 'The Bare Face',
      says: 'No mask is left. It does all it ever did at once.',
    },
  ],
  arena: {
    x: fen.x - 24.04,
    z: fen.z - 24.04,
    inner: 9,
    outer: 15,
    y: 1.2,
    // From the ring to the gate, which stands 25 m out.
    way: { angle: Math.PI / 4, until: 24.4, width: 5 },
    wells: 12,
    lamps: 13,
    gate: 'fen-gate',
  },
  flames: 3,
  seconds: {
    called: 240,
    ready: 12,
    entrance: 8,
    stays: 540,
    alone: 45,
    down: 5,
    shatter: 6,
    end: 14,
  },
  marks: {
    circle: { size: 2, warning: 1.8 },
    lane: { size: 3, warning: 1.5 },
    lunge: { size: 5, warning: 2 },
    band: { size: 3, warning: 2 },
    grasp: { size: 2.2, warning: 4 },
    tail: { size: 5, warning: 3 },
  },
  line: {
    stepsPerSecond: 60,
    bar: {
      width: 0.3,
      perControl: 0.003,
      widest: 0.5,
      push: 3,
      drift: 3,
      topSpeed: 1.2,
      bounce: 0.25,
    },
    grip: { start: 0.6, fillSeconds: 7, drainSeconds: 4.5, graceSeconds: 1.2 },
    whirl: { least: 0.6, shrinkSeconds: 1.1, growSeconds: 1.6 },
    beam: { cost: 0.34 },
    hands: { heldSeconds: 0.5, restSeconds: 0.8 },
    recastSeconds: 2.5,
  },
  stir: { lost: 1 / 3, gifts: 1 / 3, giftRestSeconds: 24 * 60 },
  prizes: {
    won: { coins: 6_000, xp: 5_000, shards: 2, coated: 1 },
    lost: { coins: 900, xp: 900, shards: 0, coated: 0 },
    unhurt: 1,
    trophy: 'gold trophy',
  },
};

export { CLAMORNE, ORROWEN, STILL_ON_LINE, WEATHERBACK };
export const BOSSES: readonly Boss[] = [ITHMERE, ORROWEN, WEATHERBACK, CLAMORNE, STILL_ON_LINE];
