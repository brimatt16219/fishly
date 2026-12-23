import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/**
 * The sounds of the Bellows, all of them his: a breath in, a breath out, the
 * deep note that always comes before it, and one slow heart.
 */
export const BELLOWS_EFFECTS = ['breathIn', 'breathOut', 'breathWarns', 'heartbeat'] as const;
export type BellowsEffect = (typeof BELLOWS_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function bellowsRecipes(tone: Tone, hiss: Hiss): Record<BellowsEffect, Recipe> {
  return {
    // Air drawn in over something hot, with a small whistle at the top of it.
    breathIn: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 180,
        to: 720,
        glide: 2.6,
        q: 0.9,
        peak: 0.24,
        attack: 1.4,
        decay: 1.3,
      });
      return tone(kit, out, when + 1.9, {
        from: 830,
        to: 990,
        glide: 0.7,
        peak: 0.03,
        attack: 0.3,
        decay: 0.6,
      });
    },
    breathOut: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 760,
        to: 150,
        glide: 3,
        q: 1.2,
        peak: 0.32,
        attack: 0.35,
        decay: 3,
      });
      return tone(kit, out, when, {
        wave: 'triangle',
        from: 66,
        to: 40,
        glide: 2.8,
        peak: 0.2,
        attack: 0.3,
        decay: 2.8,
      });
    },
    // Two low notes, a horn a long way down. A phone's speaker gets the ones above them.
    breathWarns: (kit, out, when) => {
      let end = when;
      for (const [after, pitch] of [
        [0, 65.4],
        [1.1, 49],
      ] as const) {
        for (const [up, peak] of [
          [1, 0.3],
          [2, 0.14],
          [4.01, 0.07],
          [6, 0.03],
        ] as const) {
          end = Math.max(
            end,
            tone(kit, out, when + after, {
              wave: 'triangle',
              from: pitch * up,
              peak,
              attack: 0.12,
              decay: 1.5,
            }),
          );
        }
      }
      return end;
    },
    heartbeat: (kit, out, when) => {
      tone(kit, out, when, { from: 74, to: 46, glide: 0.1, peak: 0.3, attack: 0.01, decay: 0.2 });
      tone(kit, out, when, {
        from: 148,
        to: 92,
        glide: 0.1,
        peak: 0.08,
        attack: 0.01,
        decay: 0.12,
      });
      return tone(kit, out, when + 0.3, {
        from: 60,
        to: 40,
        glide: 0.1,
        peak: 0.2,
        attack: 0.01,
        decay: 0.22,
      });
    },
  };
}
