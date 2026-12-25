import type { HissShape, Kit, ToneShape } from './recipes';

/** What a daft bait sounds like as its fish comes up. The third of them squeaks as a mouse does. */
export const CALL_EFFECTS = [
  'hiccup',
  'sob',
  // What fish do in the hand.
  'puffUp',
  'squirt',
  'snore',
  'hum',
  'shiver',
] as const;
export type CallEffect = (typeof CALL_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;

export function callRecipes(
  tone: Tone,
  hiss: Hiss,
): Record<CallEffect, (kit: Kit, out: AudioNode, when: number) => number> {
  const hic = (kit: Kit, out: AudioNode, when: number, from: number): number =>
    tone(kit, out, when, {
      wave: 'triangle',
      from,
      to: from * 2.1,
      glide: 0.05,
      peak: 0.11,
      attack: 0.006,
      decay: 0.07,
    });
  return {
    // A long breath in, and it is held.
    puffUp: (kit, out, when) =>
      hiss(kit, out, when, {
        ...{ filter: 'bandpass', from: 500, to: 1700, glide: 0.4 },
        ...{ peak: 0.09, attack: 0.3, decay: 0.16 },
      }),
    squirt: (kit, out, when) => {
      const jet = { from: 2600, to: 900, peak: 0.08, attack: 0.02, decay: 0.55 };
      return hiss(kit, out, when + 0.25, { filter: 'bandpass', ...jet });
    },
    // In, a rest, and out with a whistle: twice.
    snore: (kit, out, when) => {
      let end = when;
      for (const from of [when, when + 1.7]) {
        const saw = { wave: 'sawtooth' as const, glide: 0.6, peak: 0.035, attack: 0.2, decay: 0.4 };
        tone(kit, out, from, { ...saw, from: 70, to: 96 });
        const flute = { wave: 'sine' as const, glide: 0.5, peak: 0.04, attack: 0.15, decay: 0.4 };
        end = tone(kit, out, from + 0.85, { ...flute, from: 720, to: 500 });
      }
      return end;
    },
    // Five notes of a song that it seems to know better than we do.
    hum: (kit, out, when) => {
      let end = when;
      [330, 392, 440, 392, 523].forEach((from, i) => {
        const note = { wave: 'triangle' as const, peak: 0.09, attack: 0.05, decay: 0.34 };
        end = tone(kit, out, when + i * 0.34, { ...note, from });
      });
      return end;
    },
    // Teeth, which it has.
    shiver: (kit, out, when) => {
      let end = when;
      for (let i = 0; i < 12; i++) {
        const tick = { wave: 'triangle' as const, peak: 0.05, attack: 0.002, decay: 0.03 };
        end = tone(kit, out, when + i * 0.075, { ...tick, from: i % 2 ? 1500 : 1250 });
      }
      return end;
    },
    // The fish, then whoever has it, and then the fish again.
    hiccup: (kit, out, when) => {
      hic(kit, out, when, 420);
      hic(kit, out, when + 0.55, 250);
      return hic(kit, out, when + 1.05, 440);
    },
    // A long sniff and three small falling notes.
    sob: (kit, out, when) => {
      const sniff = { from: 1400, to: 2600, peak: 0.05, attack: 0.12, decay: 0.16 };
      hiss(kit, out, when, { filter: 'bandpass', ...sniff });
      let end = when;
      for (let i = 0; i < 3; i++) {
        const from = 560 - i * 60;
        end = tone(kit, out, when + 0.36 + i * 0.24, {
          wave: 'triangle',
          from,
          to: from * 0.74,
          glide: 0.14,
          peak: 0.08,
          attack: 0.02,
          decay: 0.16,
        });
      }
      return end;
    },
  };
}
