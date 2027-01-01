import { SEA } from '@fishly/content';
import type { EffectOptions, Kit, ToneShape } from './recipes';

/*
 * A short phrase of music for each place, heard once on arriving. It is made from the
 * place's mood and its name, so a new place has one of its own without anybody writing it.
 */

export type ArrivalEffect = 'arrive';
type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;

interface Mood {
  /** Steps of the scale, in half tones over the lowest note. */
  scale: readonly number[];
  /** The lowest note, in hertz. */
  root: number;
  /** Seconds from one note to the next. */
  pace: number;
  wave: OscillatorType;
}

const MOODS = {
  bright: { scale: [0, 2, 4, 7, 9, 12], root: 262, pace: 0.24, wave: 'triangle' },
  calm: { scale: [0, 4, 7, 9, 12, 14], root: 220, pace: 0.36, wave: 'triangle' },
  odd: { scale: [0, 2, 4, 6, 8, 10], root: 247, pace: 0.28, wave: 'triangle' },
  dark: { scale: [0, 3, 5, 7, 10, 12], root: 175, pace: 0.4, wave: 'sine' },
  cold: { scale: [0, 2, 3, 7, 8, 12], root: 330, pace: 0.42, wave: 'sine' },
} as const satisfies Record<string, Mood>;

/** Whatever is not listed is calm. */
const MOOD_OF: Record<string, keyof typeof MOODS> = {
  lanternquay: 'bright',
  'coral-steps': 'bright',
  owlight: 'odd',
  rosewater: 'bright',
  burnishaw: 'bright',
  highlorn: 'cold',
  'kitehook-bluff': 'bright',
  dullstone: 'dark',
  'upturned-glass': 'bright',
  'the-unmoved': 'odd',
  'brushwork-cove': 'calm',
  crookgable: 'dark',
  'the-upbeat': 'dark',
  simmerdown: 'calm',
  copperwood: 'odd',
  'lodestone-rock': 'dark',
  'cinderbloom-beds': 'odd',
  quarterholm: 'odd',
  stopclock: 'odd',
  weighhouse: 'odd',
  'whistling-arches': 'odd',
  'mistmere-fen': 'dark',
  'emberjaw-caldera': 'dark',
  hollowkeel: 'dark',
  'slagwater-cut': 'dark',
  thunderhearth: 'odd',
  glowering: 'dark',
  duskquill: 'calm',
  lashings: 'dark',
  'stormcrown-isles': 'dark',
  'sunken-choir': 'dark',
  godsdeep: 'dark',
  'old-daylight': 'calm',
  'the-dangles': 'odd',
  'toll-rock': 'dark',
  'frostspire-reach': 'cold',
  hush: 'cold',
  nodaway: 'calm',
  'moon-basin': 'cold',
  glasswrack: 'cold',
};

export interface PhraseNote {
  hertz: number;
  /** Seconds after the first note. */
  at: number;
  lasts: number;
}

/** Five notes that go their own way for each place, and a last one that comes home. */
export function phraseOf(placeId: string): { notes: PhraseNote[]; wave: OscillatorType } {
  const { scale, root, pace, wave } = MOODS[MOOD_OF[placeId] ?? 'calm'];
  let seed = 7;
  for (const letter of placeId) seed = (seed * 31 + letter.charCodeAt(0)) % 1_000_003;
  const roll = (of: number): number => {
    seed = (seed * 48_271 + 11) % 2_147_483_647;
    return seed % of;
  };
  const hertz = (step: number): number => root * 2 ** ((scale[step] ?? 0) / 12);
  const notes: PhraseNote[] = [];
  let step = roll(3);
  let at = 0;
  for (let i = 0; i < 5; i++) {
    notes.push({ hertz: hertz(step), at, lasts: pace * 2.5 });
    // Now and then it lingers.
    at += pace * (roll(3) === 0 ? 1.5 : 1);
    const by = 1 + roll(2);
    step += roll(2) === 0 ? by : -by;
    if (step < 0) step = by;
    if (step >= scale.length) step = scale.length - 1 - by;
  }
  notes.push({ hertz: hertz(roll(2) === 0 ? 0 : scale.length - 1), at, lasts: pace * 5 });
  return { notes, wave };
}

/** Quieter than any sound that tells the player something. */
const PEAK = 0.055;

export function arrivalRecipes(
  tone: Tone,
): Record<
  ArrivalEffect,
  (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number
> {
  return {
    /** `note` is the number of the place among those of the sea. */
    arrive: (kit, out, when, { note = 0 }) => {
      const { notes, wave } = phraseOf(SEA.places[note]?.id ?? '');
      let end = when;
      for (const { hertz, at, lasts } of notes) {
        const shape = { wave, attack: 0.03, decay: lasts };
        end = tone(kit, out, when + at, { ...shape, from: hertz, peak: PEAK });
        // The octave over it, softer, as a bell has.
        tone(kit, out, when + at, { ...shape, wave: 'sine', from: hertz * 2, peak: PEAK / 3 });
      }
      return end;
    },
  };
}

/** Seconds on a place before its phrase, so that sailing past a corner is no arrival. */
const SETTLES = 1.5;
/** Seconds away from a place before it greets one again. */
const AWAY = 300;

/** When a place's phrase is to be heard: on arriving, and not again for stepping off and on. */
export class Arrivals {
  private place: string | undefined;
  private since = 0;
  private readonly lastOn = new Map<string, number>();

  /** Told where the player is each moment; gives the place whose phrase begins now. */
  update(place: string | undefined, seconds: number): string | undefined {
    if (place !== this.place) {
      this.place = place;
      this.since = seconds;
    }
    if (place === undefined || seconds - this.since < SETTLES) return undefined;
    const last = this.lastOn.get(place);
    this.lastOn.set(place, seconds);
    return last === undefined || seconds - last > AWAY ? place : undefined;
  }
}
