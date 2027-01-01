import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** What is heard in the castle school of Duskquill: chalk, kettles, a fire, and stairs with a mind of their own. */
export const DUSKQUILL_EFFECTS = ['chalk', 'bubble', 'emberCrackle', 'stepWood'] as const;
export type DuskquillEffect = (typeof DUSKQUILL_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function duskquillRecipes(tone: Tone, hiss: Hiss): Record<DuskquillEffect, Recipe> {
  return {
    // One stroke on slate: a tap, and a dry scrape behind it.
    chalk: (kit, out, when) => {
      tone(kit, out, when, { from: 1480, to: 1180, peak: 0.05, attack: 0.002, decay: 0.05 });
      return hiss(kit, out, when + 0.02, {
        ...{ filter: 'bandpass', from: 2600, to: 3400, peak: 0.05, attack: 0.01, decay: 0.14 },
      });
    },
    // Something thick comes up, thinks about it, and goes.
    bubble: (kit, out, when) => {
      tone(kit, out, when, { from: 190, to: 420, peak: 0.09, attack: 0.01, decay: 0.09 });
      return tone(kit, out, when + 0.1, {
        ...{ from: 260, to: 610, peak: 0.05, attack: 0.005, decay: 0.07 },
      });
    },
    // A log that settles, in three small snaps.
    emberCrackle: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'highpass', from: 2200, peak: 0.05, decay: 0.03 });
      hiss(kit, out, when + 0.13, { filter: 'highpass', from: 3000, peak: 0.035, decay: 0.03 });
      return hiss(kit, out, when + 0.2, { filter: 'bandpass', from: 700, peak: 0.05, decay: 0.2 });
    },
    // A step somewhere above, on wood that is older than whoever takes it.
    stepWood: (kit, out, when) => {
      tone(kit, out, when, { from: 118, to: 82, peak: 0.1, attack: 0.004, decay: 0.12 });
      return tone(kit, out, when + 0.42, {
        ...{ from: 104, to: 76, peak: 0.07, attack: 0.004, decay: 0.14 },
      });
    },
  };
}
