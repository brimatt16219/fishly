import { placeNamed, SEA } from '@fishly/content';
import type { PlaceLook } from '../fen/look';
import { HOURS_PER_DAY, type Rgb, wrapHour } from '../sky/dayCycle';
import type { PlaceWater } from '../water/Water';

/**
 * The light and the water of small places that have their own. A new one is a
 * line in `LOOKS`: a look for the day, the two halves of the twilight and the
 * night, and how far out it is felt. It is only a look; the clock is the same
 * as everywhere.
 */
const hex = (value: number): Rgb => [
  ((value >> 16) & 255) / 255,
  ((value >> 8) & 255) / 255,
  (value & 255) / 255,
];

interface SmallLook {
  day: PlaceLook;
  dusk: PlaceLook;
  night: PlaceLook;
  water: PlaceWater;
  /** The colour that its lamps throw on the ground, if it is not a lantern's own amber. */
  lamps?: number;
  /** How wide and bright its lamps' pools are, as a share of a lantern's: 1 unless it says. */
  pool?: number;
  /** Metres from its middle at which a boat first sees some of it, and from which it is whole. */
  from: number;
  whole: number;
}

/** Seven Alone: a noon in pale gold that goes on too long, on water as clear as a glass. */
const SEVEN_DAY: PlaceLook = {
  light: 1.06,
  ambient: 1.04,
  saturation: 1.08,
  tint: [1.03, 1.01, 0.96],
  sun: hex(0xffe9b8),
  sunShare: 0.55,
  sky: hex(0xc8ece4),
  skyShare: 0.35,
  shafts: 0.6,
  mist: 0,
  mistTop: 1,
  mistColor: hex(0xf4e6c8),
  glow: hex(0xc4f0e4),
  glowShare: 0.35,
  lanterns: 0,
  houses: 0,
  bell: 0,
};
const SEVEN_DUSK: PlaceLook = {
  ...SEVEN_DAY,
  light: 0.98,
  ambient: 1.08,
  tint: [1.04, 0.98, 1],
  sun: hex(0xffb487),
  sunShare: 0.5,
  sky: hex(0xb890c0),
  skyShare: 0.45,
  mistColor: hex(0xf0b8a0),
  glow: hex(0xf2a890),
  glowShare: 0.45,
  lanterns: 1,
};
const SEVEN_NIGHT: PlaceLook = {
  ...SEVEN_DAY,
  light: 0.94,
  ambient: 1.12,
  tint: [0.98, 1, 1.05],
  sun: hex(0xb0c8f0),
  sunShare: 0.5,
  sky: hex(0x3a4a8a),
  skyShare: 0.5,
  glow: hex(0x36508a),
  glowShare: 0.5,
  lanterns: 1,
};

/**
 * Owlight: a quarter past sunset at every hour. The sun has sat down in a tree, so its gold comes
 * low between the trunks, and whatever it misses is the blue-green of the air just before dark.
 */
const OWL_DAY: PlaceLook = {
  light: 0.8,
  ambient: 1,
  saturation: 1.14,
  tint: [1.02, 1, 1.02],
  sun: hex(0xffb868),
  sunShare: 0.7,
  sky: hex(0x4f8a9c),
  skyShare: 0.6,
  shafts: 1,
  mist: 0.12,
  mistTop: 1.4,
  mistColor: hex(0xc89a8c),
  glow: hex(0x5a8c98),
  glowShare: 0.6,
  lanterns: 1,
  houses: 1,
  bell: 0,
};
const OWL_DUSK: PlaceLook = {
  ...OWL_DAY,
  light: 0.92,
  ambient: 1.16,
  sun: hex(0xff9c6c),
  sky: hex(0x5a6ca8),
  mistColor: hex(0xb880a0),
  glow: hex(0x5c6ca4),
};
/** At night the gold is only a memory of it, but the lamps, the caps and the great tree are at their best. */
const OWL_NIGHT: PlaceLook = {
  ...OWL_DAY,
  light: 1.08,
  ambient: 1.38,
  tint: [1, 1, 1.05],
  sun: hex(0xb8b4f0),
  sunShare: 0.5,
  sky: hex(0x2f5a8c),
  skyShare: 0.55,
  shafts: 0.5,
  mistColor: hex(0x4a6a9c),
  glow: hex(0x2c5484),
};

