import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds of the Dangles: long lines in the wind, wood that folds, and a cloud that thinks. */
export const DANGLES_EFFECTS = [
  'lineSings',
  'lineTugs',
  'bridgeFolds',
  'bridgeHolds',
  'cloudStirs',
  'bobberTwitches',
  'bobberUnder',
] as const;
export type DanglesEffect = (typeof DANGLES_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function danglesRecipes(tone: Tone, hiss: Hiss): Record<DanglesEffect, Recipe> {
  /** Boards that clap one after the other, higher or lower each time. */
  const boards = (kit: Kit, out: AudioNode, when: number, from: number, by: number): number => {
    let end = when;
    for (let i = 0; i < 5; i++) {
      const note = from * by ** i;
      end = tone(kit, out, when + i * 0.07, {
        wave: 'triangle',
        from: note,
        to: note * 0.7,
        glide: 0.05,
        peak: 0.09,
        attack: 0.003,
        decay: 0.09,
      });
    }
    return end;
  };
  return {
    lineSings: (kit, out, when) => {
      tone(kit, out, when, {
        from: 330,
        to: 349,
        glide: 1.6,
        peak: 0.025,
        attack: 0.7,
        decay: 1.8,
      });
      return tone(kit, out, when + 0.2, {
        from: 495,
        to: 523,
        glide: 1.6,
        peak: 0.015,
        attack: 0.8,
        decay: 1.6,
      });
    },
    lineTugs: (kit, out, when) =>
      tone(kit, out, when, {
        wave: 'triangle',
        from: 196,
        to: 262,
        glide: 0.1,
        peak: 0.12,
        attack: 0.004,
        decay: 0.3,
      }),
    bridgeFolds: (kit, out, when) => boards(kit, out, when, 420, 0.86),
    bridgeHolds: (kit, out, when) => boards(kit, out, when, 260, 1.14),
    cloudStirs: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 260,
        to: 900,
        glide: 1.4,
        q: 0.7,
        peak: 0.1,
        attack: 0.7,
        decay: 1.6,
      });
      return tone(kit, out, when + 0.2, {
        from: 98,
        to: 147,
        glide: 1.5,
        peak: 0.11,
        attack: 0.5,
        decay: 1.7,
      });
    },
    bobberTwitches: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 800,
        to: 200,
        glide: 0.2,
        q: 0.8,
        peak: 0.12,
        attack: 0.01,
        decay: 0.25,
      });
      return tone(kit, out, when, {
        from: 220,
        to: 130,
        glide: 0.18,
        peak: 0.16,
        attack: 0.005,
        decay: 0.3,
      });
    },
    bobberUnder: (kit, out, when) => {
      tone(kit, out, when, { from: 180, to: 48, glide: 1, peak: 0.2, attack: 0.01, decay: 1.4 });
      return hiss(kit, out, when, {
        filter: 'lowpass',
        from: 1400,
        to: 180,
        glide: 1.8,
        q: 0.7,
        peak: 0.16,
        attack: 0.05,
        decay: 2.6,
      });
    },
  };
}
