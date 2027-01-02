import type { MomentLook } from '@fishly/content';
import type { Paint } from '../../models/palette';

/*
 * What the moments of the older rods look like round the bobber (task 5.145), as a list: which
 * models come, and how they move. `MomentShow.look` plays it. A new one is a row here, a model
 * `moment-...` in `tools/models/old_moments.py` and two sounds in `audio/lookSounds.ts`.
 */

/**
 * - `rises`: out of the water, and goes under again. `drops`: out of the air.
 * - `hangs`: over the bobber, and bobs a little. `leans`: the same, and tips over as it goes on.
 * - `swings`: the same, to and fro like a bell.
 * - `closes`: from `far` metres to the side in to `x`. `crosses`: from one side to the other.
 * - `round`: circles the bobber. `flees`: from there out and away.
 * - `lies`: flat on the water, and grows. `strikes`: whole at once, and thins out.
 * - `shrinks`: lies round the bobber, and draws in from `far` times its size.
 */
export type Motion =
  | 'rises'
  | 'drops'
  | 'hangs'
  | 'leans'
  | 'swings'
  | 'closes'
  | 'crosses'
  | 'round'
  | 'flees'
  | 'lies'
  | 'strikes'
  | 'shrinks';

export interface Piece {
  model: string;
  version?: number;
  moves: Motion;
  /** Seconds that it is there, and that it takes to come. */
  lasts: number;
  comes?: number;
  /** Metres from the bobber: to the right on the screen, towards the player, and up. */
  x?: number;
  z?: number;
  over?: number;
  size?: number;
  far?: number;
  /** It stands turned to its other side. */
  flip?: true;
  /** Where on the round it begins, 0 to 1. */
  turn?: number;
}

export interface Beat {
  pieces?: readonly Piece[];
  /** What is there stays, and is not replaced. */
  adds?: true;
  /** Of its two sounds the second: it does what it does. */
  isDone?: true;
  /** Which note it is, for what climbs. */
  note?: number;
  spray?: number;
  splash?: number;
  flash?: number;
  smoke?: number;
  shake?: 1 | 2;
}

export interface Scene {
  ramp: readonly Paint[];
  /** What is shown at each `n` of its events (`fishing/momentEvents.ts`). */
  beat: (n: number) => Beat;
}

const pair = (piece: Piece): Piece[] => [
  piece,
  { ...piece, x: -(piece.x ?? 0), ...(piece.far && { far: -piece.far }), flip: true },
];
/** So many on a ring, `radius` wide. */
const spot = (i: number, of: number, radius: number): { x: number; z: number } => {
  const angle = ((i + 0.5) / of) * Math.PI * 2;
  return { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius };
};

const CORALS = 6;
const PANES = 8;
/** The last stair that is climbed: over the fifth the fish is landed. */
const STAIRS = 4;

