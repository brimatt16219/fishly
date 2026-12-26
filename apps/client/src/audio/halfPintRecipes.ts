import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds of the Half-Pint: brass, bubbles, and one coin put on another. */

export const HALF_PINT_EFFECTS = [
  'pintHatch',
  'pintDive',
  'pintRise',
  'pintFound',
  'pintKnock',
  'pintCoin',
] as const;
export type HalfPintEffect = (typeof HALF_PINT_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function halfPintRecipes(tone: Tone, hiss: Hiss): Record<HalfPintEffect, Recipe> {
  /** Bubbles one after another, each a short note that slides up. */
  const bubbles = (kit: Kit, out: AudioNode, when: number, notes: readonly number[]): number => {
    let end = when;
    notes.forEach((from, i) => {
      end = tone(kit, out, when + i * 0.09, {
        ...{ from, to: from * 1.7, glide: 0.07, peak: 0.09, attack: 0.01, decay: 0.09 },
      });
    });
    return end;
  };
  /** A knock on thick brass. */
  const clank = (kit: Kit, out: AudioNode, when: number, from: number, peak: number): number => {
    tone(kit, out, when, { from: from * 2.76, peak: peak * 0.4, attack: 0.002, decay: 0.12 });
    return tone(kit, out, when, {
      ...{ wave: 'triangle', from, peak, attack: 0.002, decay: 0.3 },
    });
  };
  return {
    // The lid comes down, and the wheel on it goes round.
    pintHatch: (kit, out, when) => {
      clank(kit, out, when, 210, 0.2);
      return clank(kit, out, when + 0.2, 280, 0.12);
    },
    // Water over the lid, and what air there was goes up past it.
    pintDive: (kit, out, when) => {
      hiss(kit, out, when, {
        ...{ filter: 'lowpass', from: 1500, to: 220, peak: 0.24, attack: 0.08, decay: 1.2 },
      });
      return bubbles(kit, out, when + 0.4, [420, 330, 510, 280, 390, 240, 300]);
    },
    pintRise: (kit, out, when) => {
      bubbles(kit, out, when, [240, 300, 390, 470, 560]);
      return hiss(kit, out, when + 0.45, {
        ...{ filter: 'bandpass', from: 500, to: 1900, q: 0.7, peak: 0.2, attack: 0.05, decay: 0.7 },
      });
    },
    // Two turns of a screw, and it holds.
    pintFound: (kit, out, when) => {
      clank(kit, out, when, 330, 0.12);
      clank(kit, out, when + 0.16, 392, 0.12);
      return clank(kit, out, when + 0.34, 523, 0.18);
    },
    pintKnock: (kit, out, when) => {
      clank(kit, out, when, 160, 0.2);
      return clank(kit, out, when + 0.28, 160, 0.16);
    },
    // One coin is put on another, with great care.
    pintCoin: (kit, out, when) => {
      tone(kit, out, when, { from: 2350, peak: 0.05, attack: 0.002, decay: 0.16 });
      return tone(kit, out, when + 0.03, { from: 3140, peak: 0.035, attack: 0.002, decay: 0.3 });
    },
  };
}
