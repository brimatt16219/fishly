import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds that only the small places make. */
export const ISLES_EFFECTS = [
  'treeShake',
  'fruitPlop',
  'winchClank',
  'winchRise',
  'netSwing',
  'mothCaught',
  'mothMissed',
] as const;
export type MidwayEffect = (typeof ISLES_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function midwayRecipes(tone: Tone, hiss: Hiss): Record<MidwayEffect, Recipe> {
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
    // An iron pawl falling into the next tooth, and the rope complaining.
    winchClank: (kit, out, when) => {
      const vary = 0.94 + Math.random() * 0.12;
      tone(kit, out, when, { wave: 'square', from: 620 * vary, to: 410, peak: 0.055, decay: 0.05 });
      hiss(kit, out, when, { filter: 'bandpass', from: 3100, q: 3, peak: 0.1, decay: 0.03 });
      return tone(kit, out, when + 0.03, {
        wave: 'sawtooth',
        from: 118 * vary,
        to: 96,
        peak: 0.035,
        attack: 0.03,
        decay: 0.12,
      });
    },
    // A pot breaking the surface with the sea running out of it.
    winchRise: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 2400,
        to: 700,
        peak: 0.24,
        attack: 0.02,
        decay: 0.3,
      });
      return hiss(kit, out, when + 0.16, {
        filter: 'bandpass',
        from: 1500,
        to: 2600,
        q: 2,
        peak: 0.08,
        attack: 0.05,
        decay: 0.4,
      });
    },
    // Cloth through the air.
    netSwing: (kit, out, when) =>
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 380,
        to: 1500,
        glide: 0.13,
        q: 1.1,
        peak: 0.34,
        attack: 0.05,
        decay: 0.16,
      }),
    // Soft wings against the cloth, and three small notes for a soft thing.
    mothCaught: (kit, out, when) => {
      for (let i = 0; i < 4; i++) {
        hiss(kit, out, when + i * 0.045, {
          filter: 'highpass',
          from: 3200,
          peak: 0.075,
          attack: 0.008,
          decay: 0.028,
        });
      }
      let end = when;
      [783.99, 987.77, 1174.66].forEach((from, i) => {
        end = tone(kit, out, when + 0.07 + i * 0.07, {
          wave: 'triangle',
          from,
          peak: 0.15 - i * 0.02,
          decay: 0.2,
        });
      });
      return end;
    },
    // A flutter that goes away.
    mothMissed: (kit, out, when) => {
      let end = when;
      for (let i = 0; i < 5; i++) {
        end = hiss(kit, out, when + i * 0.07, {
          filter: 'highpass',
          from: 2600 + i * 500,
          peak: 0.05 - i * 0.008,
          attack: 0.01,
          decay: 0.03,
        });
      }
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
