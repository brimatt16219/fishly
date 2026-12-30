import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds of Burnishaw: a train that whistles, steam let off, the bell of the bridge, and a great lever. */
export const HARBOUR_EFFECTS = ['trainWhistle', 'steamSigh', 'bridgeBell', 'greatLever'] as const;
export type HarbourEffect = (typeof HARBOUR_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function harbourRecipes(tone: Tone, hiss: Hiss): Record<HarbourEffect, Recipe> {
  const sigh = (kit: Kit, out: AudioNode, when: number, peak: number, decay: number): number =>
    hiss(kit, out, when, { filter: 'bandpass', from: 3200, to: 900, peak, attack: 0.05, decay });
  return {
    // Two pipes a third apart, twice: once short and once long, with the steam that blows them.
    trainWhistle: (kit, out, when) => {
      let end = when;
      for (const [at, decay] of [
        [0, 0.16],
        [0.26, 0.6],
      ] as const) {
        for (const from of [740, 932]) {
          end = tone(kit, out, when + at, {
            ...{ wave: 'triangle', from, to: from * 0.985 },
            ...{ peak: 0.1, attack: 0.03, decay },
          });
        }
        sigh(kit, out, when + at, 0.05, decay);
      }
      return end;
    },
    steamSigh: (kit, out, when) => sigh(kit, out, when, 0.16, 0.9),
    // Four strokes of a small bright bell.
    bridgeBell: (kit, out, when) => {
      let end = when;
      for (let i = 0; i < 4; i++) {
        const at = when + i * 0.55;
        tone(kit, out, at, { from: 1568, to: 1560, peak: 0.12, attack: 0.002, decay: 0.7 });
        end = tone(kit, out, at, { from: 3920, to: 3900, peak: 0.04, attack: 0.002, decay: 0.3 });
      }
      return end;
    },
    // A ratchet, a thud, and everything that was waiting for it.
    greatLever: (kit, out, when) => {
      for (let i = 0; i < 5; i++) {
        tone(kit, out, when + i * 0.07, {
          ...{ wave: 'triangle', from: 420 + i * 30, to: 300, peak: 0.12, decay: 0.04 },
        });
      }
      tone(kit, out, when + 0.4, { from: 130, to: 62, peak: 0.3, decay: 0.32 });
      return sigh(kit, out, when + 0.5, 0.14, 1.2);
    },
  };
}