/** Hush: all white, with the colour gone out of the sea round it as the sound has. */
const HUSH_DAY: PlaceLook = {
  ...SEVEN_DAY,
  light: 1.02,
  ambient: 1.14,
  saturation: 0.62,
  tint: [0.98, 1, 1.05],
  sun: hex(0xf0f4ff),
  sky: hex(0xd4dce8),
  shafts: 0,
  mist: 0.12,
  mistTop: 0.8,
  mistColor: hex(0xe8eef6),
  glow: hex(0xdce6f0),
  glowShare: 0.6,
};
const HUSH_DUSK: PlaceLook = { ...HUSH_DAY, light: 0.92, sky: hex(0xa8acc8), lanterns: 1 };
const HUSH_NIGHT: PlaceLook = {
  ...HUSH_DAY,
  light: 0.9,
  sun: hex(0xc4d0ec),
  sky: hex(0x4c5878),
  mistColor: hex(0x8a98b8),
  glow: hex(0x5a688c),
  lanterns: 1,
};

/** The Moon Basin: violet by day, and by night as clear as the moon that is down in it. */
const MOON_DAY: PlaceLook = {
  ...SEVEN_DAY,
  light: 0.96,
  tint: [0.99, 0.98, 1.05],
  sun: hex(0xe8dcff),
  sky: hex(0xa8a4d8),
  mistColor: hex(0xc4c0e8),
  glow: hex(0x9aa0e0),
};
const MOON_DUSK: PlaceLook = { ...MOON_DAY, light: 0.92, sky: hex(0x7c68b0), lanterns: 1 };
const MOON_NIGHT: PlaceLook = {
  ...SEVEN_NIGHT,
  light: 1,
  ambient: 1.16,
  sun: hex(0xd4e4ff),
  sky: hex(0x2c3478),
  glow: hex(0x4858b0),
  shafts: 0.4,
};

/** The Toll Rock: a grey day under a rock's brow, and embers at night. */
const TOLL_DAY: PlaceLook = {
  ...SEVEN_DAY,
  light: 0.94,
  saturation: 0.96,
  tint: [0.99, 1, 1],
  sun: hex(0xf0e4cc),
  sky: hex(0x9cb0b4),
  shafts: 0,
  glow: hex(0x7ca0a8),
};
const TOLL_DUSK: PlaceLook = { ...SEVEN_DUSK, light: 0.94, sky: hex(0x8a7c94) };
const TOLL_NIGHT: PlaceLook = { ...SEVEN_NIGHT, sky: hex(0x2c3a50), glow: hex(0x38505c) };

/** Nodaway: a dream. Rose and lilac light with mint in its shadows by day, and a night that is bright with stars. */
const NODA_DAY: PlaceLook = {
  light: 0.9,
  ambient: 1,
  saturation: 1.12,
  tint: [0.99, 0.95, 1.05],
  sun: hex(0xffdce4),
  sunShare: 0.5,
  sky: hex(0xa48ce8),
  skyShare: 0.55,
  shafts: 0.7,
  mist: 0.14,
  mistTop: 1.5,
  mistColor: hex(0xf0dcf4),
  glow: hex(0xf0c0e8),
  glowShare: 0.45,
  lanterns: 0.4,
  houses: 0.5,
  bell: 0,
};
const NODA_DUSK: PlaceLook = {
  ...NODA_DAY,
  light: 0.96,
  tint: [1.05, 0.95, 1.06],
  sun: hex(0xffb4a8),
  sky: hex(0x9c7cd0),
  mistColor: hex(0xe8a8c8),
  glow: hex(0xff9cc0),
  lanterns: 1,
  houses: 1,
};
const NODA_NIGHT: PlaceLook = {
  ...NODA_DAY,
  light: 0.96,
  ambient: 1.24,
  saturation: 1.12,
  tint: [0.98, 0.96, 1.12],
  sun: hex(0xc4c0ff),
  sky: hex(0x4c48a8),
  mist: 0.2,
  mistColor: hex(0x7c6cc0),
  glow: hex(0x7868d0),
  glowShare: 0.5,
  lanterns: 1,
  houses: 1,
};

