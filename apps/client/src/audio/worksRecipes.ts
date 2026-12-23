import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/**
 * The sounds of Stopclock, the Weighhouse and Raftmarket: a wheel that ticks,
 * a basin filling, and rafts casting off.
 */

export const WORKS_EFFECTS = ['clockTick', 'basinFills'] as const;
export type WorksEffect = (typeof WORKS_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function worksRecipes(tone: Tone, hiss: Hiss): Record<WorksEffect, Recipe> {
  return {
    // A tooth of a big brass wheel, going past its catch.
    clockTick: (kit, out, when) => {
      const vary = 0.94 + Math.random() * 0.12;
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 2600 * vary,
        q: 3,
        peak: 0.16,
        decay: 0.03,
      });
      tone(kit, out, when, { from: 520 * vary, to: 380, peak: 0.1, decay: 0.05 });
      return tone(kit, out, when + 0.05, { from: 210 * vary, peak: 0.09, decay: 0.09 });
    },
    // Water coming up from under stone: a rush that rises, and bubbles in it.
    basinFills: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 240,
        to: 900,
        glide: 1.8,
        q: 1.2,
        peak: 0.24,
        attack: 0.4,
        decay: 1.8,
      });
      let end = when;
      for (let i = 0; i < 9; i++) {
        const pitch = 260 + i * 46 + Math.random() * 60;
        end = tone(kit, out, when + 0.2 + i * 0.2 + Math.random() * 0.06, {
          from: pitch,
          to: pitch * 1.7,
          peak: 0.1,
          attack: 0.01,
          decay: 0.11,
        });
      }
      return end;
    },
  };
}
