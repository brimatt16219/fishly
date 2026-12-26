import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/**
 * The sounds of the great fish that come by. Each hunt has a voice of its own:
 * a music box for the lights, breath for the shell, and for the whale a hum so
 * low that it is felt more than heard, with a bell in it. None is a threat.
 */
export const HUNT_EFFECTS = [
  'huntNews',
  'huntChime',
  'huntSnore',
  'huntBreath',
  'huntYawn',
  'huntShut',
  'huntHum',
  'huntDeep',
  'huntRises',
  'huntDives',
  'huntBell',
  'huntAnswer',
  'huntAnswered',
  'huntWon',
  'huntKnock',
  'huntLatch',
  'huntStep',
  'huntCreak',
  'huntHaul',
  'huntStrike',
  'huntFlare',
  'huntQuench',
  'huntPour',
  'huntGulp',
  'huntHiccup',
  'huntLight',
  'huntPuff',
  'huntClimb',
  'huntSlide',
  'huntCheer',
  'huntSigh',
  'huntSizzle',
  'huntBicker',
  'huntScold',
  'huntAnchor',
  'huntRoll',
  'huntCallsOut',
  'huntTwelve',
  'huntPolite',
  'huntShipBell',
  'huntDrum',
] as const;
export type HuntSound = (typeof HUNT_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function huntRecipes(tone: Tone, hiss: Hiss): Record<HuntSound, Recipe> {
  const bell = (
    kit: Kit,
    out: AudioNode,
    when: number,
    pitch: number,
    peak: number,
    long: number,
  ) => {
    tone(kit, out, when, {
      from: pitch * 2.4,
      peak: peak * 0.45,
      attack: 0.002,
      decay: long * 0.5,
    });
    tone(kit, out, when, {
      from: pitch * 3.8,
      peak: peak * 0.2,
      attack: 0.002,
      decay: long * 0.25,
    });
    return tone(kit, out, when, { from: pitch, peak, attack: 0.003, decay: long });
  };
  /** The whale: two low notes that rub against each other, and one over them that carries. */
  const hum = (kit: Kit, out: AudioNode, when: number, peak: number): number => {
    const shape = { attack: 0.5, decay: 1.7 };
    tone(kit, out, when, { from: 82, to: 98, glide: 1.6, peak, ...shape });
    tone(kit, out, when, { from: 123.5, to: 147, glide: 1.6, peak: peak * 0.6, ...shape });
    tone(kit, out, when + 0.1, {
      wave: 'triangle',
      from: 165,
      to: 196,
      glide: 1.6,
      peak: peak * 0.25,
      ...shape,
    });
    return when + 2.3;
  };
  const water = (kit: Kit, out: AudioNode, when: number, peak: number, long: number): number =>
    hiss(kit, out, when, {
      filter: 'lowpass',
      from: 1700,
      to: 240,
      peak,
      attack: 0.05,
      decay: long,
    });

  return {
    // A question, asked twice by something far off.
    huntNews: (kit, out, when) => {
      [294, 392, 494, 440].forEach((pitch, i) => {
        bell(kit, out, when + i * 0.2, pitch, 0.13, 0.9);
      });
      return hum(kit, out, when + 0.5, 0.12);
    },
    huntChime: (kit, out, when, { note = 0 }) => {
      const pitch = 523.25 * 2 ** (note / 12);
      tone(kit, out, when, { from: pitch * 2, peak: 0.035, attack: 0.002, decay: 0.3 });
      return tone(kit, out, when, { from: pitch, peak: 0.1, attack: 0.002, decay: 0.75 });
    },
    huntSnore: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 150,
        to: 330,
        q: 4,
        peak: 0.22,
        attack: 0.8,
        decay: 0.4,
      });
      return hiss(kit, out, when + 1.5, {
        filter: 'bandpass',
        from: 420,
        to: 170,
        q: 2,
        peak: 0.12,
        attack: 0.3,
        decay: 1.1,
      });
    },
    huntBreath: (kit, out, when) =>
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 170,
        to: 900,
        glide: 2.3,
        q: 1.3,
        peak: 0.3,
        attack: 2.1,
        decay: 0.4,
      }),
    // Up, over, and all the way down, as everybody's does.
    huntYawn: (kit, out, when) => {
      tone(kit, out, when, { from: 98, to: 233, glide: 0.8, peak: 0.24, attack: 0.3, decay: 0.7 });
      tone(kit, out, when + 0.8, {
        from: 233,
        to: 73,
        glide: 2.6,
        peak: 0.26,
        attack: 0.08,
        decay: 2.8,
      });
      tone(kit, out, when + 0.8, {
        from: 350,
        to: 110,
        glide: 2.6,
        peak: 0.09,
        attack: 0.08,
        decay: 2.4,
      });
      hiss(kit, out, when + 0.2, {
        filter: 'bandpass',
        from: 420,
        to: 210,
        q: 1.1,
        peak: 0.16,
        attack: 0.7,
        decay: 2.6,
      });
      return when + 3.7;
    },
    huntShut: (kit, out, when) => {
      tone(kit, out, when, { from: 150, to: 48, peak: 0.5, decay: 0.4 });
      hiss(kit, out, when, { filter: 'lowpass', from: 900, peak: 0.6, decay: 0.12 });
      return water(kit, out, when + 0.05, 0.4, 0.7);
    },
    huntHum: (kit, out, when) => hum(kit, out, when, 0.3),
    huntDeep: (kit, out, when) => hum(kit, out, when, 0.14),
    huntRises: (kit, out, when) => {
      tone(kit, out, when, { from: 44, to: 82, glide: 1.5, peak: 0.32, attack: 0.8, decay: 1.4 });
      water(kit, out, when + 0.7, 0.7, 2.2);
      return hum(kit, out, when + 1.4, 0.26);
    },
    huntDives: (kit, out, when) => {
      water(kit, out, when, 0.6, 1.8);
      return tone(kit, out, when, {
        from: 98,
        to: 41,
        glide: 1.8,
        peak: 0.28,
        attack: 0.1,
        decay: 1.9,
      });
    },
    huntBell: (kit, out, when) => {
      bell(kit, out, when, 294, 0.34, 2.6);
      bell(kit, out, when + 0.55, 294, 0.2, 2.2);
      return bell(kit, out, when + 1.1, 294, 0.12, 2);
    },
    huntAnswer: (kit, out, when) => bell(kit, out, when, 494, 0.24, 0.9),
    huntAnswered: (kit, out, when) => {
      bell(kit, out, when, 494, 0.24, 1.1);
      return hum(kit, out, when + 0.12, 0.22);
    },
    huntWon: (kit, out, when) => {
      hum(kit, out, when, 0.3);
      let end = when;
      [294, 370, 440, 494, 587, 740, 880].forEach((pitch, i) => {
        end = Math.max(end, bell(kit, out, when + 0.3 + i * 0.16, pitch, 0.17, 1.6));
      });
      return end;
    },
    huntKnock: (kit, out, when) => {
      for (const after of [0, 0.17, 0.42]) {
        tone(kit, out, when + after, { from: 190, to: 120, peak: 0.34, decay: 0.09 });
      }
      return when + 0.6;
    },
    huntLatch: (kit, out, when) => {
      tone(kit, out, when, { from: 880, to: 700, peak: 0.05, decay: 0.05 });
      return bell(kit, out, when + 0.06, 587, 0.08, 0.6);
    },
    // A drum with a cloth over it, at a walk.
    huntDrum: (kit, out, when) => {
      const skin = { filter: 'lowpass', from: 520, to: 160 } as const;
      hiss(kit, out, when, { ...skin, peak: 0.16, decay: 0.09 });
      return tone(kit, out, when, { from: 124, to: 72, glide: 0.12, peak: 0.34, decay: 0.3 });
    },
    huntStep: (kit, out, when, { note = 0 }) => {
      const pitch = 70 * 2 ** (note / 12);
      return tone(kit, out, when, { from: pitch * 1.6, to: pitch, peak: 0.22, decay: 0.22 });
    },
    // Old wood under a weight: a note that climbs in small jerks.
    huntCreak: (kit, out, when) => {
      for (let i = 0; i < 9; i++) {
        const from = 105 + i * 13 + (i % 2) * 18;
        tone(kit, out, when + i * 0.11, { wave: 'triangle', from, peak: 0.13, decay: 0.12 });
      }
      return when + 1.2;
    },
    huntHaul: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 700,
        to: 1500,
        q: 3,
        peak: 0.2,
        decay: 0.3,
      });
      return tone(kit, out, when + 0.24, { from: 130, to: 80, peak: 0.36, decay: 0.24 });
    },
    huntStrike: (kit, out, when, { note = 0 }) => {
      hiss(kit, out, when, { filter: 'highpass', from: 2400, peak: 0.16, decay: 0.04 });
      return bell(kit, out, when, 392 * 2 ** (note / 12), 0.24, 0.8);
    },
    huntFlare: (kit, out, when) => {
      tone(kit, out, when, { from: 60, to: 150, glide: 0.5, peak: 0.34, attack: 0.1, decay: 0.8 });
      return hiss(kit, out, when, {
        filter: 'lowpass',
        from: 300,
        to: 2200,
        glide: 0.4,
        peak: 0.4,
        attack: 0.2,
        decay: 0.9,
      });
    },
    huntQuench: (kit, out, when) =>
      hiss(kit, out, when, { filter: 'highpass', from: 3200, to: 900, peak: 0.16, decay: 1.6 }),
    huntPour: (kit, out, when, { note = 0 }) => {
      for (let i = 0; i < 5; i++) {
        const from = (260 + i * 45) * 2 ** (note / 12);
        tone(kit, out, when + i * 0.09, { from, to: from * 1.3, peak: 0.09, decay: 0.09 });
      }
      return water(kit, out, when, 0.3, 0.7);
    },
    huntGulp: (kit, out, when) => {
      tone(kit, out, when, { from: 190, to: 70, glide: 0.2, peak: 0.4, decay: 0.26 });
      return tone(kit, out, when + 0.3, { from: 90, to: 160, glide: 0.2, peak: 0.26, decay: 0.3 });
    },
    huntHiccup: (kit, out, when) => {
      tone(kit, out, when, { from: 160, to: 420, glide: 0.1, peak: 0.42, decay: 0.14 });
      return water(kit, out, when + 0.2, 0.7, 1.8);
    },
    // A match, and then a small flame that has taken.
    huntLight: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'highpass', from: 2600, peak: 0.14, decay: 0.16 });
      tone(kit, out, when + 0.16, { from: 392, to: 523, glide: 0.12, peak: 0.08, decay: 0.3 });
      return bell(kit, out, when + 0.24, 784, 0.07, 0.6);
    },
    // Somebody very large blows out a candle, and is satisfied.
    huntPuff: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 500,
        to: 1400,
        q: 1,
        peak: 0.34,
        attack: 0.12,
        decay: 0.4,
      });
      return tone(kit, out, when + 0.45, { from: 147, to: 98, glide: 0.4, peak: 0.2, decay: 0.6 });
    },
    // Eight arms on wet stone, each a little higher.
    huntClimb: (kit, out, when, { note = 0 }) => {
      [0, 2, 4, 7].forEach((step, i) => {
        const from = 220 * 2 ** ((note + step) / 12);
        const at = when + i * 0.28;
        hiss(kit, out, at, { filter: 'bandpass', from: 900, q: 2, peak: 0.12, decay: 0.08 });
        tone(kit, out, at, { from: from * 0.8, to: from, glide: 0.1, peak: 0.22, decay: 0.26 });
      });
      return when + 1.4;
    },
    huntSlide: (kit, out, when) => {
      tone(kit, out, when, {
        from: 440,
        to: 165,
        glide: 1.1,
        peak: 0.16,
        attack: 0.05,
        decay: 1.2,
      });
      return water(kit, out, when, 0.2, 1.3);
    },
    huntCheer: (kit, out, when) => {
      [392, 494, 587].forEach((from, i) => {
        tone(kit, out, when + i * 0.11, { wave: 'triangle', from, peak: 0.12, decay: 0.16 });
      });
      return when + 0.6;
    },
    // Somebody as large as an island lets it out at last.
    huntSigh: (kit, out, when) => {
      const breath = { filter: 'bandpass', from: 900, to: 240, q: 0.8 } as const;
      hiss(kit, out, when, { ...breath, peak: 0.4, attack: 0.9, decay: 2.8 });
      const voice = { from: 110, to: 55, glide: 2.4, peak: 0.22 };
      return tone(kit, out, when + 0.3, { ...voice, attack: 0.5, decay: 2.6 });
    },
    huntSizzle: (kit, out, when) =>
      hiss(kit, out, when, { filter: 'highpass', from: 3200, peak: 0.1, attack: 0.01, decay: 0.5 }),
    // Four words, each louder than the one before. `note` is how high the voice is.
    huntBicker: (kit, out, when, { note = 0 }) => {
      const pitch = 147 * 2 ** (note / 12);
      [1, 1.12, 0.94, 1.26].forEach((step, i) => {
        tone(kit, out, when + i * 0.17, {
          wave: 'sawtooth',
          from: pitch * step,
          to: pitch * step * 0.8,
          glide: 0.1,
          peak: 0.05 + i * 0.015,
          decay: 0.13,
        });
      });
      return when + 0.8;
    },
    huntScold: (kit, out, when) => {
      const voice = { wave: 'triangle', peak: 0.17 } as const;
      tone(kit, out, when, { ...voice, from: 523, to: 440, glide: 0.08, decay: 0.12 });
      return tone(kit, out, when + 0.16, { ...voice, from: 392, to: 294, glide: 0.16, decay: 0.3 });
    },
    // A rope runs out, and iron bites into ice.
    huntAnchor: (kit, out, when) => {
      const rope = { filter: 'bandpass', from: 700, to: 1800, q: 2 } as const;
      hiss(kit, out, when, { ...rope, peak: 0.12, decay: 0.3 });
      hiss(kit, out, when + 0.32, { filter: 'highpass', from: 2400, peak: 0.26, decay: 0.09 });
      return bell(kit, out, when + 0.32, 415, 0.12, 0.35);
    },
    huntRoll: (kit, out, when) => {
      tone(kit, out, when, { from: 82, to: 41, glide: 1.2, peak: 0.3, attack: 0.1, decay: 1.6 });
      return water(kit, out, when + 0.3, 0.32, 2);
    },
    // From very far out: a long note that goes up at its end, as a question does.
    huntCallsOut: (kit, out, when) => {
      tone(kit, out, when, { from: 98, to: 92, glide: 1.2, peak: 0.26, attack: 0.3, decay: 1.8 });
      const up = { wave: 'triangle', from: 147, to: 220, glide: 0.9, attack: 0.2 } as const;
      return tone(kit, out, when + 1.1, { ...up, peak: 0.16, decay: 1.6 });
    },
    // Those in there answer it, one after the other and all in tune.
    huntTwelve: (kit, out, when) => {
      const low = { attack: 0.15, decay: 1.7 } as const;
      tone(kit, out, when, { ...low, from: 110, peak: 0.2 });
      tone(kit, out, when + 0.35, { ...low, from: 165, peak: 0.16 });
      tone(kit, out, when + 0.7, { ...low, wave: 'triangle', from: 220, peak: 0.12 });
      return tone(kit, out, when + 1.05, { ...low, wave: 'triangle', from: 277, peak: 0.1 });
    },
    // Two notes, as a hat is raised.
    huntPolite: (kit, out, when) => {
      tone(kit, out, when, { wave: 'triangle', from: 330, peak: 0.13, decay: 0.16 });
      return tone(kit, out, when + 0.17, { wave: 'triangle', from: 440, peak: 0.13, decay: 0.3 });
    },
    // The only word it knows. It means it.
    huntShipBell: (kit, out, when, { note = 0 }) => {
      const pitch = 262 * 2 ** (note / 12);
      bell(kit, out, when, pitch, 0.26, 1.6);
      return bell(kit, out, when + 0.28, pitch * 0.995, 0.2, 2);
    },
  };
}