export const SCENES: Readonly<Record<MomentLook, Scene>> = {
  blocks: {
    ramp: ['sparkWhite', 'ivoryLight', 'ivory', 'iron'],
    beat: (n) =>
      n === 0
        ? {
            pieces: pair({
              model: 'moment-pier',
              moves: 'closes',
              lasts: 5,
              comes: 2,
              x: 1.3,
              far: 2.7,
            }),
            splash: 8,
          }
        : {
            pieces: pair({
              model: 'moment-pier',
              moves: 'closes',
              lasts: 2.6,
              comes: 0.3,
              x: 0.75,
              far: 1.3,
            }),
            isDone: true,
            spray: 20,
            splash: 18,
            smoke: 5,
            shake: 1,
          },
  },
  stairway: {
    ramp: ['sparkWhite', 'sunGold', 'ivoryWarm'],
    beat: (n) => ({
      pieces: [
        {
          model: 'moment-stair',
          version: n >= STAIRS ? 1 : 0,
          moves: 'rises',
          lasts: 9,
          comes: 0.35,
          // They wind up round the bobber, each higher than the last.
          ...spot(n + 1, 7, 1.05),
          over: (n - 1) * 0.36,
        },
      ],
      adds: true,
      note: n,
      isDone: n >= STAIRS || undefined,
      spray: n >= STAIRS ? 22 : 7,
      flash: n >= STAIRS ? 12 : 4,
      splash: 5,
    }),
  },
  wish: {
    ramp: ['sparkWhite', 'sunGold', 'blossom'],
    beat: (n) =>
      n === 0
        ? {
            pieces: [{ model: 'moment-ribbon', moves: 'crosses', lasts: 1.9, over: 1.1, far: 2.8 }],
          }
        : {
            pieces: [
              {
                model: 'moment-ribbon',
                version: n === 1 ? 1 : 0,
                moves: 'hangs',
                lasts: 1.1,
                over: 1.1,
                size: 1.2,
                comes: 0.15,
              },
            ],
            isDone: true,
            note: n,
            spray: 20,
            flash: 12,
          },
  },
  spate: {
    ramp: ['sparkWhite', 'sparkAqua', 'stormShallow'],
    beat: (n) =>
      n === 0
        ? {
            pieces: [{ model: 'moment-spate', moves: 'rises', lasts: 3.3, comes: 0.3, z: -0.95 }],
            spray: 24,
            splash: 26,
            flash: 8,
          }
        : { adds: true, isDone: true, spray: 16, splash: 14, flash: 10 },
  },
  ladle: {
    ramp: ['sparkWhite', 'sunGold', 'emberMid', 'emberPetal'],
    beat: (n) =>
      n === 0
        ? {
            pieces: [
              { model: 'moment-ladle', moves: 'hangs', lasts: 4, comes: 0.5, over: 1.7, x: 0.35 },
            ],
            flash: 5,
          }
        : {
            pieces: [
              {
                model: 'moment-ladle',
                version: 1,
                moves: 'leans',
                lasts: 1.2,
                comes: 0.25,
                over: 1.7,
                x: 0.35,
              },
            ],
            isDone: true,
            spray: 24,
            splash: 12,
            smoke: 6,
            flash: 10,
          },
  },
  coral: {
    ramp: ['sparkWhite', 'coralYellow', 'coralPink', 'coralMagenta'],
    beat: (n) =>
      n < CORALS
        ? {
            pieces: [
              {
                model: 'moment-coral',
                version: n % 3,
                moves: 'rises',
                lasts: 9,
                comes: 0.5,
                ...spot(n, CORALS, 1),
              },
            ],
            adds: true,
            note: n,
            spray: 5,
            splash: 4,
          }
        : {
            pieces: Array.from({ length: CORALS }, (_, i) => ({
              model: 'moment-coral',
              version: 3 + (i % 3),
              moves: 'rises' as const,
              lasts: 1.8,
              comes: 0.12,
              ...spot(i, CORALS, 1),
            })),
            isDone: true,
            spray: 34,
            splash: 16,
            flash: 16,
          },
  },
  bogwater: {
    ramp: ['riverTeaLight', 'riverTea', 'riverTeaDeep', 'iron'],
    beat: (n) => ({
      pieces: [
        {
          model: 'moment-stain',
          moves: 'lies',
          lasts: 7,
          comes: 0.6,
          size: 0.4 + n * 0.2,
          far: 0.3 + n * 0.16,
        },
      ],
      note: n,
      isDone: n >= 4 || undefined,
      spray: 4 + n * 3,
      splash: 4,
      flash: n >= 4 ? 8 : 3,
    }),
  },
  strays: {
    ramp: ['sparkWhite', 'wisp', 'reedGlow', 'steamGreen'],
    beat: (n) =>
      n > 0
        ? {
            pieces: Array.from({ length: Math.min(n, 6) }, (_, i) => ({
              model: 'moment-stray',
              moves: 'round' as const,
              lasts: 90,
              comes: 0.5,
              far: 1,
              over: 0.55 + (i % 3) * 0.22,
              turn: i / Math.min(n, 6),
            })),
            note: n,
            flash: 4,
            spray: 5,
          }
        : {
            pieces: Array.from({ length: 4 }, (_, i) => ({
              model: 'moment-stray',
              moves: 'flees' as const,
              lasts: 0.9,
              far: 1,
              over: 0.7,
              turn: i / 4,
            })),
            isDone: true,
            spray: 8,
          },
  },
  ferry: {
    ramp: ['sparkWhite', 'sparkAqua', 'woodPale'],
    beat: () => ({
      pieces: [
        { model: 'moment-pole', moves: 'drops', lasts: 0.9, comes: 0.16, x: -0.8, far: 1.3 },
      ],
      isDone: true,
      spray: 10,
      splash: 14,
    }),
  },
  pins: {
    ramp: ['sparkWhite', 'ivoryLight', 'sunGold'],
    beat: () => ({
      pieces: [{ model: 'moment-pin', moves: 'drops', lasts: 0.8, comes: 0.1, x: 0.3, far: 1.6 }],
      isDone: true,
      spray: 9,
      splash: 7,
      flash: 4,
    }),
  },
  lamplight: {
    ramp: ['sparkWhite', 'lantern', 'windowLit'],
    beat: () => ({
      pieces: [
        { model: 'moment-tenth', moves: 'hangs', lasts: 90, comes: 0.6, over: 1.5 },
        { model: 'moment-glow', moves: 'lies', lasts: 90, comes: 0.8 },
      ],
      isDone: true,
      spray: 14,
      flash: 12,
    }),
  },
  faces: {
    ramp: ['sparkWhite', 'sunGold', 'paneAmber'],
    // As the golden one has paid, the calm one takes its turn again.
    beat: (n) => ({
      pieces: [
        {
          model: 'moment-mask',
          version: n % 3,
          moves: 'hangs',
          lasts: 4,
          comes: 0.25,
          over: 1.5,
        },
      ],
      note: n,
      flash: 3,
      ...(n === 3 && { isDone: true as const, spray: 24, flash: 14, splash: 8 }),
    }),
  },
  trail: {
    ramp: ['sparkWhite', 'sunGold', 'emberMid', 'emberPetal'],
    beat: () => ({
      pieces: Array.from({ length: 4 }, (_, i) => ({
        model: 'moment-flame',
        version: i % 2,
        moves: 'rises' as const,
        lasts: 0.8 + i * 0.14,
        comes: 0.1,
        x: -0.5 - i * 0.42,
        z: 0.1 - i * 0.12,
        size: 1.1 - i * 0.16,
      })),
      isDone: true,
      spray: 12,
      smoke: 2,
      flash: 5,
    }),
  },
  rake: {
    ramp: ['sparkWhite', 'moonWhite', 'moonlight', 'sparkAqua'],
    beat: (n) =>
      n === 0
        ? { pieces: [{ model: 'moment-moonlit', moves: 'lies', lasts: 4, comes: 0.8, z: -0.3 }] }
        : {
            pieces: [
              {
                model: 'moment-moonlit',
                version: 1,
                moves: 'rises',
                lasts: 1.5,
                comes: 0.35,
                over: 1.1,
                z: -0.2,
              },
              {
                model: 'moment-rake',
                moves: 'rises',
                lasts: 1.5,
                comes: 0.25,
                over: 0.15,
                z: 0.25,
              },
            ],
            isDone: true,
            spray: 24,
            splash: 18,
            flash: 14,
          },
  },
  cradle: {
    ramp: ['sparkWhite', 'moonWhite', 'blossomLight'],
    beat: (n) => ({
      pieces: [
        {
          model: 'moment-cradle',
          version: n,
          moves: 'swings',
          lasts: n === 0 ? 4 : 1.9,
          comes: 0.5,
          over: 0.25,
        },
      ],
      ...(n > 0 && { isDone: true as const, spray: 14, flash: 8 }),
    }),
  },
  whiteheat: {
    ramp: ['sparkWhite', 'emberWhite', 'sunGold', 'emberMid'],
    beat: (n) =>
      n === 0
        ? {
            pieces: [{ model: 'moment-ingot', moves: 'hangs', lasts: 4, comes: 0.6, over: 1.5 }],
            flash: 6,
          }
        : {
            pieces: [
              {
                model: 'moment-ingot',
                version: 1,
                moves: 'drops',
                lasts: 1.3,
                comes: 0.14,
                far: 1.5,
              },
            ],
            isDone: true,
            spray: 26,
            splash: 24,
            smoke: 12,
            flash: 14,
            shake: 1,
          },
  },
  hush: {
    ramp: ['sparkWhite', 'spiritPale', 'moonlight', 'iron'],
    beat: (n) => ({
      pieces: [
        {
          model: 'moment-antlers',
          version: n,
          moves: 'rises',
          lasts: n === 0 ? 4 : 2,
          comes: n === 0 ? 1.1 : 0.2,
          z: -1.25,
          ...(n === 0 && { over: -0.5 }),
        },
      ],
      ...(n > 0 && { isDone: true as const, spray: 10, flash: 12 }),
    }),
  },
  icing: {
    ramp: ['sparkWhite', 'sparkAqua', 'iceBlue'],
    beat: (n) =>
      n === 0
        ? {
            pieces: pair({
              model: 'moment-frost',
              moves: 'closes',
              lasts: 5,
              comes: 1.4,
              x: 1.05,
              far: 2.3,
            }),
            spray: 8,
          }
        : {
            pieces: [
              { model: 'moment-frost', version: 1, moves: 'rises', lasts: 2.2, comes: 0.18 },
            ],
            isDone: true,
            spray: 28,
            splash: 10,
            flash: 14,
            shake: 1,
          },
  },
  weather: {
    ramp: ['sparkWhite', 'moonlight', 'stormSlateLight', 'stormSlate'],
    beat: (n) => ({
      pieces: [
        { model: 'moment-back', moves: 'rises', lasts: 5, comes: n === 0 ? 1.1 : 0.05, z: -1.5 },
        {
          model: 'moment-tempest',
          moves: 'hangs',
          lasts: 5,
          comes: n === 0 ? 0.7 : 0.05,
          over: 3.3,
          size: 0.6 + n * 0.15,
        },
        ...(n >= 3 ? [{ model: 'moment-fork', moves: 'strikes' as const, lasts: 0.45 }] : []),
      ],
      note: n,
      isDone: n > 0 || undefined,
      spray: n * 8,
      splash: n * 7,
      flash: 4 + n * 3,
      ...(n >= 3 && { shake: 1 as const }),
    }),
  },
  crown: {
    ramp: ['sparkWhite', 'crownGoldLight', 'snowViolet', 'nightViolet'],
    beat: (n) =>
      n === 0
        ? {
            pieces: [{ model: 'moment-circlet', moves: 'shrinks', lasts: 4, comes: 1.3, far: 1.9 }],
            spray: 6,
          }
        : {
            pieces: [
              {
                model: 'moment-circlet',
                version: 1,
                moves: 'shrinks',
                lasts: 1.1,
                comes: 0.18,
                far: 1.3,
                size: 0.8,
              },
              { model: 'moment-fork', moves: 'strikes', lasts: 0.45 },
            ],
            isDone: true,
            spray: 28,
            splash: 22,
            flash: 16,
            shake: 1,
          },
  },
  bell: {
    ramp: ['sparkWhite', 'bellGold', 'bellBronze', 'iron'],
    beat: (n) => ({
      pieces: [
        {
          model: 'moment-toll',
          moves: 'swings',
          lasts: n === 0 ? 4 : 2,
          comes: n === 0 ? 0.7 : 0.05,
          over: 2.1,
        },
        ...(n > 0
          ? [
              {
                model: 'moment-peal',
                moves: 'lies' as const,
                lasts: 0.8,
                comes: 0.7,
                size: n === 1 ? 1 : 1.5,
              },
            ]
          : []),
      ],
      ...(n > 0 && {
        isDone: true as const,
        note: n === 1 ? 0 : 1,
        spray: 16,
        splash: 12,
        flash: 10,
        shake: 1 as const,
      }),
    }),
  },
  panes: {
    ramp: ['sparkWhite', 'paneRose', 'paneAmber', 'paneBlue'],
    beat: (n) =>
      n < PANES
        ? {
            pieces: [
              {
                model: 'moment-pane',
                version: n - 1,
                moves: 'hangs',
                lasts: 8,
                comes: 0.25,
                over: 1.75,
                z: -0.6,
              },
            ],
            adds: true,
            note: n,
            spray: 3,
            flash: 3,
          }
        : {
            pieces: [
              {
                model: 'moment-rose',
                moves: 'hangs',
                lasts: 2.2,
                comes: 0.12,
                over: 1.75,
                z: -0.6,
                size: 1.15,
              },
            ],
            isDone: true,
            spray: 34,
            splash: 12,
            flash: 18,
          },
  },
  deep: {
    ramp: ['sparkWhite', 'paneBlue', 'inkIndigo', 'iron'],
    beat: (n) => {
      if (n === 2) return { spray: 6 };
      return n === 0
        ? { pieces: [{ model: 'moment-deep', moves: 'lies', lasts: 5, comes: 1.4, far: 0.3 }] }
        : {
            pieces: [
              { model: 'moment-deep', moves: 'lies', lasts: 2.2, comes: 0.3, size: 1.25, far: 1 },
              { model: 'moment-haul', moves: 'rises', lasts: 2, comes: 0.3, z: -0.9 },
            ],
            isDone: true,
            spray: 24,
            splash: 30,
            flash: 8,
            shake: 2,
          };
    },
  },
  sleepers: {
    ramp: ['sparkWhite', 'lantern', 'snowLilac', 'nightViolet'],
    beat: (n) => ({
      pieces: [
        {
          model: 'moment-night',
          moves: 'lies',
          lasts: 7,
          comes: 0.6,
          size: 0.55 + n * 0.16,
          far: 0.8,
        },
        { model: 'moment-tenth', version: 1, moves: 'hangs', lasts: 7, comes: 0.3, over: 1.4 },
        ...Array.from({ length: n }, (_, i) => ({
          model: 'moment-sleeper',
          version: i % 2,
          moves: 'round' as const,
          lasts: 7,
          comes: 0.7,
          far: 1.35,
          over: 0.2,
          turn: i / 3,
        })),
      ],
      note: n,
      isDone: n >= 3 || undefined,
      spray: n >= 3 ? 24 : 6,
      flash: n >= 3 ? 14 : 4,
      splash: n >= 3 ? 14 : 4,
    }),
  },
};
