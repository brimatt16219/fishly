import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** What rods do at the reel that one can see, and hears as well (`effects/moments`). */
export type MomentEffect =
  | 'momentWave'
  | 'momentFull'
  | 'momentShot'
  | 'momentDrops'
  | 'momentCaught'
  | 'momentLamp'
  | 'momentLamps'
  | 'momentLidUp'
  | 'momentLid'
  | 'momentHandUp'
  | 'momentHand'
  | 'momentShip';

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

/** Nine notes up two octaves of five, one for each lantern. */
const LAMPS = [392, 440, 523, 587, 659, 784, 880, 1047, 1175];

export function momentRecipes(tone: Tone, hiss: Hiss): Record<MomentEffect, Recipe> {
  return {
    momentWave: (kit, out, when) =>
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 260,
        to: 900,
        peak: 0.13,
        attack: 0.55,
        decay: 0.9,
      }),
    momentFull: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'highpass', from: 3200, to: 5200, peak: 0.05, decay: 0.5 });
      tone(kit, out, when, { wave: 'square', from: 587, peak: 0.03, decay: 0.08 });
      return tone(kit, out, when + 0.1, { wave: 'square', from: 880, peak: 0.04, decay: 0.14 });
    },
    momentShot: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'lowpass', from: 2400, to: 120, peak: 0.34, decay: 0.55 });
      tone(kit, out, when, { wave: 'sine', from: 130, to: 38, peak: 0.36, decay: 0.45 });
      return hiss(kit, out, when + 0.3, {
        filter: 'bandpass',
        from: 1800,
        to: 500,
        peak: 0.07,
        attack: 0.05,
        decay: 0.8,
      });
    },
    momentDrops: (kit, out, when) =>
      tone(kit, out, when, { wave: 'sine', from: 900, to: 420, peak: 0.05, decay: 0.5 }),
    momentCaught: (kit, out, when) => {
      tone(kit, out, when, { wave: 'sine', from: 300, to: 620, peak: 0.13, decay: 0.09 });
      tone(kit, out, when + 0.07, { wave: 'triangle', from: 784, peak: 0.1, decay: 0.14 });
      return tone(kit, out, when + 0.14, { wave: 'triangle', from: 1047, peak: 0.1, decay: 0.22 });
    },
    momentLamp: (kit, out, when, { note = 1 }) =>
      tone(kit, out, when, {
        wave: 'triangle',
        from: LAMPS[Math.min(LAMPS.length, Math.max(1, note)) - 1] ?? 392,
        peak: 0.07,
        decay: 0.3,
      }),
    momentLamps: (kit, out, when) => {
      LAMPS.forEach((from, i) => {
        tone(kit, out, when + i * 0.045, { wave: 'triangle', from, peak: 0.09, decay: 0.45 });
      });
      return tone(kit, out, when + 0.42, { wave: 'sine', from: 392, peak: 0.12, decay: 0.9 });
    },
    momentLidUp: (kit, out, when) =>
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 700,
        to: 2600,
        peak: 0.06,
        attack: 0.5,
        decay: 0.7,
      }),
    momentLid: (kit, out, when) => {
      // Iron on water: a thud, a clang that rings, and steam.
      tone(kit, out, when, { wave: 'sine', from: 110, to: 42, peak: 0.36, decay: 0.5 });
      for (const [from, peak] of [
        [311, 0.12],
        [466, 0.08],
        [739, 0.05],
      ] as const) {
        tone(kit, out, when, { wave: 'triangle', from, peak, decay: 1.1 });
      }
      return hiss(kit, out, when + 0.05, {
        filter: 'highpass',
        from: 1400,
        to: 3600,
        peak: 0.12,
        decay: 0.9,
      });
    },
    momentHandUp: (kit, out, when) => {
      tone(kit, out, when, { wave: 'sine', from: 147, to: 175, peak: 0.12, decay: 0.7 });
      return tone(kit, out, when + 0.12, {
        wave: 'sine',
        from: 220,
        to: 208,
        peak: 0.08,
        decay: 0.7,
      });
    },
    momentHand: (kit, out, when) => {
      // Knuckles, one after another, and the water shutting over them.
      for (let i = 0; i < 4; i++) {
        tone(kit, out, when + i * 0.03, {
          wave: 'square',
          from: 420 - i * 50,
          peak: 0.05,
          decay: 0.03,
        });
      }
      tone(kit, out, when + 0.1, { wave: 'sine', from: 160, to: 60, peak: 0.26, decay: 0.3 });
      return hiss(kit, out, when + 0.1, {
        filter: 'lowpass',
        from: 1600,
        to: 300,
        peak: 0.2,
        decay: 0.4,
      });
    },
    momentShip: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 200,
        to: 700,
        peak: 0.22,
        attack: 0.8,
        decay: 1.6,
      });
      for (const [after, from] of [
        [0.3, 147],
        [0.9, 220],
        [1.5, 175],
      ] as const) {
        tone(kit, out, when + after, { wave: 'triangle', from, peak: 0.13, decay: 1.2 });
      }
      // A ship's bell, twice.
      tone(kit, out, when + 1.2, { wave: 'sine', from: 988, peak: 0.08, decay: 1.4 });
      return tone(kit, out, when + 1.55, { wave: 'sine', from: 988, peak: 0.08, decay: 1.6 });
    },
  };
}