/** Simmerdown: an afternoon late in the year, seen through steam, and lamps that are lit too early. */
const SIMMER_DAY: PlaceLook = {
  ...SEVEN_DAY,
  light: 0.98,
  ambient: 1.06,
  saturation: 1.02,
  tint: [1.05, 1, 0.94],
  sun: hex(0xffdca8),
  sunShare: 0.55,
  sky: hex(0xd8d4c4),
  skyShare: 0.45,
  shafts: 0.7,
  mist: 0.3,
  mistTop: 2,
  mistColor: hex(0xf2e6d8),
  glow: hex(0xe8c8a4),
  glowShare: 0.3,
  lanterns: 0.3,
  houses: 0.3,
};
const SIMMER_DUSK: PlaceLook = {
  ...SIMMER_DAY,
  light: 0.92,
  tint: [1.08, 0.97, 0.9],
  sun: hex(0xff9c60),
  sky: hex(0xb8807c),
  mist: 0.38,
  mistColor: hex(0xe0b09c),
  glow: hex(0xf09868),
  glowShare: 0.45,
  lanterns: 1,
  houses: 1,
};
const SIMMER_NIGHT: PlaceLook = {
  ...SIMMER_DAY,
  light: 0.9,
  ambient: 1.06,
  tint: [1.04, 0.98, 0.98],
  sun: hex(0xb4b8e0),
  sky: hex(0x3e3c60),
  skyShare: 0.45,
  mist: 0.36,
  mistColor: hex(0x7c6c80),
  glow: hex(0x6a4c50),
  glowShare: 0.4,
  lanterns: 1,
  houses: 1,
};

/** Hollowkeel: a day that never quite came up, in grey-green mist, and green lanterns by night. */
const KEEL_DAY: PlaceLook = {
  light: 0.86,
  ambient: 1.08,
  saturation: 0.78,
  tint: [0.93, 1.02, 0.96],
  sun: hex(0xe4ecd8),
  sunShare: 0.6,
  sky: hex(0x9cb4ac),
  skyShare: 0.6,
  shafts: 0.35,
  mist: 0.55,
  mistTop: 2.4,
  mistColor: hex(0xb4c8bc),
  glow: hex(0x86f2b4),
  glowShare: 0.3,
  lanterns: 0.35,
  houses: 0.2,
  bell: 0,
};
const KEEL_DUSK: PlaceLook = {
  ...KEEL_DAY,
  light: 0.8,
  tint: [0.96, 1, 0.95],
  sun: hex(0xd8b488),
  sky: hex(0x7c948c),
  mist: 0.7,
  mistColor: hex(0x98b0a4),
  lanterns: 0.8,
  houses: 0.8,
};
const KEEL_NIGHT: PlaceLook = {
  ...KEEL_DAY,
  light: 0.84,
  ambient: 1.02,
  saturation: 0.86,
  tint: [0.88, 1.05, 0.98],
  sun: hex(0xa8dcc8),
  sky: hex(0x3c5c58),
  skyShare: 0.5,
  mist: 0.75,
  mistColor: hex(0x5c8478),
  glowShare: 0.6,
  lanterns: 1,
  houses: 1,
};

