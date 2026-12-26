import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds of the Swallow: breath and warm water, all of it slow. Nothing in her is ever sharp but the sneeze. */

export const SWALLOW_EFFECTS = [
  'whaleBlow',
  'whaleBreath',
  'whaleGurgle',
  'whaleBeat',
  'whaleSong',
  'whaleGulp',
  'whaleSneeze',
] as const;
export type SwallowEffect = (typeof SWALLOW_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function swallowRecipes(tone: Tone, hiss: Hiss): Record<SwallowEffect, Recipe> {
  /** A long note that slides from one pitch to another, with a softer one over it. */
  const sung = (
    kit: Kit,
    out: AudioNode,
    when: number,
    from: number,
    to: number,
    peak: number,
    lasts: number,
  ): number => {
    const shape = { glide: lasts * 0.8, attack: lasts * 0.35, decay: lasts * 0.65 };
    tone(kit, out, when, { from: from * 2, to: to * 2, peak: peak * 0.3, ...shape });
    return tone(kit, out, when, { wave: 'triangle', from, to, peak, ...shape });
  };
  return {
    // Out at the top of her head: a rush, and drops coming down after it.
    whaleBlow: (kit, out, when, { size = 1 }) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 500,
        to: 1900,
        q: 0.8,
        peak: 0.26 * size,
        attack: 0.12,
        decay: 0.9,
      });
      return hiss(kit, out, when + 0.7, {
        filter: 'highpass',
        from: 2600,
        to: 1800,
        peak: 0.05 * size,
        attack: 0.2,
        decay: 1.1,
      });
    },
    // The same from inside of her: in, a stop, and out.
    whaleBreath: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 180,
        to: 420,
        peak: 0.12,
        attack: 1.1,
        decay: 0.5,
      });
      return hiss(kit, out, when + 2, {
        filter: 'lowpass',
        from: 400,
        to: 140,
        peak: 0.15,
        attack: 0.5,
        decay: 1.8,
      });
    },
    // Her stomach has an opinion.
    whaleGurgle: (kit, out, when) => {
      let end = when;
      for (let i = 0; i < 5; i++) {
        const low = 120 + Math.random() * 90;
        end = tone(kit, out, when + i * 0.13 + Math.random() * 0.05, {
          from: low,
          to: low * 1.7,
          glide: 0.09,
          peak: 0.1,
          attack: 0.02,
          decay: 0.12,
        });
      }
      return end;
    },
    whaleBeat: (kit, out, when, { size = 1 }) => {
      tone(kit, out, when, { from: 58, to: 40, peak: 0.3 * size, attack: 0.03, decay: 0.24 });
      return tone(kit, out, when + 0.28, {
        from: 50,
        to: 36,
        peak: 0.2 * size,
        attack: 0.03,
        decay: 0.3,
      });
    },
    // Before she shuts, and as she comes up: two notes, the second lower.
    whaleSong: (kit, out, when, { size = 1 }) => {
      sung(kit, out, when, 146, 220, 0.16 * size, 1.5);
      return sung(kit, out, when + 1.3, 207, 110, 0.17 * size, 2.2);
    },
    whaleGulp: (kit, out, when) => {
      tone(kit, out, when, { from: 260, to: 70, glide: 0.2, peak: 0.24, attack: 0.03, decay: 0.3 });
      return hiss(kit, out, when + 0.18, {
        filter: 'lowpass',
        from: 1400,
        to: 200,
        peak: 0.2,
        attack: 0.05,
        decay: 0.9,
      });
    },
    // In, in, in - and out, with the whole sea behind it.
    whaleSneeze: (kit, out, when) => {
      for (let i = 0; i < 3; i++) {
        hiss(kit, out, when + i * 0.26, {
          filter: 'bandpass',
          from: 500 + i * 250,
          to: 900 + i * 300,
          q: 1.4,
          peak: 0.07 + i * 0.03,
          attack: 0.14,
          decay: 0.08,
        });
      }
      tone(kit, out, when + 0.86, { from: 190, to: 48, peak: 0.3, attack: 0.01, decay: 0.5 });
      return hiss(kit, out, when + 0.86, {
        filter: 'lowpass',
        from: 3800,
        to: 260,
        peak: 0.42,
        attack: 0.01,
        decay: 1.3,
      });
    },
  };
}
