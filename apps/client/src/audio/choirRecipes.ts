import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds of the Sunken Choir: whatever sings, and the water that goes where it is told. */
export const CHOIR_EFFECTS = [
  'choirSings',
  'choirLow',
  'choirBreath',
  'waterMoves',
  'whirlHums',
  'whirlTakes',
  'buoyBell',
] as const;
export type ChoirEffect = (typeof CHOIR_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function choirRecipes(tone: Tone, hiss: Hiss): Record<ChoirEffect, Recipe> {
  /** A few people on one vowel: each note is two voices, a hair apart, that come in softly. */
  const voices = (
    kit: Kit,
    out: AudioNode,
    when: number,
    pitches: readonly number[],
    { peak, attack, decay }: { peak: number; attack: number; decay: number },
  ): number => {
    let end = when;
    pitches.forEach((pitch, i) => {
      const at = when + i * 0.09;
      for (const [apart, share] of [
        [0.997, 1],
        [1.004, 0.8],
      ] as const) {
        const one = { wave: 'triangle' as const, from: pitch * apart, attack, decay };
        end = Math.max(end, tone(kit, out, at, { ...one, peak: peak * share }));
      }
      // The vowel: a little of the third above, and no more.
      tone(kit, out, at, { from: pitch * 3, peak: peak * 0.12, attack, decay: decay * 0.6 });
    });
    return end;
  };
  return {
    // Four voices, one after the other, and the third of them a little under its note.
    choirSings: (kit, out, when, { size = 1 }) =>
      voices(kit, out, when, [523, 392, 326, 196], { peak: 0.045 * size, attack: 0.7, decay: 2.8 }),
    // The same from under a floor of water.
    choirLow: (kit, out, when, { size = 1 }) =>
      voices(kit, out, when, [131, 196, 163], { peak: 0.05 * size, attack: 0.9, decay: 2.6 }),
    // A whole city breathes in.
    choirBreath: (kit, out, when) =>
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 500,
        to: 2100,
        glide: 1.3,
        q: 0.7,
        peak: 0.12,
        attack: 1.1,
        decay: 0.35,
      }),
    // A pool goes over to the other side, and stone is heard under it.
    waterMoves: (kit, out, when) => {
      const end = hiss(kit, out, when, {
        filter: 'lowpass',
        from: 260,
        to: 900,
        glide: 2.4,
        peak: 0.2,
        attack: 1.2,
        decay: 2.2,
      });
      const low = { from: 62, to: 48, glide: 2.5, peak: 0.16, attack: 0.8, decay: 1.8 };
      return Math.max(end, tone(kit, out, when + 0.3, low));
    },
    // One note, going round.
    whirlHums: (kit, out, when, { size = 1 }) => {
      tone(kit, out, when, {
        wave: 'triangle',
        from: 98,
        to: 92,
        glide: 0.7,
        peak: 0.09 * size,
        attack: 0.18,
        decay: 0.8,
      });
      return hiss(kit, out, when, {
        filter: 'bandpass',
        from: 340,
        to: 620,
        glide: 0.7,
        q: 1.4,
        peak: 0.07 * size,
        attack: 0.3,
        decay: 0.5,
      });
    },
    // Round, and round, and under.
    whirlTakes: (kit, out, when) => {
      for (let i = 0; i < 4; i++) {
        hiss(kit, out, when + i * 0.75 - i * i * 0.05, {
          filter: 'bandpass',
          from: 900 - i * 170,
          to: 260,
          glide: 0.7,
          q: 1,
          peak: 0.16,
          attack: 0.2,
          decay: 0.55,
        });
      }
      const low = { from: 180, to: 44, glide: 3.4, peak: 0.2, attack: 0.5, decay: 3.2 };
      return tone(kit, out, when + 0.2, low);
    },
    // Rung by the water, whenever it goes by.
    buoyBell: (kit, out, when, { size = 1 }) => {
      let end = when;
      for (const [at, share] of [
        [0, 1],
        [0.46, 0.55],
      ] as const) {
        for (const [pitch, part, decay] of [
          [587, 1, 1.7],
          [1402, 0.35, 0.9],
          [2310, 0.14, 0.4],
        ] as const) {
          const peak = 0.06 * share * part * size;
          end = Math.max(end, tone(kit, out, when + at, { from: pitch, peak, decay }));
        }
      }
      return end;
    },
  };
}
