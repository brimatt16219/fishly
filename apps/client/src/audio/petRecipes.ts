import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** What the animals won by kindness have to say, and their supper. All of it is short and quiet: they are always about. */
export const PET_EFFECTS = [
  'petPurrs',
  'petQuacks',
  'petBarks',
  'petBleats',
  'petChirps',
  'petEats',
] as const;
export type PetEffect = (typeof PET_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function petRecipes(tone: Tone, hiss: Hiss): Record<PetEffect, Recipe> {
  return {
    // A row of small low knocks, close together, swelling and going.
    petPurrs: (kit, out, when) => {
      let end = when;
      for (let i = 0; i < 14; i++) {
        const peak = 0.05 + 0.09 * Math.sin((i / 13) * Math.PI);
        end = tone(kit, out, when + i * 0.045, {
          wave: 'triangle',
          from: i < 7 ? 92 : 78,
          to: 60,
          peak,
          decay: 0.04,
        });
      }
      return end;
    },
    petQuacks: (kit, out, when) => {
      const quack = (at: number, from: number, peak: number): number => {
        tone(kit, out, at, { wave: 'square', from, to: from * 0.8, peak: peak * 0.4, decay: 0.1 });
        return tone(kit, out, at, {
          wave: 'sawtooth',
          from: from * 1.5,
          to: from * 1.1,
          peak: peak * 0.6,
          attack: 0.01,
          decay: 0.12,
        });
      };
      quack(when, 300, 0.12);
      return quack(when + 0.16, 270, 0.09);
    },
    petBarks: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'bandpass', from: 900, to: 400, peak: 0.1, decay: 0.07 });
      return tone(kit, out, when, {
        wave: 'triangle',
        from: 330,
        to: 170,
        glide: 0.09,
        peak: 0.2,
        decay: 0.13,
      });
    },
    petBleats: (kit, out, when) => {
      let end = when;
      for (let i = 0; i < 6; i++) {
        end = tone(kit, out, when + i * 0.06, {
          wave: 'sawtooth',
          from: 420 - i * 9,
          to: 380 - i * 9,
          peak: 0.075 - i * 0.008,
          decay: 0.05,
        });
      }
      return end;
    },
    petChirps: (kit, out, when) => {
      tone(kit, out, when, { from: 900, to: 1350, glide: 0.06, peak: 0.11, decay: 0.08 });
      return tone(kit, out, when + 0.1, {
        from: 1000,
        to: 1600,
        glide: 0.07,
        peak: 0.13,
        decay: 0.11,
      });
    },
    petEats: (kit, out, when) => {
      let end = when;
      for (let i = 0; i < 4; i++) {
        end = hiss(kit, out, when + i * 0.13, {
          filter: 'bandpass',
          from: i % 2 ? 700 : 1000,
          to: 350,
          peak: 0.16,
          decay: 0.06,
        });
      }
      return end;
    },
  };
}
