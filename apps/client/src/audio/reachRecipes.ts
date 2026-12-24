import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds of Frostspire Reach: ice that sings, bones in the wind, snow on the move, and work with a saw. */
export const REACH_EFFECTS = [
  'creak',
  'iceSings',
  'iceRub',
  'iceSaw',
  'iceSkins',
  'boneChime',
  'marrowHum',
  'skyDrop',
  'snowWakes',
  'snowGoes',
  'gust',
  'lanternLit',
  'thaws',
] as const;
export type ReachEffect = (typeof REACH_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function reachRecipes(tone: Tone, hiss: Hiss): Record<ReachEffect, Recipe> {
  /** A small glassy note with its overtone. */
  const glass = (
    kit: Kit,
    out: AudioNode,
    when: number,
    pitch: number,
    peak: number,
    long = 0.7,
  ) => {
    tone(kit, out, when, {
      from: pitch * 2.76,
      peak: peak * 0.3,
      attack: 0.002,
      decay: long * 0.4,
    });
    return tone(kit, out, when, { from: pitch, peak, attack: 0.002, decay: long });
  };
  return {
    // Leather, or a great weight of snow, that shifts and settles.
    creak: (kit, out, when) => {
      let end = when;
      for (let i = 0; i < 4; i++) {
        end = tone(kit, out, when + i * 0.13, {
          wave: 'triangle',
          from: 92 + i * 9,
          to: 78 + i * 12,
          glide: 0.1,
          peak: 0.1 - i * 0.015,
          attack: 0.02,
          decay: 0.12,
        });
      }
      return (
        hiss(kit, out, when + 0.5, {
          filter: 'lowpass',
          from: 420,
          to: 160,
          peak: 0.05,
          attack: 0.05,
          decay: 0.3,
        }) || end
      );
    },
    // A lake calling to itself: one falling note, and the same again from the other side.
    iceSings: (kit, out, when, { size = 1 }) => {
      const sings = (at: number, from: number, peak: number) =>
        tone(kit, out, at, { from, to: from * 0.34, glide: 0.55, peak, attack: 0.004, decay: 0.7 });
      sings(when, 1250, 0.05 + size * 0.02);
      sings(when + 0.05, 1890, 0.02);
      return sings(when + 0.62, 980, 0.03 + size * 0.012);
    },
    // A sleeve over snow on ice.
    iceRub: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 1500,
        to: 2600,
        glide: 0.16,
        q: 0.8,
        peak: 0.07,
        attack: 0.05,
        decay: 0.12,
      });
      return hiss(kit, out, when + 0.2, {
        filter: 'bandpass',
        from: 2400,
        to: 1300,
        glide: 0.16,
        q: 0.8,
        peak: 0.06,
        attack: 0.05,
        decay: 0.12,
      });
    },
    // There, and back, and there.
    iceSaw: (kit, out, when) => {
      let end = when;
      for (let i = 0; i < 3; i++) {
        end = hiss(kit, out, when + i * 0.24, {
          filter: 'bandpass',
          from: i % 2 ? 1900 : 1250,
          to: i % 2 ? 1300 : 2000,
          glide: 0.18,
          q: 2.5,
          peak: 0.14,
          attack: 0.03,
          decay: 0.17,
        });
        tone(kit, out, when + i * 0.24, {
          wave: 'triangle',
          from: 190,
          to: 170,
          peak: 0.03,
          attack: 0.03,
          decay: 0.15,
        });
      }
      return end;
    },
    // Water closing over: three thin notes, each a little higher.
    iceSkins: (kit, out, when) => {
      glass(kit, out, when, 1320, 0.05, 0.3);
      glass(kit, out, when + 0.1, 1760, 0.045, 0.3);
      return glass(kit, out, when + 0.2, 2349, 0.05, 0.5);
    },
    // Finger bones on strings.
    boneChime: (kit, out, when) => {
      let end = when;
      for (const [at, pitch] of [
        [0, 640],
        [0.09, 860],
        [0.23, 720],
        [0.31, 960],
      ] as const) {
        hiss(kit, out, when + at, {
          filter: 'bandpass',
          from: pitch * 3,
          q: 5,
          peak: 0.05,
          decay: 0.02,
        });
        end = tone(kit, out, when + at, {
          wave: 'triangle',
          from: pitch,
          to: pitch * 0.96,
          peak: 0.055,
          attack: 0.001,
          decay: 0.09,
        });
      }
      return end;
    },
    // Low, and a fifth over it: what is in the bone.
    marrowHum: (kit, out, when) => {
      tone(kit, out, when, { from: 110, to: 116, glide: 1.4, peak: 0.07, attack: 0.5, decay: 1.2 });
      tone(kit, out, when + 0.1, {
        from: 330,
        to: 348,
        glide: 1.4,
        peak: 0.02,
        attack: 0.6,
        decay: 1,
      });
      return tone(kit, out, when + 0.05, {
        from: 165,
        to: 174,
        glide: 1.4,
        peak: 0.04,
        attack: 0.5,
        decay: 1.2,
      });
    },
    // A drop out of the sky into the palm.
    skyDrop: (kit, out, when) => {
      glass(kit, out, when, 1568, 0.05, 0.9);
      return glass(kit, out, when + 0.17, 2093, 0.03, 1.1);
    },
    // A quarter of a minute before the slide: something large turning over.
    snowWakes: (kit, out, when) => {
      tone(kit, out, when, { from: 46, to: 62, glide: 1.2, peak: 0.24, attack: 0.4, decay: 1 });
      hiss(kit, out, when + 0.2, {
        filter: 'lowpass',
        from: 160,
        to: 300,
        glide: 1,
        peak: 0.14,
        attack: 0.5,
        decay: 0.8,
      });
      return glass(kit, out, when + 1.2, 523, 0.06, 0.8);
    },
    // The snow going by.
    snowGoes: (kit, out, when, { size = 1 }) => {
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 300,
        to: 900,
        glide: 0.9,
        peak: 0.16 + size * 0.05,
        attack: 0.4,
        decay: 1.3,
      });
      hiss(kit, out, when + 0.3, {
        filter: 'bandpass',
        from: 700,
        to: 420,
        glide: 1.2,
        q: 0.7,
        peak: 0.09,
        attack: 0.3,
        decay: 1.2,
      });
      return tone(kit, out, when, {
        from: 58,
        to: 44,
        glide: 1.6,
        peak: 0.16,
        attack: 0.3,
        decay: 1.6,
      });
    },
    // One breath of a blizzard, and then quiet.
    gust: (kit, out, when) =>
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 420,
        to: 760,
        glide: 0.8,
        q: 1.4,
        peak: 0.1,
        attack: 0.6,
        decay: 1.1,
      }),
    // A wick the size of a mast, and then the sky.
    lanternLit: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 500,
        to: 2400,
        glide: 0.4,
        peak: 0.2,
        attack: 0.05,
        decay: 0.6,
      });
      let end = when;
      for (const [i, pitch] of [392, 494, 587, 784, 988].entries()) {
        end = glass(kit, out, when + 0.4 + i * 0.16, pitch, 0.08, 1.4);
      }
      return end;
    },
    // Ice letting go: ticks, faster and faster, and a drip.
    thaws: (kit, out, when) => {
      let at = when;
      for (let i = 0; i < 6; i++) {
        hiss(kit, out, at, {
          filter: 'bandpass',
          from: 2600 - i * 160,
          q: 5,
          peak: 0.08,
          decay: 0.03,
        });
        at += 0.16 - i * 0.018;
      }
      return tone(kit, out, at, {
        from: 620,
        to: 1100,
        glide: 0.06,
        peak: 0.1,
        attack: 0.002,
        decay: 0.09,
      });
    },
  };
}