/** Rosewater: warm plaster in the sun and clear green canals. At night every window is lit, and lit again in the water. */
const ROSE_DAY: PlaceLook = {
  light: 1.04,
  ambient: 1.04,
  saturation: 1.08,
  tint: [1.03, 1, 0.97],
  sun: hex(0xffe8c0),
  sunShare: 0.5,
  sky: hex(0xbce4e8),
  skyShare: 0.35,
  shafts: 0.4,
  mist: 0,
  mistTop: 1,
  mistColor: hex(0xf2e2d0),
  glow: hex(0xbcecdc),
  glowShare: 0.35,
  lanterns: 0,
  houses: 0,
  bell: 0,
};
const ROSE_DUSK: PlaceLook = {
  ...ROSE_DAY,
  light: 0.98,
  ambient: 1.08,
  tint: [1.05, 0.96, 0.99],
  sun: hex(0xffa878),
  sky: hex(0xb888b8),
  skyShare: 0.45,
  mistColor: hex(0xf0b0a0),
  glow: hex(0xf4a890),
  glowShare: 0.45,
  lanterns: 1,
  houses: 1,
};
const ROSE_NIGHT: PlaceLook = {
  ...ROSE_DAY,
  light: 0.92,
  ambient: 1.14,
  tint: [1, 0.98, 1.05],
  sun: hex(0xb8c4f0),
  sky: hex(0x38489a),
  skyShare: 0.5,
  glow: hex(0x4058a0),
  glowShare: 0.5,
  lanterns: 1,
  houses: 1,
};

/** Burnishaw: a clear and golden afternoon on brick, brass and white steam, a copper dusk, and a night of a thousand small lamps. */
const BURN_DAY: PlaceLook = {
  light: 1.05,
  ambient: 1.03,
  saturation: 1.06,
  tint: [1.05, 1, 0.94],
  sun: hex(0xffdc9c),
  sunShare: 0.6,
  sky: hex(0xc4dcdc),
  skyShare: 0.35,
  shafts: 0.6,
  mist: 0,
  mistTop: 1,
  mistColor: hex(0xf8e8cc),
  glow: hex(0xf4d8a0),
  glowShare: 0.35,
  lanterns: 0,
  houses: 0,
  bell: 0,
};
const BURN_DUSK: PlaceLook = {
  ...BURN_DAY,
  light: 0.98,
  ambient: 1.06,
  tint: [1.08, 0.97, 0.94],
  sun: hex(0xff9c58),
  sky: hex(0xc08c94),
  skyShare: 0.45,
  mistColor: hex(0xf4b088),
  glow: hex(0xf4a468),
  glowShare: 0.45,
  lanterns: 1,
  houses: 1,
};
const BURN_NIGHT: PlaceLook = {
  ...BURN_DAY,
  light: 0.92,
  ambient: 1.14,
  saturation: 1.02,
  tint: [1.05, 0.98, 0.98],
  sun: hex(0xc4c0e0),
  sky: hex(0x40487c),
  skyShare: 0.5,
  glow: hex(0x8c5c5c),
  glowShare: 0.5,
  lanterns: 1,
  houses: 1,
};

/** Highlorn: thin clear light on snow by day, a cold violet hour, and a night as blue as deep ice, with mist on the sea below. */
const LORN_DAY: PlaceLook = {
  light: 1,
  ambient: 1.02,
  saturation: 0.9,
  tint: [0.97, 0.99, 1.05],
  sun: hex(0xfff0dc),
  sunShare: 0.55,
  sky: hex(0xb4c8e4),
  skyShare: 0.5,
  shafts: 0.5,
  mist: 0.26,
  mistTop: 1.8,
  mistColor: hex(0xdce6f2),
  glow: hex(0xdce8f6),
  glowShare: 0.4,
  lanterns: 0,
  houses: 0.4,
  bell: 0,
};
const LORN_DUSK: PlaceLook = {
  ...LORN_DAY,
  light: 0.95,
  ambient: 1.05,
  saturation: 0.98,
  tint: [1.04, 0.95, 1.04],
  sun: hex(0xffa488),
  sky: hex(0x9c88bc),
  mist: 0.34,
  mistColor: hex(0xd8b4cc),
  glow: hex(0xf0b0b0),
  glowShare: 0.45,
  lanterns: 1,
  houses: 1,
};
const LORN_NIGHT: PlaceLook = {
  ...LORN_DAY,
  light: 0.9,
  ambient: 1.12,
  saturation: 0.95,
  tint: [0.92, 0.98, 1.1],
  sun: hex(0xb8ccf4),
  sky: hex(0x34487c),
  skyShare: 0.55,
  mist: 0.32,
  mistColor: hex(0x5c74a4),
  glow: hex(0x50689c),
  glowShare: 0.45,
  lanterns: 1,
  houses: 1,
};

