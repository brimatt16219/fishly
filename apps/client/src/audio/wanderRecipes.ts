import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/**
 * The sounds of the Whistling Arches and of the Dawdler. The arches are blown
 * across like bottles: a breath first, then a note in it, and never for long.
 * The Dawdler groans like a big door in a house that is asleep.
 */

export const WANDER_EFFECTS = [
  'archHum',
  'archSung',
  'courseDone',
  'dawdlerStep',
  'dawdlerGroan',
  'dawdlerClack',
] as const;
export type WanderEffect = (typeof WANDER_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

/** The note of each arch, the small one first: D, A and D again below it. */
const ARCH_NOTES = [293.66, 220, 146.83] as const;
const archNote = (note = 0): number => ARCH_NOTES[note] ?? ARCH_NOTES[0];

export function wanderRecipes(tone: Tone, hiss: Hiss): Record<WanderEffect, Recipe> {
  /** A note blown across an opening, with the breath that makes it. */
  const blown = (
    kit: Kit,
    out: AudioNode,
    when: number,
    pitch: number,
    peak: number,
    attack: number,
    decay: number,
  ): number => {
    hiss(kit, out, when, {
      filter: 'bandpass',
      from: pitch * 0.9,
      to: pitch * 1.05,
      glide: attack,
      q: 9,
      peak: peak * 2.6,
      attack: attack * 0.7,
      decay: decay * 1.1,
    });
    // It starts flat and is blown up to its note.
    tone(kit, out, when, { from: pitch * 0.97, to: pitch, glide: attack, peak, attack, decay });
    tone(kit, out, when + 0.05, {
      wave: 'triangle',
      from: pitch * 1.5,
      peak: peak * 0.22,
      attack: attack * 1.2,
      decay: decay * 0.7,
    });
    return tone(kit, out, when, {
      from: pitch * 2.003,
      peak: peak * 0.2,
      attack: attack * 1.3,
      decay: decay * 0.8,
    });
  };

  return {
    archHum: (kit, out, when, { note }) => {
      blown(kit, out, when, archNote(note), 0.16, 0.7, 1.7);
      return when + 2.5;
    },
    // A boat goes under, and the arch answers it, louder and quicker.
    archSung: (kit, out, when, { note }) => {
      const pitch = archNote(note);
      hiss(kit, out, when, { filter: 'highpass', from: 1200, to: 3000, peak: 0.08, decay: 0.3 });
      blown(kit, out, when, pitch, 0.24, 0.06, 0.7);
      return blown(kit, out, when + 0.09, pitch * 2, 0.12, 0.05, 0.6);
    },
    // All three, one on another, and their echo coming home.
    courseDone: (kit, out, when) => {
      let end = when;
      [...ARCH_NOTES].reverse().forEach((pitch, i) => {
        blown(kit, out, when + i * 0.13, pitch * 2, 0.17, 0.05, 1.1);
        end = blown(kit, out, when + 0.75 + i * 0.13, pitch * 2, 0.05, 0.05, 0.9);
      });
      return end;
    },
    // A foot as long as a mast comes down: the sea closes over it, and the bottom gives.
    dawdlerStep: (kit, out, when, { size = 1 }) => {
      const vary = 0.9 + Math.random() * 0.2;
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 900 * vary,
        to: 200,
        peak: 0.13 * size,
        attack: 0.03,
        decay: 0.5,
      });
      tone(kit, out, when + 0.1, { from: 62 * vary, to: 38, peak: 0.26 * size, decay: 0.4 });
      return hiss(kit, out, when + 0.22, {
        filter: 'bandpass',
        from: 420,
        to: 1300,
        q: 2,
        peak: 0.04 * size,
        attack: 0.08,
        decay: 0.5,
      });
    },
    // Slow and long: a low voice that slides up, thinks better of it, and settles.
    dawdlerGroan: (kit, out, when, { size = 1 }) => {
      const low = 74 * (0.92 + Math.random() * 0.16);
      for (const [up, peak] of [
        [1, 0.24],
        [2.01, 0.12],
        [3.02, 0.05],
        [4.98, 0.02],
      ] as const) {
        tone(kit, out, when, {
          wave: up === 1 ? 'triangle' : 'sine',
          from: low * up,
          to: low * up * 1.32,
          glide: 1,
          peak: peak * size,
          attack: 0.5,
          decay: 0.8,
        });
        tone(kit, out, when + 0.95, {
          from: low * up * 1.3,
          to: low * up * 0.8,
          glide: 1.5,
          peak: peak * 0.9 * size,
          attack: 0.2,
          decay: 1.4,
        });
      }
      return hiss(kit, out, when + 0.9, {
        filter: 'bandpass',
        from: 260,
        to: 140,
        q: 3,
        peak: 0.12 * size,
        attack: 0.4,
        decay: 1.3,
      });
    },
    // Its great claw, shut on nothing in particular.
    dawdlerClack: (kit, out, when) => {
      tone(kit, out, when, { from: 310, to: 190, peak: 0.16, decay: 0.07 });
      hiss(kit, out, when, { filter: 'bandpass', from: 1500, q: 2.5, peak: 0.26, decay: 0.05 });
      return tone(kit, out, when + 0.11, { from: 240, to: 150, peak: 0.1, decay: 0.1 });
    },
  };
}
