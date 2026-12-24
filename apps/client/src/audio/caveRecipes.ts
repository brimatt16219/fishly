import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/**
 * The sounds of the caves: one spring let go, and all of them at once as the giant of Emberjaw turns
 * over; ice that ticks beside something warm, and gives; and a great boat that is about to go over, and goes.
 */
export const CAVE_EFFECTS = [
  'twang',
  'ironGroan',
  'turnsOver',
  'iceTicks',
  'iceGives',
  'hullGroans',
  'hullOver',
] as const;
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
    iceTicks: (kit, out, when) =>
      tone(kit, out, when, {
        from: 2100,
        to: 1700,
        glide: 0.03,
        peak: 0.07,
        attack: 0.002,
        decay: 0.07,
      }),
    iceGives: (kit, out, when) => {
      let end = when;
      for (const [after, pitch] of [
        [0, 1480],
        [0.05, 1980],
        [0.13, 1240],
        [0.24, 1660],
      ] as const) {
        end = tone(kit, out, when + after, {
          wave: 'triangle',
          from: pitch,
          to: pitch * 0.86,
          glide: 0.08,
          peak: 0.1,
          attack: 0.002,
          decay: 0.22,
        });
      }
      const run = hiss(kit, out, when + 0.1, {
        filter: 'bandpass',
        from: 1800,
        to: 700,
        glide: 0.5,
        q: 1.4,
        peak: 0.12,
        attack: 0.02,
        decay: 0.55,
      });
      return Math.max(end, run);
    },
    // Old wood with all of the sea leaning on it.
    hullGroans: (kit, out, when) => {
      let end = when;
      for (const [after, from, to] of [
        [0, 118, 86],
        [0.9, 96, 132],
        [2, 140, 82],
      ] as const) {
        end = tone(kit, out, when + after, {
          wave: 'sawtooth',
          from,
          to,
          glide: 0.7,
          peak: 0.07,
          attack: 0.14,
          decay: 0.8,
        });
        hiss(kit, out, when + after, {
          filter: 'bandpass',
          from: from * 4,
          to: to * 4,
          glide: 0.7,
          q: 8,
          peak: 0.14,
          attack: 0.12,
          decay: 0.7,
        });
      }
      return end;
    },
    hullOver: (kit, out, when) => {
      tone(kit, out, when + 1.5, {
        from: 74,
        to: 40,
        glide: 0.4,
        peak: 0.34,
        attack: 0.01,
        decay: 0.8,
      });
      const over = hiss(kit, out, when, {
        filter: 'lowpass',
        from: 300,
        to: 2200,
        glide: 1.5,
        q: 0.7,
        peak: 0.26,
        attack: 1.1,
        decay: 1.4,
      });
      const falls = hiss(kit, out, when + 1.5, {
        filter: 'lowpass',
        from: 2400,
        to: 380,
        glide: 1.6,
        q: 0.6,
        peak: 0.28,
        attack: 0.05,
        decay: 1.9,
      });
      return Math.max(over, falls);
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
