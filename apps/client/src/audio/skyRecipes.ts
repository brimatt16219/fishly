import type { RareWeather } from '@fishly/content';
import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** A sound for every rare sky, once as it comes (task 5.108): soft, high over everything, and a few seconds long. */
export type SkyEffect = 'skyRainbow' | 'skyEclipse' | 'skyStars' | 'skyAurora';

/** Which one belongs to which sky. */
export const SKY_SOUNDS: Readonly<Record<RareWeather, SkyEffect>> = {
  rainbow: 'skyRainbow',
  eclipse: 'skyEclipse',
  stars: 'skyStars',
  aurora: 'skyAurora',
};

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

/** Seven steps, one for each colour. */
const COLOURS = [392, 440, 494, 587, 659, 784, 880] as const;
/** Stars that fall one after another: when each does, and how high it starts. */
const FALLS = [
  [0, 2637],
  [0.34, 2093],
  [0.52, 3136],
  [1.05, 2349],
  [1.5, 2794],
] as const;

export function skyRecipes(tone: Tone, hiss: Hiss): Record<SkyEffect, Recipe> {
  return {
    // Up over the arch, each colour still ringing as the next comes in.
    skyRainbow: (kit, out, when) =>
      Math.max(
        ...COLOURS.flatMap((from, i) => [
          tone(kit, out, when + i * 0.16, { from, peak: 0.07, attack: 0.05, decay: 1.5 }),
          tone(kit, out, when + i * 0.16, { from: from * 2, peak: 0.02, attack: 0.05, decay: 0.9 }),
        ]),
      ),
    // Everything sinks, and one low note stays with a rim of light round it.
    skyEclipse: (kit, out, when) => {
      const sinks = tone(kit, out, when, {
        from: 220,
        to: 82,
        glide: 1.8,
        peak: 0.16,
        attack: 0.5,
        decay: 2.8,
      });
      const under = tone(kit, out, when + 0.2, {
        wave: 'triangle',
        from: 123,
        to: 78,
        glide: 1.6,
        peak: 0.09,
        attack: 0.6,
        decay: 2.6,
      });
      const rim = tone(kit, out, when + 1.9, { from: 1245, peak: 0.03, attack: 0.5, decay: 1.6 });
      return Math.max(sinks, under, rim);
    },
    // Small bright strokes that fall, with a breath behind each.
    skyStars: (kit, out, when) =>
      Math.max(
        ...FALLS.flatMap(([after, from]) => [
          tone(kit, out, when + after, {
            from,
            to: from * 0.55,
            glide: 0.5,
            peak: 0.05,
            attack: 0.01,
            decay: 0.7,
          }),
          hiss(kit, out, when + after, {
            filter: 'bandpass',
            from: 6200,
            to: 2400,
            glide: 0.5,
            q: 1.4,
            peak: 0.025,
            attack: 0.02,
            decay: 0.6,
          }),
        ]),
      ),
    // Two pairs that beat slowly against each other, like a curtain that moves.
    skyAurora: (kit, out, when) => {
      const curtain = [
        [0, 330],
        [0, 331.6],
        [0.9, 494],
        [0.9, 496.1],
      ] as const;
      const breath = hiss(kit, out, when, {
        filter: 'bandpass',
        from: 700,
        to: 1900,
        glide: 2.4,
        q: 2.2,
        peak: 0.03,
        attack: 1,
        decay: 2.8,
      });
      return Math.max(
        breath,
        ...curtain.map(([after, from]) =>
          tone(kit, out, when + after, { from, peak: 0.055, attack: 0.9, decay: 2.6 }),
        ),
      );
    },
  };
}
