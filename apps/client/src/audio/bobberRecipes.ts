import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/*
 * A voice for each bobber (task 5.61): one short word as it comes down on the water, and the
 * same again, higher, as it is bitten. What it is made of decides the sound, and its own id
 * the notes, so a new one has a voice without anybody writing it. It is always softer than
 * the bite itself, which tells the player something.
 */

export type BobberEffect = 'bobberLands' | 'bobberBites';

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;

export const VOICES = ['wood', 'glass', 'bell', 'reed', 'soft', 'animal', 'paper', 'fire'] as const;
export type Voice = (typeof VOICES)[number];

/** What a word in the id of a bobber is made of. The first that fits counts; whatever fits none is of wood. */
const MADE_OF: readonly (readonly [Voice, RegExp])[] = [
  ['glass', /^blown-|glass|globe|bottle|pearl|teapot|cup|berg|moon|jar|sky/],
  ['bell', /bell|bowl|scales|dial|gauge|tooth|hook|lamp|lantern|hands|held|star|kettle/],
  ['reed', /reed|whistl|god|weathercock|kite|foam|horn/],
  ['animal', /duck|turtle|crab|frog|whale|cat|dog|cuckoo|dawdler|sheep|minnow|stowaway|fish/],
  ['fire', /candle|volcano|dawn|smoked|hearth|slag|ember|wisp/],
  ['paper', /paper|letter|tag|roof|brolly|tie|pennant|quill|bloom/],
  ['soft', /dumpling|butter|toast|mitten|toe|belly|apple|cork|mobile/],
];

export const voiceOf = (bobberId: string): Voice =>
  MADE_OF.find(([, made]) => made.test(bobberId))?.[0] ?? 'wood';

const SCALE = [0, 2, 4, 7, 9, 12, 14, 16] as const;
/** The lowest note of each, in hertz. */
const ROOTS: Readonly<Record<Voice, number>> = {
  wood: 196,
  glass: 784,
  bell: 523,
  reed: 440,
  soft: 147,
  animal: 370,
  paper: 330,
  fire: 220,
};

/** The two or three notes of one bobber, in hertz. */
export function notesOf(bobberId: string): number[] {
  let seed = 11;
  for (const letter of bobberId) seed = (seed * 31 + letter.charCodeAt(0)) % 1_000_003;
  const roll = (of: number): number => {
    seed = (seed * 48_271 + 11) % 2_147_483_647;
    return seed % of;
  };
  const root = ROOTS[voiceOf(bobberId)];
  const count = 2 + roll(2);
  return Array.from({ length: count }, () => {
    const step = SCALE[roll(SCALE.length)] ?? 0;
    return root * 2 ** (step / 12);
  });
}

/** Under the quietest sound that tells the player something. */
const PEAK = 0.05;

export function bobberRecipes(
  tone: Tone,
  hiss: Hiss,
): Record<
  BobberEffect,
  (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number
> {
  const word = (kit: Kit, out: AudioNode, when: number, id: string, higher: number): number => {
    const voice = voiceOf(id);
    let end = when;
    notesOf(id).forEach((hertz, i) => {
      const from = hertz * higher;
      const at = when + i * (voice === 'glass' || voice === 'bell' ? 0.09 : 0.12);
      const note = (t: Omit<ToneShape, 'peak' | 'from'> & { peak?: number; from?: number }) => {
        end = Math.max(end, tone(kit, out, at, { peak: PEAK, from, ...t }));
      };
      switch (voice) {
        case 'wood':
          note({ wave: 'triangle', to: from * 0.8, glide: 0.04, attack: 0.003, decay: 0.09 });
          break;
        case 'glass':
          note({ attack: 0.003, decay: 0.45 });
          note({ from: from * 2.76, peak: PEAK / 4, attack: 0.002, decay: 0.2 });
          break;
        case 'bell':
          note({ wave: 'triangle', attack: 0.004, decay: 0.6 });
          note({ from: from * 2, peak: PEAK / 3, attack: 0.004, decay: 0.4 });
          break;
        case 'reed':
          note({ wave: 'triangle', to: from * 1.02, glide: 0.1, attack: 0.05, decay: 0.16 });
          break;
        case 'soft':
          note({ to: from * 0.6, glide: 0.09, attack: 0.01, decay: 0.13 });
          break;
        case 'animal':
          note({ wave: 'triangle', to: from * 1.45, glide: 0.06, attack: 0.008, decay: 0.09 });
          break;
        case 'paper':
        case 'fire': {
          const [low, high] = voice === 'fire' ? [500, 1100] : [1800, 3600];
          const rustle = { filter: 'bandpass' as const, from: low, to: high, glide: 0.06 };
          hiss(kit, out, at, { ...rustle, peak: PEAK, attack: 0.008, decay: 0.07 });
          note({ peak: PEAK / 2, attack: 0.01, decay: 0.12 });
        }
      }
    });
    return end;
  };
  return {
    bobberLands: (kit, out, when, { of = '' }) => word(kit, out, when + 0.12, of, 1),
    bobberBites: (kit, out, when, { of = '' }) => word(kit, out, when + 0.2, of, 1.5),
  };
}
