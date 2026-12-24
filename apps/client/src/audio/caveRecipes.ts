import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds of the Springs, under the giant of Emberjaw: one spring let go, and all of them at once as he turns over. */
export const CAVE_EFFECTS = ['twang', 'ironGroan', 'turnsOver'] as const;
export type CaveEffect = (typeof CAVE_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function caveRecipes(tone: Tone, hiss: Hiss): Record<CaveEffect, Recipe> {
  /** A coil let go: a note that wobbles back to where it was, and its iron ring over it. */
  const spring = (kit: Kit, out: AudioNode, when: number, pitch: number, peak: number): number => {
    let end = when;
    for (const [i, share] of [1.5, 0.82, 1.14, 0.95, 1].entries()) {
      end = tone(kit, out, when + i * 0.055, {
        wave: 'triangle',
        from: pitch * share,
        to: pitch,
        glide: 0.05,
        peak: peak * (1 - i * 0.16),
        attack: 0.004,
        decay: 0.09 + i * 0.07,
      });
    }
    tone(kit, out, when, {
      from: pitch * 5.4,
      to: pitch * 5.3,
      glide: 0.2,
      peak: peak * 0.18,
      attack: 0.002,
      decay: 0.3,
    });
    return end;
  };
  return {
    twang: (kit, out, when) => spring(kit, out, when, 196, 0.12),
    // Iron with a great weight on it that is about to go elsewhere.
    ironGroan: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 320,
        to: 210,
        glide: 1.4,
        q: 9,
        peak: 0.2,
        attack: 0.3,
        decay: 1.3,
      });
      return tone(kit, out, when, {
        wave: 'triangle',
        from: 92,
        to: 74,
        glide: 1.5,
        peak: 0.2,
        attack: 0.25,
        decay: 1.4,
      });
    },
    turnsOver: (kit, out, when) => {
      let end = hiss(kit, out, when, {
        filter: 'lowpass',
        from: 260,
        to: 900,
        glide: 2.2,
        q: 0.8,
        peak: 0.22,
        attack: 0.5,
        decay: 2.4,
      });
      for (const [after, pitch] of [
        [0, 131],
        [0.32, 165],
        [0.52, 110],
        [0.9, 196],
        [1.18, 147],
      ] as const) {
        end = Math.max(end, spring(kit, out, when + after, pitch, 0.1));
      }
      return end;
    },
  };
}
