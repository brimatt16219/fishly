import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/**
 * The sounds of a great boss. Each strike has one of its own, so that a
 * player hears what is coming as well as sees it: water wells up, glass
 * rings higher and higher, dry fingers run over stone. Its voice is a great
 * bell bent downwards, never a scream.
 */

export const BOSS_EFFECTS = [
  'bossCalled',
  'bossRises',
  'bossVoice',
  'bossHooked',
  'bossLoose',
  'bossWells',
  'bossSpout',
  'bossCharge',
  'bossBeam',
  'bossReach',
  'bossHands',
  'bossDraws',
  'bossLunge',
  'bossCrack',
  'bossShatter',
  'bossStruck',
  'bossSnap',
  'bossDown',
  'bossFlame',
  'bossWon',
  'bossSinks',
] as const;
export type BossEffect = (typeof BOSS_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function bossRecipes(tone: Tone, hiss: Hiss): Record<BossEffect, Recipe> {
  /** Its voice: a low bell that sags as it dies, with breath in it. */
  const voice = (kit: Kit, out: AudioNode, when: number, low: number, long: number): number => {
    for (const [up, peak, share] of [
      [1, 0.3, 1],
      [1.5, 0.14, 0.8],
      [2.02, 0.12, 0.7],
      [3.1, 0.06, 0.45],
      [4.2, 0.035, 0.3],
    ] as const) {
      const decay = long * share;
      const from = low * up;
      tone(kit, out, when, { from, to: from * 0.62, glide: decay, peak, attack: 0.12, decay });
    }
    hiss(kit, out, when, {
      filter: 'bandpass',
      from: 700,
      to: 180,
      q: 1.4,
      peak: 0.22,
      attack: 0.18,
      decay: long * 0.7,
    });
    return when + 0.12 + long;
  };
  const water = (kit: Kit, out: AudioNode, when: number, peak: number, long: number): number =>
    hiss(kit, out, when, {
      filter: 'lowpass',
      from: 1800,
      to: 260,
      peak,
      attack: 0.02,
      decay: long,
    });
  const glass = (kit: Kit, out: AudioNode, when: number, pitch: number, peak: number): number => {
    tone(kit, out, when, { from: pitch * 2.76, peak: peak * 0.4, attack: 0.002, decay: 0.25 });
    return tone(kit, out, when, { from: pitch, peak, attack: 0.002, decay: 0.7 });
  };

  return {
    // Six eyes open: six notes that climb, and its voice from far under.
    bossCalled: (kit, out, when) => {
      [196, 233, 277, 330, 392, 466].forEach((pitch, i) => {
        glass(kit, out, when + i * 0.22, pitch, 0.1);
      });
      return voice(kit, out, when + 1.3, 62, 2.6);
    },
    bossRises: (kit, out, when) => {
      tone(kit, out, when, { from: 40, to: 74, glide: 1.4, peak: 0.34, attack: 0.9, decay: 1.2 });
      water(kit, out, when + 1.2, 0.8, 1.6);
      return voice(kit, out, when + 1.9, 78, 2.6);
    },
    bossVoice: (kit, out, when) => voice(kit, out, when, 84, 1.9),
    bossHooked: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 900,
        to: 2600,
        q: 3,
        peak: 0.28,
        decay: 0.3,
      });
      return tone(kit, out, when + 0.05, {
        wave: 'triangle',
        from: 130,
        to: 196,
        glide: 0.2,
        peak: 0.24,
        decay: 0.4,
      });
    },
    // Every line lets go at once.
    bossLoose: (kit, out, when) => {
      for (const [after, pitch] of [
        [0, 620],
        [0.07, 540],
        [0.13, 700],
      ] as const) {
        tone(kit, out, when + after, {
          wave: 'triangle',
          from: pitch,
          to: 90,
          glide: 0.12,
          peak: 0.16,
          decay: 0.18,
        });
      }
      return voice(kit, out, when + 0.15, 98, 1.3);
    },
    // Something wells up: bubbles, quicker and quicker.
    bossWells: (kit, out, when) => {
      let end = when;
      for (let i = 0; i < 7; i++) {
        const after = 1.3 * (1 - (1 - i / 7) ** 1.7);
        const from = 110 + i * 22;
        end = tone(kit, out, when + after, { from, to: from * 2.1, peak: 0.16, decay: 0.12 });
      }
      return end;
    },
    bossSpout: (kit, out, when) => {
      tone(kit, out, when, { from: 120, to: 44, peak: 0.4, decay: 0.35 });
      return water(kit, out, when, 0.7, 0.6);
    },
    // A finger round the rim of a glass, higher and higher.
    bossCharge: (kit, out, when) => {
      const shape = { peak: 0.1, attack: 0.9, decay: 0.25 };
      tone(kit, out, when, { from: 440, to: 1320, glide: 1.1, ...shape });
      return tone(kit, out, when, { from: 663, to: 1990, glide: 1.1, ...shape, peak: 0.05 });
    },
    bossBeam: (kit, out, when) => {
      glass(kit, out, when, 1320, 0.2);
      hiss(kit, out, when, { filter: 'highpass', from: 3400, peak: 0.2, decay: 0.3 });
      return tone(kit, out, when, { from: 660, to: 165, peak: 0.24, decay: 0.35 });
    },
    // Dry fingers over stone.
    bossReach: (kit, out, when) => {
      let end = when;
      for (let i = 0; i < 12; i++) {
        end = hiss(kit, out, when + i * 0.115 + (i % 3) * 0.02, {
          filter: 'bandpass',
          from: 1500 + ((i * 7) % 5) * 260,
          q: 5,
          peak: 0.26,
          decay: 0.045,
        });
      }
      return end;
    },
    bossHands: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'lowpass', from: 700, peak: 0.6, decay: 0.16 });
      return tone(kit, out, when, { from: 210, to: 70, peak: 0.3, decay: 0.22 });
    },
    // It draws back, and draws breath.
    bossDraws: (kit, out, when) =>
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 180,
        to: 1100,
        glide: 1.5,
        q: 1.2,
        peak: 0.34,
        attack: 1.3,
        decay: 0.3,
      }),
    bossLunge: (kit, out, when) => {
      tone(kit, out, when, { from: 92, to: 30, peak: 0.6, decay: 0.7 });
      hiss(kit, out, when, { filter: 'lowpass', from: 520, peak: 0.8, decay: 0.3 });
      return water(kit, out, when + 0.05, 0.5, 0.9);
    },
    bossCrack: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'highpass', from: 2600, peak: 0.4, decay: 0.05 });
      glass(kit, out, when + 0.02, 1760, 0.12);
      return glass(kit, out, when + 0.09, 1397, 0.1);
    },
    // A great plate breaks, and its pieces ring as they fall.
    bossShatter: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'highpass', from: 1800, peak: 0.7, decay: 0.25 });
      tone(kit, out, when, { from: 140, to: 50, peak: 0.5, decay: 0.5 });
      [2093, 1568, 2637, 1319, 1976, 1175, 1760, 988].forEach((pitch, i) => {
        glass(kit, out, when + 0.06 + i * 0.09, pitch, 0.12);
      });
      return voice(kit, out, when + 0.5, 110, 1.7);
    },
    bossStruck: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'lowpass', from: 900, peak: 0.6, decay: 0.12 });
      return tone(kit, out, when, {
        wave: 'triangle',
        from: 330,
        to: 110,
        glide: 0.16,
        peak: 0.34,
        decay: 0.25,
      });
    },
    bossSnap: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'highpass', from: 3000, peak: 0.5, decay: 0.05 });
      return tone(kit, out, when, {
        wave: 'triangle',
        from: 880,
        to: 120,
        glide: 0.14,
        peak: 0.26,
        decay: 0.2,
      });
    },
    // The last flame goes out.
    bossDown: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 1600,
        to: 300,
        q: 0.8,
        peak: 0.4,
        attack: 0.02,
        decay: 0.7,
      });
      return tone(kit, out, when, { from: 220, to: 82, glide: 0.9, peak: 0.24, decay: 1.1 });
    },
    bossFlame: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'bandpass', from: 700, to: 1900, peak: 0.24, decay: 0.2 });
      return tone(kit, out, when + 0.05, {
        from: 523,
        to: 784,
        glide: 0.1,
        peak: 0.16,
        decay: 0.4,
      });
    },
    // The bell it was kept by, and light going up.
    bossWon: (kit, out, when) => {
      voice(kit, out, when, 98, 2.2);
      let end = when;
      [294, 370, 440, 587, 740, 880, 1175].forEach((pitch, i) => {
        end = Math.max(end, glass(kit, out, when + 1.4 + i * 0.26, pitch, 0.15));
      });
      return end;
    },
    bossSinks: (kit, out, when) => {
      water(kit, out, when + 0.6, 0.5, 1.8);
      return voice(kit, out, when, 70, 2.4);
    },
  };
}