/** Gracefall: late light on pale stone all day long, a rose and gold hour, and a night of deep blue with gold in the windows. */
const GRACE_DAY: PlaceLook = {
  light: 1.04,
  ambient: 1.02,
  saturation: 1.04,
  tint: [0.99, 1, 1.03],
  sun: hex(0xfff0d4),
  sunShare: 0.6,
  sky: hex(0xc8d8ec),
  skyShare: 0.4,
  shafts: 0.9,
  mist: 0.12,
  mistTop: 1.4,
  mistColor: hex(0xf0eef0),
  glow: hex(0xe4e8d0),
  glowShare: 0.35,
  lanterns: 0,
  houses: 0.35,
  bell: 0,
};
/** Thunderhearth: under the storm of Old Flint it is never quite day. A violet afternoon, lit from below. */
const FLINT_DAY: PlaceLook = {
  light: 0.98,
  ambient: 1.12,
  saturation: 1.12,
  tint: [1.04, 0.98, 1.02],
  sun: hex(0xffc8a0),
  sunShare: 0.4,
  sky: hex(0xb0a0c8),
  skyShare: 0.4,
  shafts: 0.25,
  mist: 0.12,
  mistTop: 1.4,
  mistColor: hex(0xa694b8),
  glow: hex(0xd49ab0),
  glowShare: 0.4,
  lanterns: 0.25,
  houses: 0,
  bell: 0,
};
const FLINT_DUSK: PlaceLook = {
  ...FLINT_DAY,
  light: 0.9,
  ambient: 1.08,
  skyShare: 0.5,
  tint: [1.05, 0.93, 1.02],
  sun: hex(0xff9468),
  sky: hex(0x7c5a9c),
  mistColor: hex(0xc08898),
  glow: hex(0xf08a70),
  glowShare: 0.5,
  lanterns: 1,
};
const FLINT_NIGHT: PlaceLook = {
  ...FLINT_DAY,
  sunShare: 0.5,
  skyShare: 0.55,
  light: 0.92,
  ambient: 1.18,
  tint: [1, 0.95, 1.08],
  sun: hex(0xb4b0ec),
  sky: hex(0x443c84),
  mistColor: hex(0x5c4c84),
  glow: hex(0x7c4470),
  glowShare: 0.5,
  lanterns: 1,
};
/** Glowering: a cool, clear day on dark rock, that something violet in the cracks takes part in. */
const GLOWER_DAY: PlaceLook = {
  light: 1.02,
  ambient: 1.1,
  saturation: 1.12,
  tint: [0.99, 1, 1.04],
  sun: hex(0xfff0dc),
  sunShare: 0.4,
  sky: hex(0xb4c4e8),
  skyShare: 0.4,
  shafts: 0.35,
  mist: 0.1,
  mistTop: 1.2,
  mistColor: hex(0xb8bce0),
  glow: hex(0xb8a8ec),
  glowShare: 0.35,
  lanterns: 0.3,
  houses: 0.2,
  bell: 0,
};
/** With the evening the rock goes out and what is in it comes on. */
const GLOWER_DUSK: PlaceLook = {
  ...GLOWER_DAY,
  light: 0.92,
  ambient: 1.08,
  skyShare: 0.5,
  tint: [1.02, 0.95, 1.04],
  sun: hex(0xffa088),
  sky: hex(0x7c64b4),
  mistColor: hex(0xa088c8),
  glow: hex(0xe088c0),
  glowShare: 0.5,
  lanterns: 1,
  houses: 0.8,
};
const GLOWER_NIGHT: PlaceLook = {
  ...GLOWER_DAY,
  sunShare: 0.5,
  skyShare: 0.55,
  light: 0.94,
  ambient: 1.2,
  tint: [0.96, 0.98, 1.1],
  sun: hex(0xa8c0f4),
  sky: hex(0x3c4490),
  mistColor: hex(0x4c4c90),
  glow: hex(0x8060d0),
  glowShare: 0.55,
  lanterns: 1,
  houses: 1,
};
const GRACE_DUSK: PlaceLook = {
  ...GRACE_DAY,
  light: 0.98,
  ambient: 1.05,
  saturation: 1.06,
  tint: [1.05, 0.96, 0.98],
  sun: hex(0xffac74),
  sky: hex(0xb48cac),
  mist: 0.2,
  mistColor: hex(0xf0b8a4),
  glow: hex(0xf4ae94),
  glowShare: 0.45,
  lanterns: 1,
  houses: 1,
};
const GRACE_NIGHT: PlaceLook = {
  ...GRACE_DAY,
  light: 0.92,
  ambient: 1.12,
  saturation: 1,
  tint: [0.95, 0.98, 1.08],
  sun: hex(0xb4c4f0),
  sky: hex(0x38467c),
  skyShare: 0.5,
  mist: 0.26,
  mistColor: hex(0x5c6a9c),
  glow: hex(0x46568c),
  glowShare: 0.45,
  lanterns: 1,
  houses: 1,
};

