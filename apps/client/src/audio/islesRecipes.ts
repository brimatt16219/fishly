import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds that only the small places make. */
export const ISLES_EFFECTS = ['treeShake', 'fruitPlop'] as const;
export type IslesEffect = (typeof ISLES_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function islesRecipes(tone: Tone, hiss: Hiss): Record<IslesEffect, Recipe> {
  return {
    // Leaves back and forth three times, on a creak of the trunk.
    treeShake: (kit, out, when) => {
      tone(kit, out, when, {
        wave: 'sawtooth',
        from: 92,
        to: 70,
        peak: 0.05,
        attack: 0.03,
        decay: 0.2,
      });
      let end = when;
      [0, 0.16, 0.31].forEach((after, i) => {
        end = hiss(kit, out, when + after, {
          filter: 'highpass',
          from: 2300 - i * 200,
          to: 3600,
          peak: 0.2 - i * 0.045,
          attack: 0.04,
          decay: 0.13,
        });
      });
      return end;
    },
    // Something the size of a fist going under and bobbing up.
    fruitPlop: (kit, out, when) => {
      const pitch = 300 + Math.random() * 160;
      hiss(kit, out, when, { filter: 'bandpass', from: 1500, to: 700, peak: 0.07, decay: 0.06 });
      return tone(kit, out, when + 0.01, {
        from: pitch,
        to: pitch * 2.1,
        glide: 0.09,
        peak: 0.13,
        decay: 0.1,
      });
    },
  };
}
