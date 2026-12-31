import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** What is heard on Longwhile, the island of hours: its tower, its lever, its ice and its cuckoo. */
export const LONGWHILE_EFFECTS = [
  'towerStroke',
  'towerThirteenth',
  'quarterBells',
  'seasonsTurn',
  'iceSaw',
  'iceOpens',
  'worksTick',
  'worksPlate',
  'cuckoo',
] as const;
export type LongwhileEffect = (typeof LONGWHILE_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function longwhileRecipes(tone: Tone, hiss: Hiss): Record<LongwhileEffect, Recipe> {
  /** A great bell, far up: a hum, the note over it, and a third that is a little flat. */
  const bell = (kit: Kit, out: AudioNode, when: number, note: number, peak: number): number => {
    tone(kit, out, when, { from: note * 2.76, peak: peak * 0.3, attack: 0.003, decay: 0.6 });
    tone(kit, out, when, { from: note * 1.19, peak: peak * 0.35, attack: 0.004, decay: 1.6 });
    tone(kit, out, when, { from: note, peak: peak * 0.7, attack: 0.004, decay: 2.4 });
    return tone(kit, out, when, { from: note / 2, peak, attack: 0.02, decay: 3.4 });
  };
  return {
    towerStroke: (kit, out, when) => bell(kit, out, when, 196, 0.2),
    // The one too many is a fifth higher, and has a small answer.
    towerThirteenth: (kit, out, when) => {
      for (const [i, from] of [1175, 1480, 1760].entries()) {
        tone(kit, out, when + 0.5 + i * 0.16, { wave: 'triangle', from, peak: 0.06, decay: 1.2 });
      }
      return bell(kit, out, when, 294, 0.2);
    },
    // Four, down and up: the seasons are told to make ready.
    quarterBells: (kit, out, when) => {
      let end = when;
      for (const [i, note] of [523, 440, 392, 294].entries()) {
        end = bell(kit, out, when + i * 0.42, note, 0.08);
      }
      return end;
    },
    // A breath from one end of the island to the other, with all four seasons in it.
    seasonsTurn: (kit, out, when) => {
      const shape = { filter: 'bandpass', from: 260, to: 2200, peak: 0.16 } as const;
      hiss(kit, out, when, { ...shape, attack: 0.9, decay: 1.8 });
      for (const [i, from] of [392, 494, 587, 740, 880].entries()) {
        tone(kit, out, when + 0.4 + i * 0.2, { wave: 'triangle', from, peak: 0.06, decay: 1.4 });
      }
      return tone(kit, out, when, { from: 98, to: 131, peak: 0.16, attack: 0.5, decay: 2.2 });
    },
    // To and fro, and to again.
    iceSaw: (kit, out, when) => {
      const pull = { filter: 'bandpass', peak: 0.16, attack: 0.05, decay: 0.26 } as const;
      hiss(kit, out, when, { ...pull, from: 1700, to: 2600 });
      return hiss(kit, out, when + 0.36, { ...pull, from: 2500, to: 1500 });
    },
    iceOpens: (kit, out, when) => {
      tone(kit, out, when, { from: 1300, to: 420, peak: 0.12, decay: 0.3 });
      tone(kit, out, when + 0.16, { from: 220, to: 90, peak: 0.26, decay: 0.4 });
      const shape = { filter: 'lowpass', from: 1800, to: 400, peak: 0.2 } as const;
      return hiss(kit, out, when + 0.18, { ...shape, decay: 0.6 });
    },
    worksTick: (kit, out, when, { note = 0 }) =>
      tone(kit, out, when, {
        ...{ wave: 'triangle', from: note % 2 ? 620 : 780, to: 300, peak: 0.06, decay: 0.05 },
      }),
    worksPlate: (kit, out, when) => {
      tone(kit, out, when, { from: 170, to: 92, peak: 0.2, decay: 0.22 });
      return tone(kit, out, when + 0.05, { wave: 'triangle', from: 880, peak: 0.05, decay: 0.3 });
    },
    // Up in a small house, twice, a third apart, on two pipes with leather bellows.
    cuckoo: (kit, out, when) => {
      let end = when;
      for (const i of [0, 1]) {
        const at = when + i * 1.1;
        tone(kit, out, at, { from: 698, peak: 0.13, attack: 0.03, decay: 0.24 });
        end = tone(kit, out, at + 0.36, { from: 554, peak: 0.13, attack: 0.03, decay: 0.4 });
      }
      return end;
    },
  };
}
