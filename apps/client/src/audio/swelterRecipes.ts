import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds of Swelter: everything that drips, and what tells of the rain, brings it and ends it. */
export const SWELTER_EFFECTS = [
  'leavesRoll',
  'bowlSpills',
  'stepsRun',
  'lastDrop',
  'gutterRuns',
  'frogSays',
  'jugGlugs',
  'petalsStir',
  'dustTicks',
] as const;
export type SwelterEffect = (typeof SWELTER_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function swelterRecipes(tone: Tone, hiss: Hiss): Record<SwelterEffect, Recipe> {
  /** A drop into deep water: a short note that slides up. */
  const plop = (kit: Kit, out: AudioNode, when: number, pitch: number, peak: number) =>
    tone(kit, out, when, {
      from: pitch,
      to: pitch * 1.9,
      glide: 0.07,
      peak,
      attack: 0.002,
      decay: 0.09,
    });
  return {
    // A thousand leaves turned over, one after another, all the way down the hill.
    leavesRoll: (kit, out, when) => {
      let end = when;
      for (let i = 0; i < 9; i++) {
        end = hiss(kit, out, when + i * 0.19, {
          filter: 'bandpass',
          from: 1500 + (i % 3) * 420,
          to: 900 + (i % 2) * 300,
          glide: 0.2,
          q: 0.7,
          peak: 0.05 + 0.012 * Math.min(i, 8 - i),
          attack: 0.07,
          decay: 0.2,
        });
      }
      return end;
    },
    // The bowl runs over: a deep breath of water, and then its weight on stone.
    bowlSpills: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 300,
        to: 1500,
        glide: 0.9,
        peak: 0.16,
        attack: 0.7,
        decay: 0.9,
      });
      tone(kit, out, when + 0.5, {
        wave: 'triangle',
        from: 74,
        to: 48,
        glide: 0.6,
        peak: 0.2,
        attack: 0.1,
        decay: 0.9,
      });
      return hiss(kit, out, when + 0.7, {
        filter: 'lowpass',
        from: 1700,
        to: 600,
        glide: 1.2,
        peak: 0.12,
        attack: 0.2,
        decay: 1.2,
      });
    },
    // Water going down broad steps, heard for a moment at a time.
    stepsRun: (kit, out, when, { size = 1 }) =>
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 900,
        to: 1300,
        glide: 1.2,
        peak: 0.03 + 0.022 * size,
        attack: 0.8,
        decay: 1.2,
      }),
    // It stops. One drop, and a second that had not heard.
    lastDrop: (kit, out, when) => {
      plop(kit, out, when, 620, 0.16);
      return plop(kit, out, when + 0.9, 470, 0.1);
    },
    // A pipe that clears its throat.
    gutterRuns: (kit, out, when) => {
      let end = when;
      for (let i = 0; i < 5; i++) {
        end = plop(kit, out, when + i * 0.09, 250 + ((i * 97) % 130), 0.07 - i * 0.008);
      }
      return (
        hiss(kit, out, when + 0.2, {
          filter: 'bandpass',
          from: 700,
          to: 380,
          glide: 0.4,
          q: 2,
          peak: 0.05,
          attack: 0.08,
          decay: 0.35,
        }) || end
      );
    },
    // One word, twice, from somebody small.
    frogSays: (kit, out, when) => {
      const word = (at: number, pitch: number) =>
        tone(kit, out, at, {
          wave: 'square',
          from: pitch,
          to: pitch * 0.78,
          glide: 0.1,
          peak: 0.03,
          attack: 0.008,
          decay: 0.1,
        });
      word(when, 330);
      return word(when + 0.24, 262);
    },
    jugGlugs: (kit, out, when) => {
      plop(kit, out, when, 210, 0.14);
      plop(kit, out, when + 0.17, 170, 0.12);
      return plop(kit, out, when + 0.42, 240, 0.08);
    },
    // Something large and soft that opens a little farther.
    petalsStir: (kit, out, when) =>
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 500,
        to: 1100,
        glide: 0.5,
        q: 0.9,
        peak: 0.045,
        attack: 0.25,
        decay: 0.4,
      }),
    // The only dry sound on the island.
    dustTicks: (kit, out, when) => {
      const tick = (at: number, from: number) =>
        hiss(kit, out, at, { filter: 'highpass', from, peak: 0.06, attack: 0.001, decay: 0.02 });
      tick(when, 3200);
      tick(when + 0.31, 2700);
      return tick(when + 0.4, 3600);
    },
  };
}
