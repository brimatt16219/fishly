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
  'jugPours',
  'basinTurns',
  'treesTut',
  'stoneRings',
  'stoneDull',
  'ventSighs',
  'threadTips',
  'rootCreaks',
  'wheelTurns',
  'rainBack',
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
    // A jug goes over: it creaks, and all of it leaves at once.
    jugPours: (kit, out, when, { size = 1 }) => {
      tone(kit, out, when, {
        wave: 'triangle',
        from: 150,
        to: 96,
        glide: 0.25,
        peak: 0.07,
        attack: 0.03,
        decay: 0.25,
      });
      plop(kit, out, when + 0.24, 180, 0.13);
      return hiss(kit, out, when + 0.22, {
        filter: 'lowpass',
        from: 700,
        to: 2100,
        glide: 1.1,
        peak: 0.06 + 0.03 * size,
        attack: 0.12,
        decay: 0.9 + 0.25 * size,
      });
    },
    // It has come down in the Basin, and the water there is another one: four notes that go up, one to a shelf.
    basinTurns: (kit, out, when, { size = 1 }) => {
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 1600,
        to: 400,
        glide: 0.7,
        peak: 0.08 + 0.03 * size,
        attack: 0.01,
        decay: 0.8,
      });
      let end = when;
      [262, 330, 392, 523].forEach((pitch, i) => {
        end = tone(kit, out, when + 0.1 + i * 0.11, {
          wave: 'triangle',
          from: pitch,
          peak: 0.05 + 0.012 * size,
          attack: 0.008,
          decay: 0.45,
        });
      });
      return end;
    },
    // Somebody very old, breathing out through the nose.
    treesTut: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'highpass',
        from: 2400,
        peak: 0.03,
        attack: 0.002,
        decay: 0.03,
      });
      return hiss(kit, out, when + 0.22, {
        filter: 'bandpass',
        from: 420,
        to: 210,
        glide: 0.8,
        q: 1.4,
        peak: 0.06,
        attack: 0.18,
        decay: 0.7,
      });
    },
    // A drop on a stone that rings: thin, clear, and heard by everybody it should not be.
    stoneRings: (kit, out, when) => {
      tone(kit, out, when, { from: 1244, peak: 0.09, attack: 0.001, decay: 0.7 });
      return tone(kit, out, when, { from: 1865, peak: 0.035, attack: 0.001, decay: 0.45 });
    },
    // And on one that does not. For things that come right one after another it climbs by `note`.
    stoneDull: (kit, out, when, { note = 0 }) =>
      plop(kit, out, when, 190 * 1.122 ** (note * 2), note > 0 ? 0.13 : 0.05),
    ventSighs: (kit, out, when) =>
      hiss(kit, out, when, {
        filter: 'highpass',
        from: 1800,
        to: 3400,
        glide: 0.6,
        peak: 0.05,
        attack: 0.12,
        decay: 0.7,
      }),
    // A thread that goes over, and the one that hangs from it.
    threadTips: (kit, out, when) => {
      tone(kit, out, when, {
        from: 880,
        to: 660,
        glide: 0.12,
        peak: 0.05,
        attack: 0.004,
        decay: 0.2,
      });
      return tone(kit, out, when + 0.12, {
        from: 660,
        to: 740,
        glide: 0.12,
        peak: 0.04,
        attack: 0.004,
        decay: 0.24,
      });
    },
    rootCreaks: (kit, out, when) => {
      let end = when;
      for (let i = 0; i < 4; i++) {
        end = tone(kit, out, when + i * 0.13, {
          wave: 'sawtooth',
          from: 92 + ((i * 31) % 17),
          to: 80,
          glide: 0.08,
          peak: 0.018,
          attack: 0.01,
          decay: 0.09,
        });
      }
      return end;
    },
    // Stone on stone, a fifth of the way round.
    wheelTurns: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 260,
        to: 420,
        glide: 0.8,
        peak: 0.15,
        attack: 0.08,
        decay: 0.8,
      });
      return plop(kit, out, when + 0.9, 300, 0.12);
    },
    // One rain more: it comes in quietly, and then it has always been there.
    rainBack: (kit, out, when) => {
      const falls = hiss(kit, out, when, {
        filter: 'bandpass',
        from: 900,
        to: 2200,
        glide: 1.6,
        q: 0.6,
        peak: 0.07,
        attack: 0.8,
        decay: 1.4,
      });
      let end = when;
      [392, 494, 587, 784].forEach((pitch, i) => {
        end = tone(kit, out, when + 0.2 + i * 0.16, {
          wave: 'triangle',
          from: pitch,
          peak: 0.07,
          attack: 0.006,
          decay: 0.7,
        });
      });
      return Math.max(end, falls);
    },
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
