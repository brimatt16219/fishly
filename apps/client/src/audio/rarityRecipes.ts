import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/**
 * How rare a fish is, for the ear. At the bite each rarity from Rare up says its own word
 * over the splash, one more note than the last up to Mythic, and past it each a thing that
 * nothing else in the game sounds like. The same four have a longer one at the reveal.
 */

export const RARITY_EFFECTS = ['biteTold', 'wonder'] as const;
export type RarityEffect = (typeof RARITY_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

/** The rarities that have a sound, in order: `note` of an effect is the place in this list. */
export const TOLD_RARITIES = [
  'rare',
  'epic',
  'legendary',
  'mythic',
  'exotic',
  'prismatic',
  'secret',
  'divine',
] as const;
/** Which sound a rarity has, or nothing for one that is not told at the bite. */
export const toldNote = (rarity: string | undefined): number | undefined => {
  const at = (TOLD_RARITIES as readonly string[]).indexOf(rarity ?? '');
  return at < 0 ? undefined : at;
};

/** A rising figure for each up to Mythic, in hertz: D, then G major. */
const RISING: readonly (readonly number[])[] = [
  [587.33, 783.99],
  [587.33, 783.99, 987.77],
  [587.33, 783.99, 987.77, 1174.66],
  [392, 587.33, 783.99, 987.77, 1174.66, 1567.98],
];

export function rarityRecipes(tone: Tone, hiss: Hiss): Record<RarityEffect, Recipe> {
  /** Notes one after another, each held by a softer one an octave over it. */
  const run = (
    kit: Kit,
    out: AudioNode,
    when: number,
    pitches: readonly number[],
    gap: number,
    peak: number,
    decay: number,
    wave: OscillatorType = 'triangle',
  ): number => {
    let end = when;
    pitches.forEach((from, i) => {
      const at = when + i * gap;
      end = Math.max(end, tone(kit, out, at, { wave, from, peak, decay }));
      tone(kit, out, at, { from: from * 2, peak: peak * 0.3, decay: decay * 0.8 });
    });
    return end;
  };
  /** Several voices that come in softly together. */
  const chord = (
    kit: Kit,
    out: AudioNode,
    when: number,
    pitches: readonly number[],
    peak: number,
    attack: number,
    decay: number,
  ): number => {
    let end = when;
    for (const from of pitches) {
      end = Math.max(end, tone(kit, out, when, { from, peak, attack, decay }));
      tone(kit, out, when, { from: from * 1.004, peak: peak * 0.6, attack, decay });
    }
    return end;
  };

  /** Something very large going by underneath, and a note that sinks after it. */
  const dark = (kit: Kit, out: AudioNode, when: number, long: number): number => {
    tone(kit, out, when, { from: 92, to: 41, glide: long, peak: 0.42, attack: 0.03, decay: long });
    hiss(kit, out, when, {
      filter: 'lowpass',
      from: 700,
      to: 90,
      peak: 0.3,
      attack: 0.05,
      decay: long * 0.9,
    });
    return run(kit, out, when + 0.08, [622.25, 466.16, 311.13], 0.13, 0.13, 0.45, 'sine');
  };
  /** All the notes there are, as quick as light through glass. */
  const rainbow = (kit: Kit, out: AudioNode, when: number, gap: number): number => {
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98];
    scale.forEach((from, i) => {
      tone(kit, out, when + i * gap, { from: from * 2, peak: 0.06, decay: 0.5 });
    });
    return run(kit, out, when, scale, gap, 0.13, 0.34);
  };
  /** Somebody breathes out behind you, and two bells far off do not agree. */
  const hidden = (kit: Kit, out: AudioNode, when: number, long: number): number => {
    hiss(kit, out, when, {
      filter: 'bandpass',
      from: 900,
      to: 2600,
      q: 3,
      peak: 0.34,
      attack: long * 0.45,
      decay: long * 0.3,
    });
    let end = when;
    for (const [after, from] of [
      [long * 0.5, 1108.73],
      [long * 0.72, 783.99],
    ] as const) {
      tone(kit, out, when + after, { from: from * 2.76, peak: 0.03, decay: 0.3 });
      end = tone(kit, out, when + after, { from, peak: 0.16, attack: 0.004, decay: 0.8 });
    }
    return end;
  };
  /** The lid of the sky, opened a little. */
  const heaven = (kit: Kit, out: AudioNode, when: number, long: number): number => {
    chord(kit, out, when, [261.63, 392, 523.25, 659.25], 0.075, long * 0.3, long);
    tone(kit, out, when, { from: 130.81, peak: 0.2, attack: 0.02, decay: long });
    return run(kit, out, when + 0.1, [1046.5, 1318.51, 1567.98, 2093], 0.09, 0.1, 0.6, 'sine');
  };

  return {
    biteTold: (kit, out, when, { note = 0 }) => {
      const plain = RISING[note];
      if (plain) {
        // From Legendary up there is ground under it.
        if (note >= 2) tone(kit, out, when, { from: 98, peak: 0.16 + note * 0.03, decay: 0.5 });
        return run(kit, out, when, plain, 0.065, 0.15 + note * 0.01, 0.24 + note * 0.05);
      }
      switch (note) {
        case 4:
          return dark(kit, out, when, 0.7);
        case 5:
          return rainbow(kit, out, when, 0.05);
        case 6:
          return hidden(kit, out, when, 0.5);
        default:
          return heaven(kit, out, when, 0.8);
      }
    },
    wonder: (kit, out, when, { note = 4 }) => {
      switch (note) {
        case 5:
          rainbow(kit, out, when, 0.055);
          return chord(kit, out, when + 0.5, [523.25, 659.25, 783.99, 987.77], 0.07, 0.05, 1.5);
        case 6:
          hidden(kit, out, when, 1);
          tone(kit, out, when + 0.3, { from: 55, peak: 0.3, attack: 0.3, decay: 1.6 });
          return chord(kit, out, when + 1.1, [369.99, 554.37, 739.99, 1108.73], 0.06, 0.1, 1.5);
        case 7:
          heaven(kit, out, when, 1.6);
          tone(kit, out, when + 0.7, { from: 65.41, peak: 0.34, decay: 1.8 });
          return chord(kit, out, when + 0.7, [392, 523.25, 659.25, 1046.5], 0.08, 0.06, 2);
        default:
          dark(kit, out, when, 1.4);
          return chord(kit, out, when + 0.45, [155.56, 233.08, 311.13, 369.99], 0.08, 0.1, 1.5);
      }
    },
  };
}
