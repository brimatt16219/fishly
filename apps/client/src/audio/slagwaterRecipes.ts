import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/**
 * The sounds of Slagwater Cut: a crust that creaks before it parts, parts, and
 * claps shut, and slag going out in the sea. `size` 2 is the long crack.
 */
export const SLAGWATER_EFFECTS = ['crustCreak', 'crustParts', 'crustShuts', 'quench'] as const;
export type SlagwaterEffect = (typeof SLAGWATER_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function slagwaterRecipes(tone: Tone, hiss: Hiss): Record<SlagwaterEffect, Recipe> {
  return {
    // Little cracks running along the seam, each a dry tick, and a groan under them.
    crustCreak: (kit, out, when, { size = 1 }) => {
      for (let i = 0; i < 6; i++) {
        hiss(kit, out, when + i * 0.09 + Math.random() * 0.05, {
          filter: 'bandpass',
          from: 1500 + Math.random() * 1600,
          q: 3,
          peak: 0.12,
          attack: 0.001,
          decay: 0.03,
        });
      }
      return tone(kit, out, when, {
        wave: 'triangle',
        from: 96 / size,
        to: 128 / size,
        glide: 0.6,
        peak: 0.12,
        attack: 0.1,
        decay: 0.55,
      });
    },
    // Stone drawn over stone, and the breath of the fire under it.
    crustParts: (kit, out, when, { size = 1 }) => {
      for (let i = 0; i < 5; i++) {
        hiss(kit, out, when + i * 0.14, {
          filter: 'lowpass',
          from: 520 / size + Math.random() * 160,
          peak: 0.24,
          attack: 0.02,
          decay: 0.15,
        });
      }
      hiss(kit, out, when + 0.3, {
        filter: 'bandpass',
        from: 500,
        to: 1300,
        glide: 0.7,
        q: 0.8,
        peak: 0.16,
        attack: 0.15,
        decay: 0.9,
      });
      return tone(kit, out, when + 0.05, {
        from: 58 / size,
        to: 88 / size,
        glide: 0.8,
        peak: 0.24,
        attack: 0.08,
        decay: 0.9,
      });
    },
    crustShuts: (kit, out, when, { size = 1 }) => {
      hiss(kit, out, when, { filter: 'lowpass', from: 900, peak: 0.34, attack: 0.002, decay: 0.1 });
      hiss(kit, out, when + 0.08, {
        filter: 'highpass',
        from: 3200,
        peak: 0.08,
        attack: 0.02,
        decay: 0.4,
      });
      return tone(kit, out, when, {
        from: 130 / size,
        to: 52 / size,
        glide: 0.12,
        peak: 0.34,
        decay: 0.3,
      });
    },
    // A spoonful of fire dropped in the sea.
    quench: (kit, out, when) => {
      tone(kit, out, when, { from: 210, to: 90, glide: 0.09, peak: 0.2, decay: 0.12 });
      return hiss(kit, out, when + 0.03, {
        filter: 'highpass',
        from: 1800,
        to: 6000,
        glide: 1.1,
        peak: 0.14,
        attack: 0.02,
        decay: 1.2,
      });
    },
  };
}
