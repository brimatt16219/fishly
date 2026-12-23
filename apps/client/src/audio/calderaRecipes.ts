import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/**
 * The sounds of Emberjaw Caldera: lava, which hisses and gulps where water
 * would splash; four anvils tuned to a lullaby; and somebody very large
 * asleep. None of them goes on by itself: each is a moment, with quiet after.
 */

export const CALDERA_EFFECTS = [
  'sizzle',
  'gulp',
  'anvil',
  'smithy',
  'snore',
  'stirs',
  'sigh',
] as const;
export type CalderaEffect = (typeof CALDERA_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

/** The four anvils, the largest first: D, G, A and B, which any order of sounds well in. */
const ANVILS = [293.66, 392, 440, 493.88] as const;

export function calderaRecipes(tone: Tone, hiss: Hiss): Record<CalderaEffect, Recipe> {
  return {
    // Something cool dropped into lava: a slap, and a hiss that dries up.
    sizzle: (kit, out, when) => {
      tone(kit, out, when, { from: 150, to: 60, glide: 0.1, peak: 0.34, decay: 0.16 });
      hiss(kit, out, when + 0.02, { filter: 'lowpass', from: 700, peak: 0.3, decay: 0.1 });
      return hiss(kit, out, when + 0.05, {
        filter: 'highpass',
        from: 2600,
        to: 5600,
        glide: 0.8,
        peak: 0.13,
        attack: 0.03,
        decay: 0.85,
      });
    },
    // A bubble as big as a bucket coming up through it.
    gulp: (kit, out, when) => {
      tone(kit, out, when, {
        from: 70,
        to: 165,
        glide: 0.16,
        peak: 0.24,
        attack: 0.03,
        decay: 0.2,
      });
      return hiss(kit, out, when + 0.15, {
        filter: 'lowpass',
        from: 420,
        peak: 0.16,
        attack: 0.01,
        decay: 0.12,
      });
    },
    // An anvil of the lullaby, struck softly. `note` 0 is the largest.
    anvil: (kit, out, when, { note = 0 }) => {
      const pitch = ANVILS[Math.max(0, Math.min(ANVILS.length - 1, note))] ?? ANVILS[0];
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 3200,
        q: 1.2,
        peak: 0.16,
        attack: 0.001,
        decay: 0.03,
      });
      let end = when;
      for (const [up, peak, decay] of [
        [1, 0.24, 1.5],
        [2.01, 0.09, 0.9],
        [3.94, 0.05, 0.4],
        [6.7, 0.02, 0.15],
      ] as const) {
        end = Math.max(end, tone(kit, out, when, { from: pitch * up, peak, attack: 0.002, decay }));
      }
      return end;
    },
    // Somebody at work, two blows and a tap. No tune to it.
    smithy: (kit, out, when) => {
      for (const [after, loud] of [
        [0, 1],
        [0.42, 0.85],
        [0.6, 0.35],
      ] as const) {
        hiss(kit, out, when + after, {
          filter: 'bandpass',
          from: 2400,
          q: 1.5,
          peak: 0.12 * loud,
          attack: 0.001,
          decay: 0.04,
        });
        tone(kit, out, when + after, { from: 905, peak: 0.06 * loud, attack: 0.001, decay: 0.24 });
        tone(kit, out, when + after, { from: 2170, peak: 0.03 * loud, attack: 0.001, decay: 0.1 });
      }
      return when + 0.95;
    },
    // His breath going out: more felt than heard.
    snore: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 260,
        to: 120,
        glide: 2.6,
        q: 1.6,
        peak: 0.2,
        attack: 0.9,
        decay: 2.1,
      });
      return tone(kit, out, when + 0.1, {
        wave: 'triangle',
        from: 58,
        to: 41,
        glide: 2.4,
        peak: 0.13,
        attack: 0.7,
        decay: 2,
      });
    },
    // He stirs: stone moves on stone, and a question asked with the mouth full.
    stirs: (kit, out, when) => {
      for (let i = 0; i < 7; i++) {
        hiss(kit, out, when + i * 0.13 + Math.random() * 0.06, {
          filter: 'lowpass',
          from: 240 + Math.random() * 180,
          peak: 0.3,
          attack: 0.02,
          decay: 0.18,
        });
      }
      for (const [up, peak] of [
        [1, 0.26],
        [1.5, 0.1],
        [2.02, 0.06],
      ] as const) {
        const from = 62 * up;
        tone(kit, out, when + 0.5, {
          from,
          to: from * 1.5,
          glide: 1.4,
          peak,
          attack: 0.3,
          decay: 1.4,
        });
      }
      return when + 2.3;
    },
    // The long sigh after the last stroke, with the first notes of the tune far down in it.
    sigh: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 900,
        to: 220,
        glide: 2.8,
        q: 0.8,
        peak: 0.24,
        attack: 0.7,
        decay: 2.5,
      });
      for (const [after, note] of [
        [0.5, 0],
        [0.95, 1],
        [1.4, 2],
        [1.95, 0],
      ] as const) {
        tone(kit, out, when + after, {
          wave: 'triangle',
          from: ANVILS[note] / 2,
          peak: 0.13,
          attack: 0.06,
          decay: 1.1,
        });
      }
      return when + 3.4;
    },
  };
}