/** Crookgable: brick and slate under a dusky sky by day, violet by night, with purple smoke over it and red lamps in it. */
const CROOK_DAY: PlaceLook = {
  light: 0.92,
  ambient: 1.06,
  saturation: 0.92,
  tint: [1.01, 0.96, 1.05],
  sun: hex(0xf6dcc8),
  sunShare: 0.5,
  sky: hex(0xb4a4c4),
  skyShare: 0.55,
  shafts: 0.4,
  mist: 0.3,
  mistTop: 2.6,
  mistColor: hex(0xc0b0d0),
  glow: hex(0xc890e8),
  glowShare: 0.3,
  lanterns: 0.3,
  houses: 0.3,
  bell: 0,
};
const CROOK_DUSK: PlaceLook = {
  ...CROOK_DAY,
  light: 0.84,
  tint: [1.04, 0.92, 1.05],
  sun: hex(0xf0a088),
  sky: hex(0x94689c),
  mist: 0.45,
  mistColor: hex(0xa47cb0),
  lanterns: 0.85,
  houses: 0.9,
};
const CROOK_NIGHT: PlaceLook = {
  ...CROOK_DAY,
  light: 0.92,
  ambient: 1.2,
  saturation: 0.96,
  tint: [0.98, 0.92, 1.12],
  sun: hex(0xb8a4ec),
  sky: hex(0x48386c),
  skyShare: 0.5,
  mist: 0.5,
  mistColor: hex(0x6c5494),
  glowShare: 0.6,
  lanterns: 1,
  houses: 1,
};

