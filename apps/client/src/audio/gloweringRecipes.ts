import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** What is heard in the caverns under Glowering: crystals that are touched, doors of light, and what lives there. */
export const GLOWERING_EFFECTS = [
  'crystalTouch',
  'crystalLit',
  'petalsOpen',
  'rockOpens',
  'crystalFed',
  'crystalGrown',
  'caveDrip',
  'litStep',
] as const;
export type GloweringEffect = (typeof GLOWERING_EFFECTS)[number];

/** Twelve notes that go with each other in any order, the lowest first. */
const STONES = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175] as const;
const noteOf = (note = 0): number => STONES[Math.min(11, Math.max(0, note))] ?? STONES[0];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function gloweringRecipes(tone: Tone, hiss: Hiss): Record<GloweringEffect, Recipe> {
  /** A crystal: it swells rather than rings, with its own octave a little out of tune over it. */
  const swell = (kit: Kit, out: AudioNode, when: number, from: number, peak: number): number => {
    tone(kit, out, when, { from: from * 2.01, peak: peak * 0.3, attack: 0.05, decay: 0.9 });
    tone(kit, out, when, { from: from * 3, peak: peak * 0.1, attack: 0.02, decay: 0.4 });
    return tone(kit, out, when, { from, peak, attack: 0.03, decay: 1.4 });
  };
  return {
    // By itself, with no light to it yet: short, and rather alone.
    crystalTouch: (kit, out, when, { note }) => {
      tone(kit, out, when, { from: noteOf(note) * 2, peak: 0.03, attack: 0.01, decay: 0.25 });
      return tone(kit, out, when, { from: noteOf(note), peak: 0.1, attack: 0.02, decay: 0.5 });
    },
    // The light has come to it. `note` is how many shine.
    crystalLit: (kit, out, when, { note }) => {
      swell(kit, out, when, noteOf(note), 0.12);
      return swell(kit, out, when + 0.12, noteOf((note ?? 0) + 2), 0.07);
    },
    petalsOpen: (kit, out, when) => {
      hiss(kit, out, when + 0.1, {
        ...{ filter: 'bandpass', from: 1400, to: 3200, peak: 0.05, attack: 0.3, decay: 0.9 },
      });
      // The last petal rings the longest.
      let end = when;
      for (const [i, note] of [0, 3, 5, 7, 8].entries()) {
        end = swell(kit, out, when + i * 0.09, noteOf(note), 0.06);
      }
      return end;
    },
    // A slab as thick as a wall goes aside, and the note of what lies behind it.
    rockOpens: (kit, out, when) => {
      hiss(kit, out, when, {
        ...{ filter: 'lowpass', from: 320, to: 90, peak: 0.24, attack: 0.25, decay: 1.4 },
      });
      for (const [i, note] of [2, 5, 7, 9].entries()) {
        swell(kit, out, when + 0.2 + i * 0.12, noteOf(note), 0.05);
      }
      return tone(kit, out, when, { from: 65, peak: 0.16, attack: 0.2, decay: 1.5 });
    },
    crystalFed: (kit, out, when, { note }) => {
      tone(kit, out, when + 0.1, { from: noteOf((note ?? 0) + 5), peak: 0.05, decay: 0.5 });
      return swell(kit, out, when, noteOf((note ?? 0) + 2), 0.09);
    },
    crystalGrown: (kit, out, when) => {
      for (const [i, note] of [0, 2, 4, 5, 7, 9].entries()) {
        swell(kit, out, when + i * 0.1, noteOf(note), 0.06);
      }
      return when + 1.9;
    },
    // One drop, somewhere, into water that is deeper than one thinks.
    caveDrip: (kit, out, when, { note = 0 }) => {
      const from = 880 + (note % 5) * 130;
      tone(kit, out, when + 0.13, { from: from * 0.5, peak: 0.02, decay: 0.4 });
      return tone(kit, out, when, { from, to: from * 1.6, peak: 0.05, attack: 0.002, decay: 0.09 });
    },
    litStep: (kit, out, when, { note }) =>
      tone(kit, out, when, { from: noteOf(note) * 2, peak: 0.018, attack: 0.01, decay: 0.35 }),
  };
}
