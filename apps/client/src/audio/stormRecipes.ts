import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds of the Stormcrown Isles: waves that one can count, and what is made of metal or glass and has been hit. */
export const STORM_EFFECTS = [
  'crownRings',
  'waveCounts',
  'waveSixth',
  'waveBreaks',
  'glassSings',
] as const;
export type StormEffect = (typeof STORM_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function stormRecipes(tone: Tone, hiss: Hiss): Record<StormEffect, Recipe> {
  /** A wave far down: it comes, and goes back over stones. */
  const wash = (kit: Kit, out: AudioNode, when: number, peak: number) => {
    hiss(kit, out, when, {
      filter: 'lowpass',
      from: 380,
      to: 900,
      glide: 0.5,
      peak,
      attack: 0.4,
      decay: 0.5,
    });
    return hiss(kit, out, when + 0.6, {
      filter: 'bandpass',
      from: 1400,
      to: 700,
      glide: 0.7,
      q: 0.6,
      peak: peak * 0.45,
      attack: 0.15,
      decay: 0.8,
    });
  };
  return {
    // Gold that thick has a low voice, and is a little out of tune with itself.
    crownRings: (kit, out, when, { size = 1 }) => {
      let end = when;
      for (const [pitch, share, decay] of [
        [196, 1, 2.4],
        [198.4, 0.6, 2.4],
        [466, 0.4, 1.3],
        [702, 0.2, 0.7],
      ] as const) {
        end = Math.max(
          end,
          tone(kit, out, when, {
            wave: 'triangle',
            from: pitch,
            peak: 0.07 * share * size,
            attack: 0.004,
            decay,
          }),
        );
      }
      return end;
    },
    waveCounts: (kit, out, when) => wash(kit, out, when, 0.045),
    // The sixth draws the sea back, so that one hears what is coming.
    waveSixth: (kit, out, when) => {
      wash(kit, out, when, 0.06);
      return hiss(kit, out, when + 1.3, {
        filter: 'bandpass',
        from: 900,
        to: 260,
        glide: 1.6,
        q: 0.8,
        peak: 0.05,
        attack: 0.5,
        decay: 1.4,
      });
    },
    waveBreaks: (kit, out, when) => {
      tone(kit, out, when, {
        wave: 'triangle',
        from: 70,
        to: 40,
        glide: 1,
        peak: 0.2,
        attack: 0.15,
        decay: 1.4,
      });
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 500,
        to: 2200,
        glide: 0.8,
        peak: 0.17,
        attack: 0.6,
        decay: 1.4,
      });
      return hiss(kit, out, when + 1.6, {
        filter: 'highpass',
        from: 1500,
        to: 2600,
        glide: 1.6,
        peak: 0.05,
        attack: 0.3,
        decay: 1.7,
      });
    },
    // A finger round the rim of a glass, and with more behind it all the glasses at once.
    glassSings: (kit, out, when, { size = 1 }) => {
      let end = when;
      (size > 1 ? [1320, 1760, 2217, 2637] : [1760]).forEach((pitch, i) => {
        end = tone(kit, out, when + i * 0.05, {
          from: pitch,
          to: pitch * 1.006,
          glide: 0.4,
          peak: 0.022 * size,
          attack: size > 1 ? 0.004 : 0.12,
          decay: 0.9,
        });
      });
      return end;
    },
  };
}