const LOOKS: Readonly<Record<string, SmallLook>> = {
  owlight: {
    day: OWL_DAY,
    dusk: OWL_DUSK,
    night: OWL_NIGHT,
    water: {
      shallow: 0x7cc4b0,
      mid: 0x3f8f98,
      deep: 0x2c5f86,
      abyss: 0x27386c,
      foam: 0xffecd0,
      limits: [0.6, 1.7, 3.2],
      lively: 0.35,
    },
    from: 158,
    whole: 100,
  },
  rosewater: {
    day: ROSE_DAY,
    dusk: ROSE_DUSK,
    night: ROSE_NIGHT,
    water: {
      shallow: 0x90d6d0,
      mid: 0x4cb4ac,
      deep: 0x2f8c94,
      abyss: 0x236c84,
      foam: 0xfcf6e8,
      limits: [0.5, 1.5, 3.2],
      lively: 0.3,
      // Everything here is there twice.
      mirror: 0.72,
    },
    from: 158,
    whole: 100,
  },
  burnishaw: {
    day: BURN_DAY,
    dusk: BURN_DUSK,
    night: BURN_NIGHT,
    water: {
      shallow: 0x9cdcc4,
      mid: 0x54b4a4,
      deep: 0x348c8c,
      abyss: 0x2a6c7c,
      foam: 0xfff4e0,
      limits: [0.5, 1.5, 3.2],
      lively: 0.45,
      mirror: 0.6,
    },
    from: 165,
    whole: 104,
  },
  gracefall: {
    day: GRACE_DAY,
    dusk: GRACE_DUSK,
    night: GRACE_NIGHT,
    water: {
      shallow: 0xb8e4cc,
      mid: 0x68bcb4,
      deep: 0x34889c,
      abyss: 0x20587c,
      foam: 0xfff8e8,
      limits: [0.7, 1.9, 3.4],
      lively: 0.45,
    },
    from: 175,
    whole: 112,
  },
  glowering: {
    day: GLOWER_DAY,
    dusk: GLOWER_DUSK,
    night: GLOWER_NIGHT,
    water: {
      shallow: 0x70c4c0,
      mid: 0x347c98,
      deep: 0x2c4c80,
      abyss: 0x222c5c,
      foam: 0xe8f0ff,
      limits: [0.6, 1.7, 3.2],
      lively: 0.5,
    },
    from: 178,
    whole: 112,
  },
  thunderhearth: {
    day: FLINT_DAY,
    dusk: FLINT_DUSK,
    night: FLINT_NIGHT,
    water: {
      shallow: 0x6cb0ac,
      mid: 0x3c7490,
      deep: 0x343f70,
      abyss: 0x27284e,
      foam: 0xe8e0f0,
      limits: [0.6, 1.7, 3.2],
      lively: 0.62,
    },
    from: 178,
    whole: 112,
  },
  highlorn: {
    day: LORN_DAY,
    dusk: LORN_DUSK,
    night: LORN_NIGHT,
    water: {
      shallow: 0x94b4c0,
      mid: 0x547c98,
      deep: 0x34587c,
      abyss: 0x243c60,
      foam: 0xf2f8ff,
      limits: [0.6, 1.8, 3.4],
      lively: 0.5,
      mirror: 0.6,
    },
    from: 140,
    whole: 86,
  },
  crookgable: {
    day: CROOK_DAY,
    dusk: CROOK_DUSK,
    night: CROOK_NIGHT,
    water: {
      shallow: 0x98a8bc,
      mid: 0x647094,
      deep: 0x40487c,
      abyss: 0x282c58,
      foam: 0xece4f4,
      limits: [0.6, 1.7, 3.2],
      lively: 0.45,
    },
    lamps: 0xff7a7c,
    from: 150,
    whole: 94,
  },
  hush: {
    day: HUSH_DAY,
    dusk: HUSH_DUSK,
    night: HUSH_NIGHT,
    water: {
      shallow: 0xf0f6fa,
      mid: 0xc0d2e0,
      deep: 0x86a0ba,
      abyss: 0x4a6484,
      foam: 0xffffff,
      limits: [0.7, 1.9, 3.4],
      // Nothing laps.
      lively: 0.04,
    },
    from: 34,
    whole: 12,
  },
  'moon-basin': {
    day: MOON_DAY,
    dusk: MOON_DUSK,
    night: MOON_NIGHT,
    water: {
      shallow: 0xc4ccf4,
      mid: 0x8490d8,
      deep: 0x4c58a8,
      abyss: 0x28306c,
      foam: 0xf4f6ff,
      limits: [0.7, 1.9, 3.4],
      lively: 0.4,
    },
    from: 34,
    whole: 14,
  },
  'toll-rock': {
    day: TOLL_DAY,
    dusk: TOLL_DUSK,
    night: TOLL_NIGHT,
    water: {
      shallow: 0x9cc4bc,
      mid: 0x5c949c,
      deep: 0x34647c,
      abyss: 0x223c58,
      foam: 0xf0f4ec,
      limits: [0.7, 1.9, 3.4],
      lively: 0.8,
    },
    from: 34,
    whole: 14,
  },
  nodaway: {
    day: NODA_DAY,
    dusk: NODA_DUSK,
    night: NODA_NIGHT,
    water: {
      shallow: 0xcdeee8,
      mid: 0x8cc4e0,
      deep: 0x6a80cc,
      abyss: 0x4a4c9c,
      foam: 0xfff4fc,
      limits: [0.7, 1.9, 3.4],
      lively: 0.28,
      mirror: 0.6,
    },
    lamps: 0xf2cfae,
    pool: 0.62,
    from: 172,
    whole: 110,
  },
  simmerdown: {
    day: SIMMER_DAY,
    dusk: SIMMER_DUSK,
    night: SIMMER_NIGHT,
    water: {
      shallow: 0xa8e0cc,
      mid: 0x5cbcb0,
      deep: 0x2f8494,
      abyss: 0x235a78,
      foam: 0xfffaf0,
      limits: [0.7, 1.9, 3.4],
      lively: 0.55,
    },
    from: 170,
    whole: 119,
  },
  hollowkeel: {
    day: KEEL_DAY,
    dusk: KEEL_DUSK,
    night: KEEL_NIGHT,
    water: {
      shallow: 0x9cc4ac,
      mid: 0x5c9488,
      deep: 0x34686c,
      abyss: 0x204450,
      foam: 0xe4f0e4,
      limits: [0.6, 1.7, 3.2],
      lively: 0.45,
    },
    lamps: 0x70e8a0,
    from: 160,
    whole: 104,
  },
};

