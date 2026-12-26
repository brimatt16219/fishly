import shapes from './places/whistling-arches.json' with { type: 'json' };
import { WHISTLING_ARCHES } from './places/whistlingArches.ts';
import type { ArchesRules } from './types.ts';

const { x, z } = WHISTLING_ARCHES.sea;
const { row, piers, arches } = shapes;

/** The arch each weather plays: a breath sounds the small one, a breeze the middle one, a gale the great one. */
const [SMALL, MIDDLE, GREAT] = [0, 1, 2] as const;

/**
 * The Whistling Arches: which of them hums in which wind, and the course that
 * is sailed through them. Public: people say as much, and the page shows it.
 *
 * The course weaves through all three and back again. A run is set against the
 * times of the boat it is sailed in, and never against another boat, so the
 * dearest is no better placed than a bathtub. `fair` and `swift` come from a
 * hand that steers well (`pnpm arches`, with nearly half as long again, and a seventh, to spare).
 */
export const ARCHES: ArchesRules = {
  place: WHISTLING_ARCHES.sea.id,
  keeper: 'bryony',
  arches: arches.map(({ clear }, i) => ({
    name: ['small arch', 'middle arch', 'great arch'][i] ?? '',
    left: x + (piers[i]?.right ?? 0),
    right: x + (piers[i + 1]?.left ?? 0),
    z: z + row,
    clear,
  })),
  hums: {
    clear: { day: MIDDLE, night: SMALL },
    rain: { day: MIDDLE, night: MIDDLE },
    fog: { day: SMALL, night: SMALL },
    wind: { day: GREAT, night: GREAT },
    storm: { day: GREAT, night: GREAT },
    rainbow: { day: MIDDLE, night: MIDDLE },
    eclipse: { day: SMALL, night: SMALL },
    stars: { day: SMALL, night: SMALL },
    aurora: { day: GREAT, night: GREAT },
  },
  humming: 'humming-water',
  under: 5.5,
  wait: 0.8,
  // North under the small one, south under the middle one, north under the great one, and back.
  course: [
    { arch: SMALL, way: -1 },
    { arch: MIDDLE, way: 1 },
    { arch: GREAT, way: -1 },
    { arch: GREAT, way: 1 },
    { arch: MIDDLE, way: -1 },
    { arch: SMALL, way: 1 },
  ],
  most: 180,
  times: {
    rowboat: { fair: 37, swift: 29.5 },
    'sailing-skiff': { fair: 32.5, swift: 25.5 },
    'fishing-boat': { fair: 34, swift: 27 },
    'outrigger-canoe': { fair: 25, swift: 20 },
    catamaran: { fair: 31.5, swift: 25 },
    'racing-cutter': { fair: 33, swift: 26 },
    ketch: { fair: 40, swift: 32 },
    'paddle-steamer': { fair: 47.5, swift: 37.5 },
    'old-galleon': { fair: 62, swift: 49 },
    'barrel-raft': { fair: 41, swift: 32.5 },
    'bench-raft': { fair: 47, swift: 37.5 },
    bathtub: { fair: 33, swift: 26.5 },
    'paper-ship': { fair: 31, swift: 24.5 },
    'melon-slice': { fair: 27, swift: 21.5 },
    'sailing-teapot': { fair: 36, swift: 28.5 },
    'four-poster': { fair: 32, swift: 25.5 },
    'grand-piano': { fair: 32, swift: 25.5 },
    'swan-pedalo': { fair: 28.5, swift: 22.5 },
    'rubber-duck': { fair: 29.5, swift: 23.5 },
    'narrow-boat': { fair: 41.5, swift: 33 },
    'garden-shed': { fair: 37, swift: 29.5 },
    'dragon-prow': { fair: 53, swift: 42 },
    carousel: { fair: 35.5, swift: 28.5 },
    'old-boot': { fair: 30.5, swift: 24.5 },
    scallop: { fair: 28, swift: 22.5 },
    'lily-pad': { fair: 33, swift: 26 },
    'fire-basket': { fair: 35, swift: 28 },
    'ice-floe': { fair: 37.5, swift: 29.5 },
    'blown-umbrella': { fair: 28.5, swift: 22.5 },
    'pipe-organ': { fair: 44, swift: 35 },
    'night-barge': { fair: 57, swift: 45 },
    'rib-boat': { fair: 40.5, swift: 32.5 },
    'lost-cloud': { fair: 28, swift: 22 },
    'big-mouth': { fair: 32, swift: 25.5 },
    'sea-chest': { fair: 30.5, swift: 24.5 },
    'little-niece': { fair: 28, swift: 22 },
    'layer-cake': { fair: 34.5, swift: 27.5 },
    'bailers-tub': { fair: 33.5, swift: 26.5 },
    'searchers-cutter': { fair: 34.5, swift: 27.5 },
    'overdue-ship': { fair: 41.5, swift: 33 },
  },
};
