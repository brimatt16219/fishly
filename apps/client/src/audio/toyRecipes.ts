import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds of fireworks and toys (`toys/shows.ts`), and of a piece set down on the draughts board. */
export type ToyEffect =
  | 'toyFizz'
  | 'toyPop'
  | 'toyCrackle'
  | 'toyWhistle'
  | 'toyHiss'
  | 'toyPuff'
  | 'toyBlip'
  | 'pieceDown';

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function toyRecipes(tone: Tone, hiss: Hiss): Record<ToyEffect, Recipe> {
  return {
    // Up it goes.
    toyFizz: (kit, out, when) => {
      tone(kit, out, when, {
        from: 420,
        to: 1500,
        glide: 0.7,
        peak: 0.05,
        attack: 0.04,
        decay: 0.7,
      });
      return hiss(kit, out, when, {
        filter: 'bandpass',
        from: 1800,
        q: 0.9,
        peak: 0.1,
        decay: 0.7,
      });
    },
    // Soft and low, as heard over water: no bang to jump at.
    toyPop: (kit, out, when) => {
      tone(kit, out, when, {
        from: 150,
        to: 52,
        glide: 0.2,
        peak: 0.32,
        attack: 0.004,
        decay: 0.4,
      });
      return hiss(kit, out, when, {
        filter: 'lowpass',
        from: 1100,
        q: 0.6,
        peak: 0.2,
        decay: 0.55,
      });
    },
    toyCrackle: (kit, out, when) => {
      for (const [i, after] of [0, 0.05, 0.11, 0.14, 0.22, 0.27, 0.36, 0.48, 0.55].entries()) {
        hiss(kit, out, when + after, {
          filter: 'highpass',
          from: 3200 + (i % 3) * 700,
          q: 0.8,
          peak: 0.07 - i * 0.005,
          decay: 0.03,
        });
      }
      return when + 0.8;
    },
    toyWhistle: (kit, out, when) => {
      tone(kit, out, when, {
        from: 900,
        to: 1650,
        glide: 0.35,
        peak: 0.05,
        attack: 0.03,
        decay: 0.4,
      });
      return tone(kit, out, when + 0.42, {
        from: 1500,
        to: 780,
        glide: 0.4,
        peak: 0.05,
        attack: 0.03,
        decay: 0.5,
      });
    },
    toyHiss: (kit, out, when) =>
      hiss(kit, out, when, { filter: 'highpass', from: 2600, q: 0.5, peak: 0.045, decay: 1.1 }),
    toyPuff: (kit, out, when) =>
      hiss(kit, out, when, { filter: 'bandpass', from: 900, q: 0.7, peak: 0.2, decay: 0.28 }),
    toyBlip: (kit, out, when) =>
      tone(kit, out, when, {
        from: 620,
        to: 980,
        glide: 0.07,
        peak: 0.06,
        attack: 0.01,
        decay: 0.12,
      }),
    pieceDown: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'bandpass', from: 1900, q: 1.6, peak: 0.16, decay: 0.04 });
      return tone(kit, out, when, {
        wave: 'triangle',
        from: 330,
        to: 240,
        glide: 0.04,
        peak: 0.14,
        attack: 0.003,
        decay: 0.09,
      });
    },
  };
}
