import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds of insides: doors, a lift, and what is heard now and then in a room. */
export const INSIDE_EFFECTS = [
  'latch',
  'rattle',
  'crawl',
  'cupLift',
  'drip',
  'crockery',
  'kilnTick',
  'tackHammer',
  'squeak',
  'heartBeat',
  'deepDrop',
  'marrowNote',
  'bellHum',
  'mumble',
  'farTown',
  'tinyAnvil',
  'coinDrop',
  'clockTick',
  'lampCatch',
  'lampOut',
  'lampLow',
  'turnPage',
  'doorKnock',
] as const;
export type InsideEffect = (typeof INSIDE_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function insideRecipes(tone: Tone, hiss: Hiss): Record<InsideEffect, Recipe> {
  const knock = (kit: Kit, out: AudioNode, when: number, pitch: number, peak: number): number => {
    hiss(kit, out, when, { filter: 'bandpass', from: pitch * 6, q: 2, peak, decay: 0.03 });
    return tone(kit, out, when, { from: pitch, to: pitch * 0.7, peak, decay: 0.08 });
  };
  return {
    // A latch lifted, a hinge, and the door against its frame.
    latch: (kit, out, when) => {
      knock(kit, out, when, 420, 0.12);
      tone(kit, out, when + 0.08, {
        wave: 'triangle',
        from: 210,
        to: 290,
        glide: 0.2,
        peak: 0.05,
        attack: 0.05,
        decay: 0.18,
      });
      return knock(kit, out, when + 0.4, 150, 0.2);
    },
    // Knuckles on a front door, once.
    doorKnock: (kit, out, when) => {
      knock(kit, out, when, 230, 0.2);
      return knock(kit, out, when + 0.012, 150, 0.12);
    },
    // The same, and it does not give.
    rattle: (kit, out, when) => {
      knock(kit, out, when, 260, 0.16);
      knock(kit, out, when + 0.11, 240, 0.14);
      return knock(kit, out, when + 0.21, 190, 0.18);
    },
    // A great bell a long way down, not struck, only leaned upon.
    bellHum: (kit, out, when) => {
      tone(kit, out, when, { from: 131, to: 129, peak: 0.05, attack: 0.9, decay: 2.6 });
      return tone(kit, out, when + 0.2, { from: 197, to: 196, peak: 0.022, attack: 1, decay: 2 });
    },
    // Somebody very large says something without waking up.
    mumble: (kit, out, when) => {
      let end = when;
      for (const [at, from, to] of [
        [0, 82, 74],
        [0.34, 92, 70],
        [0.8, 78, 55],
      ] as const) {
        end = tone(kit, out, when + at, {
          wave: 'triangle',
          from,
          to,
          glide: 0.3,
          peak: 0.22,
          attack: 0.06,
          decay: 0.4,
        });
        hiss(kit, out, when + at, { filter: 'lowpass', from: 300, to: 140, peak: 0.1, decay: 0.3 });
      }
      return end;
    },
    // The town, as an ear has it: a hammer and somebody calling, a long way off.
    farTown: (kit, out, when) => {
      for (const at of [0, 0.42]) {
        tone(kit, out, when + at, { from: 880, to: 860, peak: 0.018, attack: 0.01, decay: 0.3 });
      }
      return tone(kit, out, when + 0.9, { from: 330, to: 294, glide: 0.2, peak: 0.02, decay: 0.4 });
    },
    // The smallest hammer on the smallest anvil.
    tinyAnvil: (kit, out, when) => {
      tone(kit, out, when, { from: 2093, to: 2080, peak: 0.03, decay: 0.35 });
      return tone(kit, out, when + 0.16, { from: 1568, to: 1560, peak: 0.022, decay: 0.4 });
    },
    // One coin on a heap of them.
    coinDrop: (kit, out, when) => {
      tone(kit, out, when, { from: 2637, to: 2600, peak: 0.03, decay: 0.12 });
      tone(kit, out, when + 0.07, { from: 3136, to: 3100, peak: 0.024, decay: 0.14 });
      return hiss(kit, out, when + 0.1, { filter: 'highpass', from: 5000, peak: 0.02, decay: 0.1 });
    },
    // Cloth and knees over wet stone.
    crawl: (kit, out, when) => {
      let end = when;
      for (let i = 0; i < 4; i++) {
        end = hiss(kit, out, when + i * 0.15, {
          filter: 'lowpass',
          from: 900 + (i % 2) * 500,
          to: 300,
          peak: 0.16,
          attack: 0.03,
          decay: 0.12,
        });
      }
      return end;
    },
    // A chain running over a wheel, and a cup that swings.
    cupLift: (kit, out, when) => {
      for (let i = 0; i < 9; i++) knock(kit, out, when + i * 0.09, 520 + (i % 2) * 90, 0.08);
      tone(kit, out, when + 0.5, { from: 988, peak: 0.07, attack: 0.004, decay: 0.7 });
      return tone(kit, out, when + 0.82, { from: 1319, peak: 0.05, attack: 0.004, decay: 0.7 });
    },
    // One drop, from high up into deep water, and its echo.
    drip: (kit, out, when) => {
      const pitch = 700 + Math.random() * 420;
      tone(kit, out, when, { from: pitch, to: pitch * 1.9, glide: 0.05, peak: 0.13, decay: 0.09 });
      return tone(kit, out, when + 0.21, {
        from: pitch,
        to: pitch * 1.9,
        glide: 0.05,
        peak: 0.04,
        decay: 0.12,
      });
    },
    // Plates that settle against each other.
    crockery: (kit, out, when) => {
      let end = when;
      for (const [after, pitch, peak] of [
        [0, 1870, 0.06],
        [0.09, 2210, 0.045],
        [0.26, 1660, 0.05],
      ] as const) {
        tone(kit, out, when + after, { from: pitch, peak, attack: 0.002, decay: 0.32 });
        end = tone(kit, out, when + after, { from: pitch * 2.7, peak: peak * 0.4, decay: 0.12 });
      }
      return end;
    },
    // Two knocks of a slow old clock.
    clockTick: (kit, out, when) => {
      knock(kit, out, when, 520, 0.05);
      return knock(kit, out, when + 0.62, 430, 0.045);
    },
    // A wick taking: a soft puff, and a warm note that comes up under it.
    lampCatch: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'lowpass', from: 900, to: 300, peak: 0.16, decay: 0.22 });
      tone(kit, out, when + 0.05, {
        wave: 'triangle',
        from: 392,
        peak: 0.06,
        attack: 0.03,
        decay: 0.3,
      });
      return tone(kit, out, when + 0.13, {
        wave: 'triangle',
        from: 587,
        peak: 0.055,
        attack: 0.03,
        decay: 0.42,
      });
    },
    lampOut: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 2400,
        to: 700,
        q: 0.8,
        peak: 0.1,
        decay: 0.34,
      });
      return tone(kit, out, when + 0.04, {
        wave: 'triangle',
        from: 330,
        to: 220,
        peak: 0.05,
        decay: 0.3,
      });
    },
    // It gutters.
    lampLow: (kit, out, when) => {
      for (const at of [0, 0.12, 0.2]) {
        hiss(kit, out, when + at, {
          filter: 'bandpass',
          from: 1500,
          q: 1.2,
          peak: 0.09,
          decay: 0.05,
        });
      }
      return when + 0.3;
    },
    // Clay and brick giving a little in the heat.
    kilnTick: (kit, out, when) => {
      const pitch = 900 + Math.random() * 500;
      knock(kit, out, when, pitch * 0.4, 0.09);
      return tone(kit, out, when + 0.07, { from: pitch, peak: 0.04, attack: 0.002, decay: 0.14 });
    },
    // Three small nails into a sole, and a look at it.
    tackHammer: (kit, out, when) => {
      knock(kit, out, when, 640, 0.09);
      knock(kit, out, when + 0.17, 700, 0.1);
      return knock(kit, out, when + 0.34, 610, 0.13);
    },
    // Somebody very small, who had not heard you come in.
    squeak: (kit, out, when) => {
      tone(kit, out, when, { from: 2300, to: 3100, glide: 0.05, peak: 0.04, decay: 0.07 });
      return tone(kit, out, when + 0.13, {
        from: 2700,
        to: 3400,
        glide: 0.04,
        peak: 0.03,
        decay: 0.06,
      });
    },
    // One large sheet of paper, taken by its corner and laid over.
    turnPage: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 2600,
        to: 1100,
        peak: 0.12,
        attack: 0.09,
        decay: 0.2,
      });
      return hiss(kit, out, when + 0.26, {
        filter: 'lowpass',
        from: 1500,
        to: 400,
        peak: 0.16,
        attack: 0.02,
        decay: 0.12,
      });
    },
    // One beat, in two halves, from something as large as a cart.
    heartBeat: (kit, out, when) => {
      tone(kit, out, when, {
        from: 92,
        to: 48,
        glide: 0.12,
        peak: 0.34,
        attack: 0.012,
        decay: 0.26,
      });
      tone(kit, out, when, { from: 184, to: 96, glide: 0.1, peak: 0.07, decay: 0.12 });
      return tone(kit, out, when + 0.27, {
        from: 76,
        to: 42,
        glide: 0.14,
        peak: 0.24,
        attack: 0.012,
        decay: 0.34,
      });
    },
    // A drop into a well with no bottom, which goes on being heard.
    deepDrop: (kit, out, when) => {
      let end = when;
      for (let i = 0; i < 5; i++) {
        end = tone(kit, out, when + i * 0.34, {
          from: 520 - i * 24,
          to: 940 - i * 60,
          glide: 0.06,
          peak: 0.12 * 0.52 ** i,
          decay: 0.16 + i * 0.05,
        });
      }
      return end;
    },
    // A cell of the marrow, hummed: each has its own note, the lowest on the left.
    marrowNote: (kit, out, when, { note = 0 }) => {
      const pitch = 196 * ([1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2][note] ?? 1);
      tone(kit, out, when, { from: pitch, peak: 0.17, attack: 0.05, decay: 0.75 });
      tone(kit, out, when, { from: pitch * 2.01, peak: 0.05, attack: 0.08, decay: 0.55 });
      return tone(kit, out, when, { from: pitch * 3, peak: 0.022, attack: 0.03, decay: 0.4 });
    },
  };
}
