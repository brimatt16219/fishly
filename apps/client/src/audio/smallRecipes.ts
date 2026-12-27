import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds of Seven Alone, the Toadstools and the sea marks. */
export const SMALL_EFFECTS = [
  'aloneHum',
  'aloneAnswer',
  'letterLands',
  'plankDown',
  'capSinks',
  'capRises',
  'toadLow',
  'toadHigh',
  'chairRocks',
  'markDoor',
  'upbeatHum',
] as const;
export type SmallEffect = (typeof SMALL_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

/** The tune of Seven Alone, a verse of two halves: how many semitones over its home note, and seconds to each. */
const VERSES = [
  [
    [7, 0.42],
    [9, 0.3],
    [7, 0.3],
    [4, 0.62],
    [2, 0.36],
    [4, 0.86],
  ],
  [
    [4, 0.42],
    [5, 0.3],
    [7, 0.3],
    [2, 0.62],
    [4, 0.36],
    [0, 1.0],
  ],
] as const;
const semitones = (from: number, up: number): number => from * 2 ** (up / 12);

export function smallRecipes(tone: Tone, hiss: Hiss): Record<SmallEffect, Recipe> {
  /** Hummed with the mouth shut: a soft tone with a little of the one over it. */
  const hums = (
    kit: Kit,
    out: AudioNode,
    when: number,
    home: number,
    verse: number,
    peak: number,
  ): number => {
    let at = when;
    for (const [up, long] of VERSES[verse % VERSES.length] ?? VERSES[0]) {
      const from = semitones(home, up);
      // Each note is reached from just under it, as a voice does.
      tone(kit, out, at, {
        wave: 'triangle',
        from: from * 0.965,
        to: from,
        glide: 0.09,
        peak,
        attack: 0.07,
        decay: long * 0.92,
      });
      tone(kit, out, at, {
        from: from * 2,
        peak: peak * 0.22,
        attack: 0.1,
        decay: long * 0.6,
      });
      at += long;
    }
    return at + 0.3;
  };
  return {
    // Two voices so low that they beat against each other, and one over them for a small speaker.
    upbeatHum: (kit, out, when, { size = 1 }) => {
      const breath = { attack: 1.1, decay: 2.1 };
      tone(kit, out, when, { ...breath, wave: 'triangle', from: 98, to: 99, peak: 0.05 * size });
      tone(kit, out, when, { ...breath, wave: 'triangle', from: 101.5, peak: 0.045 * size });
      return tone(kit, out, when + 0.2, {
        ...breath,
        from: 196,
        to: 208,
        glide: 2.4,
        peak: 0.02 * size,
      });
    },
    aloneHum: (kit, out, when, { note = 0 }) => hums(kit, out, when, 392, note, 0.05),
    // The same a good octave lower, from the next rock.
    aloneAnswer: (kit, out, when, { note = 0 }) => hums(kit, out, when, 164.8, note, 0.075),
    // Paper on net, and the pole that shakes.
    letterLands: (kit, out, when) => {
      for (const [after, peak] of [
        [0, 0.16],
        [0.07, 0.09],
        [0.15, 0.05],
      ] as const) {
        hiss(kit, out, when + after, {
          filter: 'bandpass',
          from: 2600 - after * 5000,
          q: 1.4,
          peak,
          decay: 0.05,
        });
      }
      tone(kit, out, when + 0.05, { from: 1318, peak: 0.05, attack: 0.002, decay: 0.3 });
      return tone(kit, out, when + 0.17, { from: 1760, peak: 0.04, attack: 0.002, decay: 0.5 });
    },
    // A long board let go of, that slaps the water and lies still at the second try.
    plankDown: (kit, out, when) => {
      const falls = (at: number, peak: number): number => {
        hiss(kit, out, at, { filter: 'lowpass', from: 900, to: 300, peak, decay: 0.14 });
        return tone(kit, out, at, {
          wave: 'triangle',
          from: 170,
          to: 92,
          glide: 0.07,
          peak: peak * 0.9,
          decay: 0.16,
        });
      };
      falls(when, 0.3);
      return falls(when + 0.21, 0.12);
    },
    // Something large and soft that lets its breath go.
    capSinks: (kit, out, when, { size = 1 }) => {
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 520,
        to: 190,
        glide: 0.5,
        peak: 0.05 + size * 0.02,
        attack: 0.12,
        decay: 0.5,
      });
      return tone(kit, out, when + 0.04, {
        from: 118 - size * 9,
        to: 74 - size * 6,
        glide: 0.42,
        peak: 0.08,
        attack: 0.06,
        decay: 0.42,
      });
    },
    // And takes it again.
    capRises: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 200,
        to: 640,
        glide: 0.3,
        peak: 0.05,
        attack: 0.14,
        decay: 0.2,
      });
      return tone(kit, out, when, {
        from: 82,
        to: 148,
        glide: 0.26,
        peak: 0.07,
        attack: 0.05,
        decay: 0.22,
      });
    },
    // A landlord, saying what he said yesterday.
    toadLow: (kit, out, when, { size = 1 }) => {
      let end = when;
      for (const after of [0, 0.075, 0.15, 0.225]) {
        end = tone(kit, out, when + after, {
          wave: 'sawtooth',
          from: 96 - size * 6,
          to: 78 - size * 5,
          glide: 0.05,
          peak: 0.045,
          attack: 0.012,
          decay: 0.055,
        });
        tone(kit, out, when + after, { from: 230, to: 180, peak: 0.05, attack: 0.01, decay: 0.05 });
      }
      return end;
    },
    // And a tenant, from the back.
    toadHigh: (kit, out, when) => {
      let end = when;
      for (const after of [0, 0.19]) {
        end = tone(kit, out, when + after, {
          wave: 'triangle',
          from: 520,
          to: 760,
          glide: 0.08,
          peak: 0.05,
          attack: 0.01,
          decay: 0.1,
        });
      }
      return end;
    },
    // A chair that somebody has just got up from.
    chairRocks: (kit, out, when) => {
      let end = when;
      [0, 0.62, 1.3].forEach((after, i) => {
        end = tone(kit, out, when + after, {
          wave: 'sawtooth',
          from: 210 - i * 14,
          to: 170 - i * 12,
          glide: 0.16,
          peak: 0.03 - i * 0.007,
          attack: 0.05,
          decay: 0.16,
        });
        hiss(kit, out, when + after + 0.2, {
          filter: 'lowpass',
          from: 420,
          peak: 0.06 - i * 0.015,
          decay: 0.05,
        });
      });
      return end;
    },
    // Three knocks on a door with the sea on both sides of it.
    markDoor: (kit, out, when) => {
      let end = when;
      for (const after of [0, 0.24, 0.48]) {
        hiss(kit, out, when + after, {
          filter: 'bandpass',
          from: 700,
          q: 2,
          peak: 0.2,
          decay: 0.04,
        });
        end = tone(kit, out, when + after, {
          from: 210,
          to: 150,
          glide: 0.04,
          peak: 0.14,
          decay: 0.09,
        });
      }
      return end;
    },
  };
}
