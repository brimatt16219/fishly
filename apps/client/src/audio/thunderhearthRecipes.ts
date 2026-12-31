import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** What is heard on Thunderhearth, the island of fire and lightning: its trees of glass, its Organ and its great rod. */
export const THUNDERHEARTH_EFFECTS = [
  'glassTree',
  'glassWrong',
  'glassOpens',
  'glassHum',
  'organPipe',
  'rodRises',
  'rodStruck',
  'waterWakes',
  'tongsTaken',
] as const;
export type ThunderhearthEffect = (typeof THUNDERHEARTH_EFFECTS)[number];

/** The seven notes of the wood, the lowest first: five to an octave, so that no two of them quarrel. */
const WOOD = [262, 294, 349, 392, 440, 523, 587] as const;
const noteOf = (note = 0): number => WOOD[Math.min(WOOD.length - 1, Math.max(0, note))] ?? WOOD[0];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function thunderhearthRecipes(tone: Tone, hiss: Hiss): Record<ThunderhearthEffect, Recipe> {
  /** A tree of glass: the note, clear, with one far over it that is gone at once, and the drops after it. */
  const glass = (kit: Kit, out: AudioNode, when: number, from: number, peak: number): number => {
    tone(kit, out, when, { from: from * 5.4, peak: peak * 0.22, attack: 0.002, decay: 0.16 });
    tone(kit, out, when, { from: from * 2.76, peak: peak * 0.3, attack: 0.002, decay: 0.7 });
    tone(kit, out, when + 0.12, { from: from * 4, peak: peak * 0.12, attack: 0.002, decay: 0.3 });
    return tone(kit, out, when, { from, peak, attack: 0.003, decay: 1.5 });
  };
  return {
    glassTree: (kit, out, when, { note }) => glass(kit, out, when, noteOf(note), 0.15),
    // The same wood, with a hand laid on it.
    glassWrong: (kit, out, when, { note }) => {
      tone(kit, out, when, { from: noteOf(note) * 1.06, peak: 0.05, decay: 0.3 });
      return tone(kit, out, when, { from: noteOf(note), peak: 0.12, attack: 0.003, decay: 0.4 });
    },
    // The five of them run together, and something as thick as a wall slides into the ground.
    glassOpens: (kit, out, when) => {
      for (const [i, note] of [0, 2, 4, 3, 6].entries()) {
        glass(kit, out, when + i * 0.07, noteOf(note), 0.06);
      }
      return hiss(kit, out, when + 0.2, {
        ...{ filter: 'bandpass', from: 900, to: 240, peak: 0.14, attack: 0.2, decay: 1.2 },
      });
    },
    // What stands in the room by itself: two notes that are nearly one.
    glassHum: (kit, out, when) => {
      const shape = { peak: 0.035, attack: 0.5, decay: 1.2 } as const;
      tone(kit, out, when, { ...shape, from: 392 });
      return tone(kit, out, when, { ...shape, from: 395 });
    },
    // A pipe of basalt with the breath of the mountain in it.
    organPipe: (kit, out, when, { note }) => {
      const from = noteOf(note) / 2;
      hiss(kit, out, when, { filter: 'bandpass', from: from * 4, peak: 0.03, decay: 0.7 });
      tone(kit, out, when, { from: from * 2, peak: 0.03, attack: 0.09, decay: 0.8 });
      return tone(kit, out, when, {
        ...{ wave: 'triangle', from, peak: 0.12, attack: 0.09, decay: 1 },
      });
    },
    // A ratchet, and copper going up through copper.
    rodRises: (kit, out, when) => {
      for (let i = 0; i < 9; i++) {
        tone(kit, out, when + i * 0.16, {
          ...{ wave: 'square', from: 170 + i * 16, peak: 0.035, attack: 0.002, decay: 0.05 },
        });
      }
      return tone(kit, out, when, { from: 131, to: 262, peak: 0.08, attack: 0.3, decay: 1.4 });
    },
    // The stroke in the metal: a crack that is quite soft, and a hum that stays.
    rodStruck: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'highpass', from: 1400, to: 500, peak: 0.18, decay: 0.25 });
      tone(kit, out, when, { from: 1047, to: 784, peak: 0.07, attack: 0.003, decay: 1.2 });
      return tone(kit, out, when, { from: 65, peak: 0.2, attack: 0.01, decay: 1.6 });
    },
    // It goes through the water, from one side to the other.
    waterWakes: (kit, out, when) => {
      for (const [i, from] of [392, 523, 659, 784].entries()) {
        tone(kit, out, when + i * 0.11, { wave: 'triangle', from, peak: 0.05, decay: 0.7 });
      }
      return hiss(kit, out, when, {
        ...{ filter: 'bandpass', from: 500, to: 2400, peak: 0.07, attack: 0.3, decay: 0.8 },
      });
    },
    tongsTaken: (kit, out, when) => {
      tone(kit, out, when, { wave: 'triangle', from: 1320, peak: 0.08, attack: 0.002, decay: 0.2 });
      return tone(kit, out, when + 0.1, {
        ...{ wave: 'triangle', from: 990, peak: 0.09, attack: 0.002, decay: 0.35 },
      });
    },
  };
}
