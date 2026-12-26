import type { FightSign } from '@fishly/shared';
import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** What the later ways to fight and a perfect cast sound like. Short, and under the sounds of the catch itself. */
export const FIGHT_EFFECTS = [
  'castPerfect',
  'fightNote',
  'fightBlink',
  'fightGust',
  'fightDigs',
  'fightBows',
  'fightOwn',
  'fightGives',
] as const;
export type FightEffect = (typeof FIGHT_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

/** Five notes that go well in any order, as a singer may take them in any. */
const SCALE = [294, 330, 392, 440, 523, 587, 659, 784];

export function fightRecipes(tone: Tone, hiss: Hiss): Record<FightEffect, Recipe> {
  const row = (
    kit: Kit,
    out: AudioNode,
    when: number,
    notes: readonly number[],
    apart: number,
    peak: number,
  ): number => {
    let end = when;
    notes.forEach((from, i) => {
      end = tone(kit, out, when + i * apart, { wave: 'triangle', from, peak, decay: 0.2 });
    });
    return end;
  };
  return {
    castPerfect: (kit, out, when) => row(kit, out, when, [784, 1047, 1319], 0.06, 0.1),
    fightNote: (kit, out, when, { note = 0 }) =>
      tone(kit, out, when, {
        wave: 'triangle',
        from: SCALE[Math.min(SCALE.length - 1, Math.max(0, note))] ?? 440,
        peak: 0.13,
        decay: 0.32,
      }),
    fightBlink: (kit, out, when) =>
      tone(kit, out, when, { wave: 'square', from: 990, peak: 0.035, decay: 0.05 }),
    fightGust: (kit, out, when) =>
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 420,
        to: 1100,
        peak: 0.12,
        attack: 0.25,
        decay: 0.7,
      }),
    fightDigs: (kit, out, when) =>
      hiss(kit, out, when, { filter: 'lowpass', from: 700, to: 200, peak: 0.16, decay: 0.25 }),
    fightBows: (kit, out, when) => row(kit, out, when, [523, 392], 0.16, 0.1),
    fightOwn: (kit, out, when) => row(kit, out, when, [330, 494, 440], 0.11, 0.11),
    fightGives: (kit, out, when) => row(kit, out, when, [587, 784, 1175], 0.05, 0.12),
  };
}

/** What a step of a fight is heard by, if anything begins with it. */
export function fightSound(
  { id, share, isOwn }: FightSign,
  before: FightSign | undefined,
): { effect: FightEffect; options?: EffectOptions } | undefined {
  const isNew = before?.id !== id;
  if (id === 'sings') {
    // It names its next note as it comes to the last one: that is the one to hear.
    if (isNew || !before || before.share === share) return undefined;
    return { effect: 'fightNote', options: { note: Math.floor(before.share * SCALE.length) } };
  }
  if (isOwn) return isNew ? { effect: 'fightOwn' } : undefined;
  if (id === 'bows') return before?.share !== share || isNew ? { effect: 'fightBows' } : undefined;
  if (!isNew) return undefined;
  if (id === 'blinks') return { effect: 'fightBlink' };
  if (id === 'gustComes') return { effect: 'fightGust' };
  if (id === 'digs') return { effect: 'fightDigs' };
  return undefined;
}
