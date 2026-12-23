import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds of Quarterholm: a note for each season, and the lid of the basin. */
export const QUARTER_EFFECTS = ['seasonStep', 'seasonLit', 'lidOpens', 'lidShuts'] as const;
export type QuarterEffect = (typeof QUARTER_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

/** Spring, summer, autumn and winter: G, B, D and the E over it, which leads back to the G. */
const NOTES = [392, 493.88, 587.33, 659.25] as const;
const pitchOf = (note = 0): number => NOTES[note] ?? NOTES[0];

export function quarterRecipes(tone: Tone, hiss: Hiss): Record<QuarterEffect, Recipe> {
  /** A stone that rings when it is trodden on: short, round and a little hollow. */
  const stone = (kit: Kit, out: AudioNode, when: number, pitch: number, peak: number): number => {
    tone(kit, out, when, { from: pitch * 2.76, peak: peak * 0.16, attack: 0.002, decay: 0.12 });
    tone(kit, out, when, {
      wave: 'triangle',
      from: pitch,
      peak: peak * 0.4,
      attack: 0.003,
      decay: 0.3,
    });
    return tone(kit, out, when, { from: pitch, peak, attack: 0.003, decay: 0.55 });
  };
  /** Heavy stone sliding on stone. */
  const grind = (kit: Kit, out: AudioNode, when: number, lasts: number, up: boolean): number =>
    hiss(kit, out, when, {
      filter: 'lowpass',
      from: up ? 240 : 420,
      to: up ? 420 : 200,
      peak: 0.2,
      attack: 0.12,
      decay: lasts,
    });
  return {
    seasonStep: (kit, out, when, { note }) => stone(kit, out, when, pitchOf(note), 0.07),
    seasonLit: (kit, out, when, { note }) => {
      stone(kit, out, when, pitchOf(note), 0.13);
      return stone(kit, out, when + 0.17, pitchOf(note) * 2, 0.07);
    },
    // The four notes up, and the first again over them, as the stones go down.
    lidOpens: (kit, out, when) => {
      grind(kit, out, when, 1.3, false);
      NOTES.forEach((pitch, i) => {
        stone(kit, out, when + 0.1 + i * 0.28, pitch, 0.11);
      });
      return stone(kit, out, when + 1.24, NOTES[0] * 2, 0.14);
    },
    lidShuts: (kit, out, when) => {
      grind(kit, out, when, 1.1, true);
      [...NOTES].reverse().forEach((pitch, i) => {
        stone(kit, out, when + i * 0.28, pitch / 2, 0.1);
      });
      return when + 2;
    },
  };
}
