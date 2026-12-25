import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds of the Godsdeep: ropes over a long way down, and somebody very large asleep. */
export const GODSDEEP_EFFECTS = [
  'ropesHum',
  'sleeperBreathes',
  'clawsTick',
  'lineSinks',
  'markPasses',
  'lightAnswers',
  'draughtBlows',
  'rowSnores',
  'rowHushes',
  'rowHeard',
] as const;
export type GodsdeepEffect = (typeof GODSDEEP_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function godsdeepRecipes(tone: Tone, hiss: Hiss): Record<GodsdeepEffect, Recipe> {
  return {
    // Three long ropes in a current: low, slow, and never quite together.
    ropesHum: (kit, out, when, { size = 1 }) => {
      let end = when;
      for (const [i, pitch] of [73, 110, 147].entries()) {
        end = tone(kit, out, when + i * 0.35, {
          wave: 'triangle',
          from: pitch * 0.985,
          to: pitch,
          glide: 1.2,
          peak: 0.04 * size,
          attack: 0.9,
          decay: 2.6,
        });
      }
      return end;
    },
    // In, a rest, and out for longer.
    sleeperBreathes: (kit, out, when, { size = 1 }) => {
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 170,
        to: 420,
        glide: 1.8,
        peak: 0.11 * size,
        attack: 1.5,
        decay: 0.5,
      });
      return hiss(kit, out, when + 2.5, {
        filter: 'lowpass',
        from: 400,
        to: 120,
        glide: 2.6,
        peak: 0.13 * size,
        attack: 0.5,
        decay: 2.6,
      });
    },
    // Cold air, under the edge of something heavy.
    draughtBlows: (kit, out, when, { size = 1 }) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 420,
        to: 900,
        glide: 1.4,
        peak: 0.08 * size,
        attack: 0.7,
        decay: 1.6,
      });
      return tone(kit, out, when + 0.4, {
        wave: 'triangle',
        from: 330,
        to: 262,
        glide: 1.6,
        peak: 0.02 * size,
        attack: 0.6,
        decay: 1.5,
      });
    },
    // Seven at once, and each at its own length: about as long as they snore.
    rowSnores: (kit, out, when) => {
      let end = when;
      for (const [i, pitch] of [58, 74, 66, 88, 52].entries()) {
        end = Math.max(
          end,
          tone(kit, out, when + i * 0.13, {
            wave: 'sawtooth',
            from: pitch,
            to: pitch * 1.35,
            glide: 1.7,
            peak: 0.022,
            attack: 1.1,
            decay: 0.7,
          }),
          hiss(kit, out, when + 2.2 + i * 0.13, {
            filter: 'lowpass',
            from: 520 + i * 40,
            to: 170,
            glide: 1.4,
            peak: 0.035,
            attack: 0.3,
            decay: 1.4,
          }),
        );
      }
      return end;
    },
    // They stop, all of them. One hears it.
    rowHushes: (kit, out, when) =>
      tone(kit, out, when, { from: 392, to: 294, glide: 0.18, peak: 0.05, decay: 0.5 }),
    rowHeard: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 900,
        to: 160,
        glide: 1.2,
        peak: 0.16,
        attack: 0.12,
        decay: 1.4,
      });
      return tone(kit, out, when, {
        wave: 'triangle',
        from: 150,
        to: 82,
        glide: 0.9,
        peak: 0.08,
        attack: 0.1,
        decay: 1,
      });
    },
    // Eight legs on a wooden floor.
    clawsTick: (kit, out, when, { size = 1 }) => {
      let end = when;
      for (const [i, at] of [0, 0.07, 0.15, 0.2, 0.34, 0.4].entries()) {
        end = tone(kit, out, when + at, {
          wave: 'square',
          from: 1500 + (i % 3) * 260,
          to: 700,
          glide: 0.02,
          peak: 0.018 * size,
          decay: 0.04,
        });
      }
      return end;
    },
    // Line off the reel, and the lead under.
    lineSinks: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'highpass',
        from: 2600,
        to: 1700,
        glide: 0.4,
        peak: 0.05,
        attack: 0.05,
        decay: 0.5,
      });
      return tone(kit, out, when + 0.05, {
        from: 240,
        to: 90,
        glide: 0.3,
        peak: 0.12,
        decay: 0.4,
      });
    },
    // A knot in the line goes through the hand: lower for each mark.
    markPasses: (kit, out, when, { size = 1 }) =>
      tone(kit, out, when, {
        wave: 'triangle',
        from: 620 / size,
        to: 560 / size,
        glide: 0.08,
        peak: 0.1,
        decay: 0.28,
      }),
    // Somebody else's lamp, and it is glad.
    lightAnswers: (kit, out, when) => {
      tone(kit, out, when, { from: 784, peak: 0.05, attack: 0.05, decay: 0.7 });
      return tone(kit, out, when + 0.28, { from: 1175, peak: 0.045, attack: 0.05, decay: 1.2 });
    },
  };
}
