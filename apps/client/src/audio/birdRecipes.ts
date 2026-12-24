import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds of the diving bird. It says little, and none of it is a song. */
export const BIRD_EFFECTS = [
  'birdFlies',
  'birdDives',
  'birdShines',
  'birdBrings',
  'birdGulps',
  'birdGrumbles',
] as const;
export type BirdEffect = (typeof BIRD_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function birdRecipes(tone: Tone, hiss: Hiss): Record<BirdEffect, Recipe> {
  /** One dry croak, of somebody clearing their throat at a meeting. */
  const croak = (kit: Kit, out: AudioNode, when: number, from: number, peak = 0.12): number => {
    tone(kit, out, when, { wave: 'square', from, to: from * 0.72, peak: peak * 0.5, decay: 0.09 });
    return tone(kit, out, when + 0.03, {
      wave: 'sawtooth',
      from: from * 0.98,
      to: from * 0.6,
      peak,
      attack: 0.01,
      decay: 0.13,
    });
  };
  const clap = (kit: Kit, out: AudioNode, when: number, peak: number): number =>
    hiss(kit, out, when, { filter: 'bandpass', from: 900, to: 420, peak, decay: 0.08 });
  return {
    birdFlies: (kit, out, when) => {
      clap(kit, out, when, 0.2);
      clap(kit, out, when + 0.13, 0.15);
      return clap(kit, out, when + 0.25, 0.1);
    },
    // Heavier than any bobber.
    birdDives: (kit, out, when) => {
      tone(kit, out, when, { from: 300, to: 74, glide: 0.14, peak: 0.34, decay: 0.2 });
      return hiss(kit, out, when, {
        filter: 'lowpass',
        from: 2400,
        to: 500,
        peak: 0.26,
        decay: 0.3,
      });
    },
    // Two bright notes, the second higher: the one sound here that asks for something.
    birdShines: (kit, out, when) => {
      tone(kit, out, when, { from: 1320, to: 1320, peak: 0.2, decay: 0.09 });
      return tone(kit, out, when + 0.08, { from: 1980, to: 1980, peak: 0.24, decay: 0.24 });
    },
    birdBrings: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'lowpass', from: 2600, to: 900, peak: 0.2, decay: 0.2 });
      croak(kit, out, when + 0.12, 330);
      return croak(kit, out, when + 0.27, 392);
    },
    birdGulps: (kit, out, when) => {
      tone(kit, out, when, { from: 420, to: 110, glide: 0.12, peak: 0.26, decay: 0.16 });
      return croak(kit, out, when + 0.55, 196, 0.14);
    },
    birdGrumbles: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'lowpass', from: 2000, to: 800, peak: 0.12, decay: 0.16 });
      return croak(kit, out, when + 0.14, 220, 0.1);
    },
  };
}
