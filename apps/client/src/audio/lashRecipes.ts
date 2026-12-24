import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds of Lashings: rope and hulls that lean on each other, a pump, a bell in the swell, and somebody upstairs. */
export const LASH_EFFECTS = [
  'hullGroan',
  'dregsBell',
  'pumpStroke',
  'bilgeDrip',
  'chairAbove',
] as const;
export type LashEffect = (typeof LASH_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function lashRecipes(tone: Tone, hiss: Hiss): Record<LashEffect, Recipe> {
  return {
    // Two ships that have something to say to each other: a low one, and the answer a little higher.
    hullGroan: (kit, out, when, { size = 1 }) => {
      const leans = (at: number, from: number, to: number, long: number, peak: number) =>
        tone(kit, out, at, {
          wave: 'sawtooth',
          from,
          to,
          glide: long,
          peak,
          attack: long * 0.4,
          decay: long * 0.7,
        });
      leans(when, 58, 74, 0.5, 0.022 + size * 0.008);
      hiss(kit, out, when + 0.2, {
        filter: 'bandpass',
        from: 360,
        to: 620,
        glide: 0.3,
        q: 9,
        peak: 0.05,
        attack: 0.1,
        decay: 0.3,
      });
      return leans(when + 0.85, 92, 80, 0.34, 0.016 + size * 0.006);
    },
    // Struck by the sea, once well and once by the way.
    dregsBell: (kit, out, when, { size = 1 }) => {
      const strikes = (at: number, peak: number) => {
        for (const [times, share, long] of [
          [1, 1, 2.6],
          [2.02, 0.5, 1.7],
          [2.41, 0.36, 1.2],
          [3.9, 0.18, 0.6],
        ] as const) {
          tone(kit, out, at, { from: 233 * times, peak: peak * share, attack: 0.003, decay: long });
        }
        return at + 2.7;
      };
      strikes(when, 0.05 + size * 0.02);
      return strikes(when + 1.15, 0.022);
    },
    // Down, a gulp, and up again with the water in it.
    pumpStroke: (kit, out, when) => {
      tone(kit, out, when, {
        wave: 'triangle',
        from: 130,
        to: 96,
        glide: 0.16,
        peak: 0.07,
        attack: 0.02,
        decay: 0.18,
      });
      hiss(kit, out, when + 0.16, {
        filter: 'lowpass',
        from: 500,
        to: 1300,
        glide: 0.26,
        peak: 0.07,
        attack: 0.05,
        decay: 0.34,
      });
      return tone(kit, out, when + 0.3, {
        from: 210,
        to: 330,
        glide: 0.1,
        peak: 0.03,
        attack: 0.02,
        decay: 0.12,
      });
    },
    // A drop from a great height into the Drop.
    bilgeDrip: (kit, out, when) =>
      tone(kit, out, when, {
        from: 620,
        to: 1180,
        glide: 0.07,
        peak: 0.045,
        attack: 0.002,
        decay: 0.12,
      }),
    // A chair is pushed back, a long way up. Nobody comes to the window.
    chairAbove: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 240,
        to: 330,
        glide: 0.4,
        q: 12,
        peak: 0.07,
        attack: 0.06,
        decay: 0.44,
      });
      tone(kit, out, when + 0.62, {
        from: 88,
        to: 70,
        glide: 0.08,
        peak: 0.06,
        attack: 0.004,
        decay: 0.14,
      });
      return tone(kit, out, when + 0.98, {
        from: 84,
        to: 68,
        glide: 0.08,
        peak: 0.045,
        attack: 0.004,
        decay: 0.14,
      });
    },
  };
}
