import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds of the kiln, the beds and the kite. */
export const EMBER_EFFECTS = [
  'glassBlow',
  'plantScale',
  'bloomOpens',
  'kiteUp',
  'cloudPuff',
] as const;
export type EmberEffect = (typeof EMBER_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function emberRecipes(tone: Tone, hiss: Hiss): Record<EmberEffect, Recipe> {
  return {
    // A long breath into hot glass, the fire answering, and the ring of it as it cools.
    glassBlow: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 420,
        to: 900,
        glide: 0.7,
        q: 1.4,
        peak: 0.2,
        attack: 0.25,
        decay: 0.55,
      });
      hiss(kit, out, when + 0.2, {
        filter: 'lowpass',
        from: 300,
        peak: 0.14,
        attack: 0.2,
        decay: 0.5,
      });
      let end = when;
      [1567.98, 2349.32, 3135.96].forEach((from, i) => {
        end = tone(kit, out, when + 0.85 + i * 0.09, {
          from,
          peak: 0.12 - i * 0.03,
          attack: 0.003,
          decay: 0.9 - i * 0.15,
        });
      });
      return end;
    },
    // A thumb into soft ash, and one warm note under it.
    plantScale: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'lowpass', from: 700, to: 260, peak: 0.28, decay: 0.14 });
      return tone(kit, out, when + 0.08, {
        wave: 'triangle',
        from: 261.63,
        to: 329.63,
        glide: 0.2,
        peak: 0.12,
        attack: 0.04,
        decay: 0.4,
      });
    },
    // Petals letting go one after another, on a chord that opens with them.
    bloomOpens: (kit, out, when) => {
      let end = when;
      [329.63, 415.3, 493.88, 659.25, 830.61].forEach((from, i) => {
        hiss(kit, out, when + i * 0.08, {
          filter: 'highpass',
          from: 2600 + i * 300,
          peak: 0.04,
          attack: 0.01,
          decay: 0.05,
        });
        end = tone(kit, out, when + i * 0.08, {
          wave: 'triangle',
          from,
          peak: 0.1,
          attack: 0.02,
          decay: 0.8,
        });
      });
      return end;
    },
    // Cloth filling, and a flutter as it goes up.
    kiteUp: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 500,
        to: 1300,
        q: 1,
        peak: 0.2,
        attack: 0.05,
        decay: 0.18,
      });
      let end = when;
      for (let i = 0; i < 5; i++) {
        end = hiss(kit, out, when + 0.16 + i * 0.06, {
          filter: 'bandpass',
          from: 1500 + (i % 2) * 400,
          q: 1.6,
          peak: 0.09 - i * 0.013,
          attack: 0.008,
          decay: 0.035,
        });
      }
      return end;
    },
    // Something going in or out of a cloud: all breath and no edge.
    cloudPuff: (kit, out, when, { size = 1 }) =>
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 900,
        to: 320,
        peak: 0.16 + 0.04 * size,
        attack: 0.03,
        decay: 0.22,
      }),
  };
}
