import type { HissShape, Kit, ToneShape } from './recipes';

/** What a daft bait sounds like as its fish comes up. The third of them squeaks as a mouse does. */
export const CALL_EFFECTS = ['hiccup', 'sob'] as const;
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
