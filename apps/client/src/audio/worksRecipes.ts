import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/**
 * The sounds of Stopclock, the Weighhouse and Raftmarket: a wheel that ticks,
 * a basin filling, and rafts casting off.
 */

export const WORKS_EFFECTS = ['clockTick', 'basinFills', 'ropeCreak', 'ropesOff', 'mew'] as const;
export type WorksEffect = (typeof WORKS_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function worksRecipes(tone: Tone, hiss: Hiss): Record<WorksEffect, Recipe> {
  /** A rope that takes the weight of a raft: a dry voice that rises in jerks. */
  const creak = (kit: Kit, out: AudioNode, when: number, peak: number, low: number): number => {
    let end = when;
    for (let i = 0; i < 7; i++) {
      const pitch = low * (1 + i * 0.05 + Math.random() * 0.03);
      end = tone(kit, out, when + i * 0.045 + Math.random() * 0.01, {
        wave: 'triangle',
        from: pitch,
        to: pitch * 1.06,
        peak: peak * (1 - Math.abs(i - 3) * 0.16),
        attack: 0.006,
        decay: 0.05,
      });
    }
    return end;
  };

  return {
    ropeCreak: (kit, out, when) => creak(kit, out, when, 0.12, 170 + Math.random() * 60),
    // All the ropes at once, a push off, and water between raft and shore.
    ropesOff: (kit, out, when) => {
      creak(kit, out, when, 0.2, 150);
      creak(kit, out, when + 0.12, 0.16, 205);
      tone(kit, out, when + 0.3, { from: 120, to: 60, peak: 0.24, decay: 0.3 });
      return hiss(kit, out, when + 0.32, {
        filter: 'lowpass',
        from: 1500,
        to: 300,
        peak: 0.24,
        attack: 0.1,
        decay: 0.9,
      });
    },
    // One word, and not a polite one.
    mew: (kit, out, when) => {
      tone(kit, out, when, {
        wave: 'triangle',
        from: 520,
        to: 760,
        glide: 0.12,
        peak: 0.12,
        attack: 0.03,
        decay: 0.18,
      });
      return tone(kit, out, when + 0.14, {
        wave: 'triangle',
        from: 750,
        to: 430,
        glide: 0.3,
        peak: 0.13,
        attack: 0.03,
        decay: 0.32,
      });
    },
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
