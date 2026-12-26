import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds of Old Daylight: a quiet camp, a long quiet island, and what is larger than a house in it. */
export const DAYLIGHT_EFFECTS = [
  'kettleSings',
  'canvasFlaps',
  'lightHums',
  'fernDrips',
  'ledgeWind',
  'nestChirps',
  'stoneTicks',
  'tarBubbles',
  'beastStep',
  'beastBows',
  'ringDraws',
  'ringBreathes',
  'lightSinks',
  'lightRises',
  'tarRubs',
  'tarClean',
] as const;
export type DaylightEffect = (typeof DAYLIGHT_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function daylightRecipes(tone: Tone, hiss: Hiss): Record<DaylightEffect, Recipe> {
  /** Many slow low notes a little apart, as a great chest has them. */
  const chord = (
    kit: Kit,
    out: AudioNode,
    when: number,
    notes: readonly number[],
    {
      peak,
      attack,
      decay,
      bends = 1,
    }: { peak: number; attack: number; decay: number; bends?: number },
  ): number => {
    let end = when;
    notes.forEach((note, i) => {
      end = Math.max(
        end,
        tone(kit, out, when + i * 0.07, {
          wave: 'triangle',
          from: note,
          to: note * bends,
          glide: attack + decay * 0.6,
          peak: peak / (1 + i * 0.4),
          attack,
          decay,
        }),
      );
    });
    return end;
  };
  return {
    // A kettle that has been told not to: it only just hums.
    kettleSings: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'highpass', from: 3800, peak: 0.02, attack: 0.5, decay: 0.9 });
      return tone(kit, out, when, {
        from: 1480,
        to: 1660,
        glide: 1,
        peak: 0.022,
        attack: 0.6,
        decay: 0.8,
      });
    },
    canvasFlaps: (kit, out, when) => {
      let end = when;
      for (const after of [0, 0.13, 0.34])
        end = hiss(kit, out, when + after, {
          filter: 'lowpass',
          from: 620,
          to: 240,
          glide: 0.1,
          peak: 0.13,
          attack: 0.012,
          decay: 0.1,
        });
      return end;
    },
    // The lake: a glass that somebody goes round with a finger, far down.
    lightHums: (kit, out, when) =>
      chord(kit, out, when, [220, 330.6, 441.5, 554], { peak: 0.05, attack: 1.3, decay: 2.6 }),
    fernDrips: (kit, out, when) => {
      const pitch = 620 + Math.random() * 380;
      tone(kit, out, when + 0.16, {
        from: pitch * 0.8,
        to: pitch * 1.3,
        glide: 0.05,
        peak: 0.03,
        attack: 0.002,
        decay: 0.07,
      });
      return tone(kit, out, when, {
        from: pitch,
        to: pitch * 1.8,
        glide: 0.06,
        peak: 0.06,
        attack: 0.002,
        decay: 0.09,
      });
    },
    ledgeWind: (kit, out, when) =>
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 260,
        to: 620,
        glide: 1.6,
        q: 1.2,
        peak: 0.12,
        attack: 1.1,
        decay: 1.6,
      }),
    // Something small under something large, and content.
    nestChirps: (kit, out, when) => {
      let end = when;
      for (let i = 0; i < 4; i++) {
        const at = when + i * 0.15 + (i > 1 ? 0.2 : 0);
        end = tone(kit, out, at, {
          from: 1180 + (i % 2) * 240,
          to: 1620,
          glide: 0.07,
          peak: 0.045,
          attack: 0.01,
          decay: 0.09,
        });
      }
      return end;
    },
    // Stone that cools: two ticks, a long way apart.
    stoneTicks: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 2600,
        q: 5,
        peak: 0.12,
        attack: 0.001,
        decay: 0.03,
      });
      return hiss(kit, out, when + 0.42, {
        filter: 'bandpass',
        from: 1900,
        q: 6,
        peak: 0.08,
        attack: 0.001,
        decay: 0.04,
      });
    },
    tarBubbles: (kit, out, when) => {
      tone(kit, out, when, { from: 84, to: 150, glide: 0.24, peak: 0.2, attack: 0.05, decay: 0.2 });
      return hiss(kit, out, when + 0.24, {
        filter: 'lowpass',
        from: 480,
        peak: 0.12,
        attack: 0.004,
        decay: 0.09,
      });
    },
    // A foot as broad as a table, put down with care.
    beastStep: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 210,
        to: 80,
        glide: 0.2,
        peak: 0.42,
        attack: 0.02,
        decay: 0.24,
      });
      return tone(kit, out, when, {
        from: 58,
        to: 34,
        glide: 0.24,
        peak: 0.46,
        attack: 0.012,
        decay: 0.32,
      });
    },
    beastBows: (kit, out, when) => {
      hiss(kit, out, when + 0.4, {
        filter: 'lowpass',
        from: 420,
        to: 160,
        glide: 1.2,
        peak: 0.12,
        attack: 0.5,
        decay: 1,
      });
      return chord(kit, out, when, [92, 138, 185], {
        peak: 0.16,
        attack: 0.7,
        decay: 1.5,
        bends: 0.84,
      });
    },
    // Twelve of them draw in, and twelve let go.
    ringDraws: (kit, out, when) => {
      chord(kit, out, when, [65, 98], { peak: 0.1, attack: 2.4, decay: 1, bends: 1.12 });
      return hiss(kit, out, when, {
        filter: 'bandpass',
        from: 240,
        to: 900,
        glide: 3.2,
        q: 0.8,
        peak: 0.13,
        attack: 2.8,
        decay: 0.7,
      });
    },
    ringBreathes: (kit, out, when) => {
      chord(kit, out, when, [98, 147, 196], { peak: 0.13, attack: 0.5, decay: 3, bends: 0.8 });
      return hiss(kit, out, when, {
        filter: 'lowpass',
        from: 1100,
        to: 240,
        glide: 3,
        peak: 0.26,
        attack: 0.5,
        decay: 3.1,
      });
    },
    lightSinks: (kit, out, when) =>
      chord(kit, out, when, [440, 330, 220, 147], {
        peak: 0.08,
        attack: 0.8,
        decay: 3.4,
        bends: 0.5,
      }),
    lightRises: (kit, out, when) => {
      [220, 277, 330, 440, 554, 660].forEach((note, i) => {
        tone(kit, out, when + i * 0.34, { from: note, peak: 0.07, attack: 0.3, decay: 2.2 });
      });
      return chord(kit, out, when + 0.4, [110, 165, 220], { peak: 0.12, attack: 1.4, decay: 3.4 });
    },
    tarRubs: (kit, out, when) =>
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 700,
        to: 420,
        glide: 0.08,
        q: 1.4,
        peak: 0.07,
        attack: 0.01,
        decay: 0.08,
      }),
    tarClean: (kit, out, when) => {
      tone(kit, out, when, { from: 660, peak: 0.1, attack: 0.004, decay: 0.5 });
      return tone(kit, out, when + 0.13, { from: 990, peak: 0.1, attack: 0.004, decay: 0.8 });
    },
  };
}