const HOURS: readonly (readonly [hour: number, look: 'day' | 'dusk' | 'night'])[] = [
  [0, 'night'],
  [4.8, 'night'],
  [6.2, 'dusk'],
  [7.8, 'day'],
  [17, 'day'],
  [18.6, 'dusk'],
  [19.6, 'dusk'],
  [21, 'night'],
  [HOURS_PER_DAY, 'night'],
];

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** One look on its way to another. */
export function blend(a: PlaceLook, b: PlaceLook, t: number): PlaceLook {
  const out: Record<string, number | Rgb> = {};
  for (const [key, from] of Object.entries(a) as [keyof PlaceLook, number | Rgb][]) {
    const to = b[key];
    out[key] =
      typeof from === 'number' || typeof to === 'number'
        ? mix(from as number, to as number, t)
        : [mix(from[0], to[0], t), mix(from[1], to[1], t), mix(from[2], to[2], t)];
  }
  return out as unknown as PlaceLook;
}

function lookAt(look: SmallLook, hour: number): PlaceLook {
  const now = wrapHour(hour);
  const next = Math.max(
    1,
    HOURS.findIndex(([at]) => at > now),
  );
  const [fromAt, from] = HOURS[next - 1] ?? [0, 'night'];
  const [toAt, to] = HOURS[next] ?? [HOURS_PER_DAY, 'night'];
  return blend(look[from], look[to], (now - fromAt) / (toAt - fromAt));
}

const PLACED = Object.entries(LOOKS).map(([id, look]) => {
  const { x = 0, z = 0 } = placeNamed(SEA, id) ?? {};
  return { id, x, z, look, isDistrict: SEA.districts.some((one) => one.id === id) };
});

/** How much there is of a place's look at a spot, 0 to 1. */
function shareOf({ x: atX, z: atZ, look }: (typeof PLACED)[number], x: number, z: number): number {
  const t = (look.from - Math.hypot(x - atX, z - atZ)) / (look.from - look.whole);
  const held = Math.min(1, Math.max(0, t));
  return held * held * (3 - 2 * held);
}

/**
 * The look and the water of the small place about a spot, and how much of it there is, 0 to 1.
 * A district's own look lies over that of its island, and goes over into it.
 */
export function smallPlace(
  hour: number,
  x: number,
  z: number,
):
  | { look: PlaceLook; share: number; water: PlaceWater; lamps?: number; pool?: number }
  | undefined {
  const near = PLACED.map((one) => ({ one, share: shareOf(one, x, z) })).filter(
    ({ share }) => share > 0,
  );
  const island = near.find(({ one }) => !one.isDistrict);
  const district = near.find(({ one }) => one.isDistrict);
  const found = island ?? district;
  if (!found) return undefined;
  const own = lookAt(found.one.look, hour);
  const over = island && district;
  const { lamps, pool, water } = found.one.look;
  return {
    look: over ? blend(own, lookAt(over.one.look, hour), over.share) : own,
    share: found.share,
    water: over && over.share > 0.5 ? over.one.look.water : water,
    ...(lamps !== undefined && { lamps }),
    ...(pool !== undefined && { pool }),
  };
}
