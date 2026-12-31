import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds of Highlorn: the wind as it goes round the rock, and an eagle a long way off. */
export const HIGHLORN_EFFECTS = ['peakWind', 'eagleCalls'] as const;
export type HighlornEffect = (typeof HIGHLORN_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

/** When each note of an eagle begins, and how long it is, in seconds. */
const CALLS = [
  [0, 0.34],
  [0.46, 0.2],
  [0.74, 0.16],
] as const;

export function highlornRecipes(tone: Tone, hiss: Hiss): Record<HighlornEffect, Recipe> {
  return {
    // It comes up slowly, sings a little at the edge, and lets go.
    peakWind: (kit, out, when) => {
      hiss(kit, out, when + 0.5, {
        filter: 'bandpass',
        from: 620,
        to: 840,
        glide: 1.6,
        q: 11,
        peak: 0.05,
        attack: 1.1,
        decay: 1.7,
      });
      return hiss(kit, out, when, {
        filter: 'bandpass',
        from: 240,
        to: 420,
        glide: 1.8,
        q: 2.2,
        peak: 0.12,
        attack: 1.4,
        decay: 2.4,
      });
    },
    // Three thin falling notes, each shorter than the last.
    eagleCalls: (kit, out, when) => {
      let end = when;
      for (const [i, [at, long]] of CALLS.entries()) {
        end = tone(kit, out, when + at, {
          wave: 'triangle',
          from: 2350 - i * 90,
          to: 1720 - i * 60,
          glide: long,
          peak: 0.035 - i * 0.008,
          attack: 0.02,
          decay: long,
        });
      }
      return end;
    },
  };
}
