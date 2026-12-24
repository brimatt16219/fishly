import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds of Lashings: rope and hulls that lean on each other, a pump, a bell in the swell, and somebody upstairs. */
export const LASH_EFFECTS = [
  'hullGroan',
  'dregsBell',
  'pumpStroke',
  'bilgeDrip',
  'chairAbove',
  'billPiano',
  'billCall',
  'billServe',
  'billSlip',
  'boltTurn',
] as const;
export type LashEffect = (typeof LASH_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function lashRecipes(tone: Tone, hiss: Hiss): Record<LashEffect, Recipe> {
  return {
    // Two ships that have something to say to each other: a low one, and the answer a little higher.
    hullGroan: (kit, out, when, { size = 1 }) => {
      const leans = (at: number, from: number, to: number, long: number, peak: number) =>
        tone(kit, out, at, {
          wave: 'sawtooth',
          from,
          to,
          glide: long,
          peak,
          attack: long * 0.4,
          decay: long * 0.7,
        });
      leans(when, 58, 74, 0.5, 0.022 + size * 0.008);
      hiss(kit, out, when + 0.2, {
        filter: 'bandpass',
        from: 360,
        to: 620,
        glide: 0.3,
        q: 9,
        peak: 0.05,
        attack: 0.1,
        decay: 0.3,
      });
      return leans(when + 0.85, 92, 80, 0.34, 0.016 + size * 0.006);
    },
    // Struck by the sea, once well and once by the way.
    dregsBell: (kit, out, when, { size = 1 }) => {
      const strikes = (at: number, peak: number) => {
        for (const [times, share, long] of [
          [1, 1, 2.6],
          [2.02, 0.5, 1.7],
          [2.41, 0.36, 1.2],
          [3.9, 0.18, 0.6],
        ] as const) {
          tone(kit, out, at, { from: 233 * times, peak: peak * share, attack: 0.003, decay: long });
        }
        return at + 2.7;
      };
      strikes(when, 0.05 + size * 0.02);
      return strikes(when + 1.15, 0.022);
    },
    // Down, a gulp, and up again with the water in it.
    pumpStroke: (kit, out, when) => {
      tone(kit, out, when, {
        wave: 'triangle',
        from: 130,
        to: 96,
        glide: 0.16,
        peak: 0.07,
        attack: 0.02,
        decay: 0.18,
      });
      hiss(kit, out, when + 0.16, {
        filter: 'lowpass',
        from: 500,
        to: 1300,
        glide: 0.26,
        peak: 0.07,
        attack: 0.05,
        decay: 0.34,
      });
      return tone(kit, out, when + 0.3, {
        from: 210,
        to: 330,
        glide: 0.1,
        peak: 0.03,
        attack: 0.02,
        decay: 0.12,
      });
    },
    // A drop from a great height into the Drop.
    bilgeDrip: (kit, out, when) =>
      tone(kit, out, when, {
        from: 620,
        to: 1180,
        glide: 0.07,
        peak: 0.045,
        attack: 0.002,
        decay: 0.12,
      }),
    // A few notes of something slow, on a piano that has been under water. The lowest is not there.
    billPiano: (kit, out, when) => {
      const notes = [349, 415, 523, 466, 349] as const;
      notes.forEach((from, i) => {
        const at = when + i * 0.52 + (i === 4 ? 0.3 : 0);
        tone(kit, out, at, { wave: 'triangle', from, peak: 0.035, attack: 0.004, decay: 0.9 });
        // Its other string has drifted.
        tone(kit, out, at, { from: from * 1.012, peak: 0.016, attack: 0.004, decay: 0.7 });
      });
      return when + 3.4;
    },
    // Somebody lifts a mug and is heard: each on a note of their own, by where they sit.
    billCall: (kit, out, when, { note = 0 }) => {
      const steps = [392, 440, 523, 587, 659, 784, 880, 1047] as const;
      const from = steps[note % steps.length] ?? 392;
      tone(kit, out, when, { from: from * 0.97, to: from, glide: 0.09, peak: 0.07, decay: 0.5 });
      return tone(kit, out, when, { from: from * 2.01, peak: 0.02, decay: 0.3 });
    },
    // A glass is set down.
    billServe: (kit, out, when) => {
      tone(kit, out, when, { from: 1760, peak: 0.05, attack: 0.002, decay: 0.16 });
      return tone(kit, out, when + 0.09, { from: 2349, peak: 0.04, attack: 0.002, decay: 0.24 });
    },
    // And that one was not theirs.
    billSlip: (kit, out, when) => {
      tone(kit, out, when, {
        wave: 'triangle',
        from: 294,
        to: 262,
        glide: 0.12,
        peak: 0.07,
        decay: 0.2,
      });
      return tone(kit, out, when + 0.2, {
        wave: 'triangle',
        from: 247,
        to: 208,
        glide: 0.2,
        peak: 0.07,
        decay: 0.34,
      });
    },
    // Iron slides in iron, and goes home.
    boltTurn: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 900,
        to: 1500,
        glide: 0.22,
        q: 8,
        peak: 0.05,
        attack: 0.03,
        decay: 0.24,
      });
      tone(kit, out, when + 0.26, { from: 150, to: 96, glide: 0.05, peak: 0.1, decay: 0.2 });
      return tone(kit, out, when + 0.27, { from: 620, peak: 0.025, attack: 0.002, decay: 0.5 });
    },
    // A chair is pushed back, a long way up. Nobody comes to the window.
    chairAbove: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 240,
        to: 330,
        glide: 0.4,
        q: 12,
        peak: 0.07,
        attack: 0.06,
        decay: 0.44,
      });
      tone(kit, out, when + 0.62, {
        from: 88,
        to: 70,
        glide: 0.08,
        peak: 0.06,
        attack: 0.004,
        decay: 0.14,
      });
      return tone(kit, out, when + 0.98, {
        from: 84,
        to: 68,
        glide: 0.08,
        peak: 0.045,
        attack: 0.004,
        decay: 0.14,
      });
    },
  };
}
