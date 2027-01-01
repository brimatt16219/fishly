import { type ArrivalEffect, arrivalRecipes } from './arrivalRecipes';
import { type BellowsEffect, bellowsRecipes } from './bellowsRecipes';
import { type BirdEffect, birdRecipes } from './birdRecipes';
import { type BobberEffect, bobberRecipes } from './bobberRecipes';
import { type BossEffect, bossRecipes } from './bossRecipes';
import { type CalderaEffect, calderaRecipes } from './calderaRecipes';
import { type CallEffect, callRecipes } from './callRecipes';
import { type CaveEffect, caveRecipes } from './caveRecipes';
import { type ChoirEffect, choirRecipes } from './choirRecipes';
import { type DanglesEffect, danglesRecipes } from './danglesRecipes';
import { type DaylightEffect, daylightRecipes } from './daylightRecipes';
import { type DuskquillEffect, duskquillRecipes } from './duskquillRecipes';
import { type EmberEffect, emberRecipes } from './emberRecipes';
import { type FightEffect, fightRecipes } from './fightRecipes';
import { type GloweringEffect, gloweringRecipes } from './gloweringRecipes';
import { type GodsdeepEffect, godsdeepRecipes } from './godsdeepRecipes';
import { type HalfPintEffect, halfPintRecipes } from './halfPintRecipes';
import { type HarbourEffect, harbourRecipes } from './harbourRecipes';
import { type HighlornEffect, highlornRecipes } from './highlornRecipes';
import { type HuntSound, huntRecipes } from './huntRecipes';
import { type InsideEffect, insideRecipes } from './insideRecipes';
import { type LashEffect, lashRecipes } from './lashRecipes';
import { type LongwhileEffect, longwhileRecipes } from './longwhileRecipes';
import { type MidwayEffect, midwayRecipes } from './midwayRecipes';
import { type MomentEffect, momentRecipes } from './momentRecipes';
import { type PetEffect, petRecipes } from './petRecipes';
import { type QuarterEffect, quarterRecipes } from './quarterholmRecipes';
import { type RarityEffect, rarityRecipes } from './rarityRecipes';
import { type ReachEffect, reachRecipes } from './reachRecipes';
import { type RestEffect, restRecipes } from './restRecipes';
import { type SkyEffect, skyRecipes } from './skyRecipes';
import { type SlagwaterEffect, slagwaterRecipes } from './slagwaterRecipes';
import { type SmallEffect, smallRecipes } from './smallRecipes';
import { type StormEffect, stormRecipes } from './stormRecipes';
import type { Surface } from './surface';
import { type SwallowEffect, swallowRecipes } from './swallowRecipes';
import { type SwelterEffect, swelterRecipes } from './swelterRecipes';
import { type ThunderhearthEffect, thunderhearthRecipes } from './thunderhearthRecipes';
import { type ToyEffect, toyRecipes } from './toyRecipes';
import { type WanderEffect, wanderRecipes } from './wanderRecipes';
import { type WorksEffect, worksRecipes } from './worksRecipes';

/**
 * Fishly's sound effects, made in code from tones and filtered noise, the
 * way its font and icons are drawn in code. Each recipe schedules its own
 * short-lived nodes at a time and lets them go; nothing is downloaded.
 * Recipes take any audio context, so they can also be drawn offline to check.
 */

export interface Kit {
  context: BaseAudioContext;
  /** Two seconds of white noise, shared by every recipe. */
  noise: AudioBuffer;
}

export function makeNoise(context: BaseAudioContext): AudioBuffer {
  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

/** Quiet enough to stop at without a click. */
const SILENT = 0.0001;

function shape(
  gain: AudioParam,
  when: number,
  attack: number,
  peak: number,
  decay: number,
): number {
  gain.setValueAtTime(SILENT, when);
  gain.exponentialRampToValueAtTime(Math.max(peak, SILENT * 2), when + attack);
  gain.exponentialRampToValueAtTime(SILENT, when + attack + decay);
  return when + attack + decay;
}

export interface ToneShape {
  wave?: OscillatorType;
  from: number;
  to?: number;
  /** Seconds the pitch takes to slide from `from` to `to`. */
  glide?: number;
  peak: number;
  attack?: number;
  decay: number;
}

export function tone(kit: Kit, out: AudioNode, when: number, t: ToneShape): number {
  const { context } = kit;
  const oscillator = context.createOscillator();
  oscillator.type = t.wave ?? 'sine';
  oscillator.frequency.setValueAtTime(t.from, when);
  if (t.to !== undefined) {
    oscillator.frequency.exponentialRampToValueAtTime(t.to, when + (t.glide ?? t.decay));
  }
  const gain = context.createGain();
  const end = shape(gain.gain, when, t.attack ?? 0.005, t.peak, t.decay);
  oscillator.connect(gain).connect(out);
  oscillator.start(when);
  oscillator.stop(end + 0.02);
  return end;
}

export interface HissShape {
  filter: BiquadFilterType;
  from: number;
  to?: number;
  glide?: number;
  q?: number;
  peak: number;
  attack?: number;
  decay: number;
}

function hiss(kit: Kit, out: AudioNode, when: number, h: HissShape): number {
  const { context, noise } = kit;
  const source = context.createBufferSource();
  source.buffer = noise;
  const filter = context.createBiquadFilter();
  filter.type = h.filter;
  filter.Q.value = h.q ?? 0.8;
  filter.frequency.setValueAtTime(h.from, when);
  if (h.to !== undefined)
    filter.frequency.exponentialRampToValueAtTime(h.to, when + (h.glide ?? h.decay));
  const gain = context.createGain();
  const end = shape(gain.gain, when, h.attack ?? 0.005, h.peak, h.decay);
  source.connect(filter).connect(gain).connect(out);
  // A different stretch of the noise each time, so repeats do not sound alike.
  source.start(when, Math.random() * (noise.duration - 1));
  source.stop(end + 0.02);
  return end;
}

/** A few notes one after another, for the catch and a new level. */
function notes(
  kit: Kit,
  out: AudioNode,
  when: number,
  pitches: readonly number[],
  gap: number,
  wave: OscillatorType,
  peak: number,
  decay: number,
): number {
  let end = when;
  pitches.forEach((pitch, i) => {
    end = Math.max(end, tone(kit, out, when + i * gap, { wave, from: pitch, peak, decay }));
  });
  return end;
}

/** Note pitches, in hertz. */
const G3 = 196;
const C4 = 261.63;
const F4 = 349.23;
const G4 = 392;
const A4 = 440;
const B4 = 493.88;
const C5 = 523.25;
const D5 = 587.33;
const E5 = 659.25;
const G5 = 783.99;
const B5 = 987.77;
const C6 = 1046.5;
const D6 = 1174.66;
const E6 = 1318.51;
const G6 = 1567.98;

export type Effect =
  | InsideEffect
  | ReachEffect
  | LashEffect
  | 'whistle'
  | 'cast'
  | 'plunk'
  | 'nibble'
  | 'bite'
  | 'hook'
  | 'click-fast'
  | 'click-slow'
  | 'landed'
  | 'reveal'
  | 'escape'
  | 'button'
  | 'coin'
  | 'level'
  | 'stamp'
  | 'coat'
  | 'part'
  | 'relic'
  | 'tug'
  | 'hammer'
  | 'whisper'
  | 'special'
  | 'page'
  | 'bell'
  | 'gull'
  | 'haul'
  | 'dig'
  | 'chest'
  | 'questTaken'
  | 'questStep'
  | 'questDone'
  | 'pickUp'
  | 'stoneTurn'
  | 'stoneRight'
  | 'bowl'
  | 'bowlWrong'
  | 'clap'
  | 'cheer'
  | 'laugh'
  | 'spiritBell'
  | 'spiritToll'
  | 'doorBell'
  | 'step'
  | BossEffect
  | HuntSound
  | BellowsEffect
  | CaveEffect
  | HighlornEffect
  | WorksEffect
  | HarbourEffect
  | LongwhileEffect
  | DuskquillEffect
  | ThunderhearthEffect
  | GloweringEffect
  | CalderaEffect
  | SlagwaterEffect
  | MidwayEffect
  | SmallEffect
  | ToyEffect
  | SkyEffect
  | RestEffect
  | BirdEffect
  | PetEffect
  | FightEffect
  | MomentEffect
  | ArrivalEffect
  | EmberEffect
  | StormEffect
  | ChoirEffect
  | GodsdeepEffect
  | SwelterEffect
  | DaylightEffect
  | DanglesEffect
  | QuarterEffect
  | WanderEffect
  | SwallowEffect
  | HalfPintEffect
  | RarityEffect
  | CallEffect
  | BobberEffect;

export interface EffectOptions {
  /** Bigger is a bigger fish or a harder throw: 1 to 3. */
  size?: number;
  surface?: Surface;
  /** Which of the five bowls is struck: 0 to 4, from the lowest note to the highest. For a rarity, `toldNote`. */
  note?: number;
  /** Whose voice it is: the id of a bobber. */
  of?: string;
}

/** Six claps, no two quite alike. */
function clap(kit: Kit, out: AudioNode, when: number): number {
  let end = when;
  for (let i = 0; i < 6; i++) {
    end = hiss(kit, out, when + 0.2 + i * 0.4, {
      filter: 'bandpass',
      from: 1500 + Math.random() * 500,
      q: 1.4,
      peak: 0.3,
      attack: 0.002,
      decay: 0.07,
    });
  }
  return end;
}

/** Two short whoops, rising. */
function cheer(kit: Kit, out: AudioNode, when: number): number {
  let end = when;
  for (const [after, from, to] of [
    [0.1, 330, 620],
    [1.1, 370, 740],
  ] as const) {
    end = tone(kit, out, when + after, {
      wave: 'triangle',
      from,
      to,
      glide: 0.28,
      peak: 0.12,
      attack: 0.04,
      decay: 0.42,
    });
  }
  return end;
}

/** A run of short notes, falling. */
function laugh(kit: Kit, out: AudioNode, when: number): number {
  let end = when;
  for (let i = 0; i < 7; i++) {
    const pitch = 520 - i * 26;
    end = tone(kit, out, when + 0.1 + i * 0.17, {
      wave: 'triangle',
      from: pitch * 1.15,
      to: pitch * 0.85,
      glide: 0.09,
      peak: 0.1,
      attack: 0.015,
      decay: 0.11,
    });
  }
  return end;
}

/** A bell of some tons, `loud` of its loudest and dying over `long` seconds. */
function greatBell(kit: Kit, out: AudioNode, when: number, loud: number, long: number): number {
  const hum = 73.4;
  hiss(kit, out, when, {
    filter: 'lowpass',
    from: 420,
    peak: 0.3 * loud,
    attack: 0.004,
    decay: 0.12,
  });
  let end = when;
  // How far over the hum each note lies, how loud it is and what share of the whole it lasts.
  for (const [up, peak, lasts, apart] of [
    [1, 0.26, 1, 0.35],
    [2, 0.2, 0.8, 0.6],
    [2.4, 0.11, 0.55, 0.9],
    [3, 0.07, 0.42, 1.1],
    [4, 0.075, 0.34, 1.5],
    [5.33, 0.03, 0.2, 2.2],
  ] as const) {
    const decay = long * lasts;
    const attack = up === 1 ? 0.09 : 0.006;
    tone(kit, out, when, { from: hum * up, peak: peak * loud, attack, decay });
    const twin = { from: hum * up + apart, peak: peak * loud * 0.55, attack, decay };
    end = Math.max(end, tone(kit, out, when, twin));
  }
  return end;
}

type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

function step(kit: Kit, out: AudioNode, when: number, surface: Surface): number {
  // Each step a little different, as feet are.
  const vary = 0.85 + Math.random() * 0.3;
  switch (surface) {
    case 'boards':
      tone(kit, out, when, { from: 150 * vary, to: 90, peak: 0.1, decay: 0.07 });
      return hiss(kit, out, when, { filter: 'lowpass', from: 900 * vary, peak: 0.1, decay: 0.06 });
    case 'stone':
      return hiss(kit, out, when, {
        filter: 'bandpass',
        from: 2600 * vary,
        q: 1.6,
        peak: 0.3,
        decay: 0.035,
      });
    case 'grass':
      return hiss(kit, out, when, {
        filter: 'bandpass',
        from: 3200 * vary,
        to: 2000,
        q: 0.7,
        peak: 0.17,
        attack: 0.015,
        decay: 0.09,
      });
    case 'sand':
      return hiss(kit, out, when, {
        filter: 'lowpass',
        from: 1400 * vary,
        to: 700,
        peak: 0.22,
        attack: 0.02,
        decay: 0.11,
      });
    case 'water':
      tone(kit, out, when + 0.03, { from: 420 * vary, to: 260, peak: 0.1, decay: 0.08 });
      return hiss(kit, out, when, {
        filter: 'bandpass',
        from: 1100 * vary,
        to: 600,
        q: 0.9,
        peak: 0.3,
        attack: 0.02,
        decay: 0.18,
      });
  }
}

/** What the five bowls ring: notes any few of which sound well together. */
const BOWL_NOTES = [F4, G4, A4, C5, D5] as const;

function bowlNote(note: number): number {
  return BOWL_NOTES[Math.max(0, Math.min(BOWL_NOTES.length - 1, Math.round(note)))] ?? F4;
}

const RECIPES: Record<Effect, Recipe> = {
  clap,
  cheer,
  laugh,
  // A swish of the rod, harder for a longer throw.
  cast: (kit, out, when, { size = 2 }) =>
    hiss(kit, out, when, {
      filter: 'bandpass',
      from: 500,
      to: 2400 + size * 400,
      glide: 0.22,
      q: 1.2,
      peak: 0.4 + size * 0.14,
      attack: 0.06,
      decay: 0.28,
    }),
  gull: (kit, out, when) => {
    gull(kit, out, when, 1.6);
    return when + 0.55;
  },
  // Something wet and wooden lifted over the side.
  haul: (kit, out, when) => {
    hiss(kit, out, when, { filter: 'bandpass', from: 900, to: 500, peak: 0.28, decay: 0.2 });
    tone(kit, out, when + 0.12, { from: 210, to: 130, peak: 0.2, decay: 0.09 });
    return notes(kit, out, when + 0.24, [G5, C6], 0.08, 'square', 0.08, 0.2);
  },
  // Three scoops of a shovel in sand, and a knock on wood.
  dig: (kit, out, when) => {
    for (let i = 0; i < 3; i++) {
      hiss(kit, out, when + i * 0.17, {
        filter: 'lowpass',
        from: 1900,
        to: 700,
        peak: 0.3,
        attack: 0.02,
        decay: 0.12,
      });
    }
    return tone(kit, out, when + 0.55, { from: 190, to: 120, peak: 0.3, decay: 0.12 });
  },
  // A lid creaking back, and what is inside catching the light.
  chest: (kit, out, when) => {
    tone(kit, out, when, {
      wave: 'triangle',
      from: 150,
      to: 330,
      glide: 0.25,
      peak: 0.14,
      attack: 0.04,
      decay: 0.24,
    });
    return notes(kit, out, when + 0.25, [G5, C6, E6, G6], 0.08, 'square', 0.1, 0.4);
  },
  // The bobber landing: a little bloop and a splash.
  plunk: (kit, out, when) => {
    tone(kit, out, when, { from: 620, to: 190, glide: 0.1, peak: 0.3, decay: 0.13 });
    return hiss(kit, out, when, { filter: 'lowpass', from: 1800, to: 600, peak: 0.2, decay: 0.22 });
  },
  nibble: (kit, out, when) => tone(kit, out, when, { from: 900, to: 520, peak: 0.16, decay: 0.06 }),
  // The bite: deeper and longer for a bigger splash.
  bite: (kit, out, when, { size = 1 }) => {
    const big = Math.max(1, Math.min(3, size));
    tone(kit, out, when, {
      from: 760 - big * 170,
      to: 260 - big * 55,
      glide: 0.08 + big * 0.04,
      peak: 0.32 + big * 0.06,
      decay: 0.12 + big * 0.06,
    });
    if (big === 3) tone(kit, out, when, { from: 110, to: 55, peak: 0.3, decay: 0.3 });
    return hiss(kit, out, when, {
      filter: 'lowpass',
      from: 2400 + big * 500,
      to: 500,
      peak: 0.22 + big * 0.06,
      attack: 0.01,
      decay: 0.18 + big * 0.14,
    });
  },
  // The line going tight as the hook sets.
  hook: (kit, out, when) => {
    tone(kit, out, when, {
      wave: 'triangle',
      from: 1100,
      to: 2300,
      glide: 0.12,
      peak: 0.18,
      decay: 0.2,
    });
    return hiss(kit, out, when, { filter: 'highpass', from: 3500, peak: 0.12, decay: 0.15 });
  },
  // One click of the reel's ratchet: bright while reeling in, duller while the fish pulls.
  'click-fast': (kit, out, when) =>
    hiss(kit, out, when, {
      filter: 'bandpass',
      from: 3400,
      q: 3,
      peak: 0.35,
      attack: 0.001,
      decay: 0.014,
    }),
  'click-slow': (kit, out, when) =>
    hiss(kit, out, when, {
      filter: 'bandpass',
      from: 1900,
      q: 3,
      peak: 0.45,
      attack: 0.001,
      decay: 0.02,
    }),
  // The fish lifted clear of the water.
  landed: (kit, out, when) => {
    tone(kit, out, when + 0.05, { from: 220, to: 640, glide: 0.18, peak: 0.25, decay: 0.2 });
    return hiss(kit, out, when, {
      filter: 'lowpass',
      from: 3200,
      to: 700,
      peak: 0.4,
      attack: 0.01,
      decay: 0.5,
    });
  },
  // The catch card: a short bright run of notes.
  reveal: (kit, out, when) => notes(kit, out, when, [C5, E5, G5, C6], 0.08, 'triangle', 0.22, 0.28),
  // The line snapping, and a falling note.
  escape: (kit, out, when) => {
    hiss(kit, out, when, { filter: 'highpass', from: 4200, peak: 0.3, attack: 0.001, decay: 0.05 });
    return tone(kit, out, when + 0.06, {
      wave: 'triangle',
      from: 620,
      to: 210,
      glide: 0.35,
      peak: 0.18,
      decay: 0.38,
    });
  },
  button: (kit, out, when) =>
    tone(kit, out, when, {
      wave: 'triangle',
      from: 1500,
      to: 1200,
      peak: 0.12,
      attack: 0.002,
      decay: 0.035,
    }),
  coin: (kit, out, when) => notes(kit, out, when, [B5, E6], 0.07, 'square', 0.1, 0.22),
  level: (kit, out, when) => notes(kit, out, when, [G5, B5, D6, G6], 0.11, 'sine', 0.25, 0.6),
  // A rubber stamp coming down on the card, and a bright double note.
  stamp: (kit, out, when) => {
    hiss(kit, out, when, { filter: 'lowpass', from: 900, peak: 0.5, attack: 0.001, decay: 0.07 });
    tone(kit, out, when, { from: 160, to: 70, glide: 0.08, peak: 0.35, decay: 0.12 });
    return notes(kit, out, when + 0.1, [E6, G6], 0.06, 'square', 0.08, 0.2);
  },
  // A fish in a coat: a quick glassy turn of notes over the reveal.
  coat: (kit, out, when) => notes(kit, out, when, [E6, B5, G6], 0.09, 'sine', 0.16, 0.45),
  // A crafting part beside the fish: a dry click and one short note.
  part: (kit, out, when) => {
    hiss(kit, out, when, { filter: 'bandpass', from: 3400, q: 2, peak: 0.22, decay: 0.03 });
    return tone(kit, out, when + 0.05, { wave: 'triangle', from: D5, peak: 0.14, decay: 0.16 });
  },
  // A relic: two low notes that beat against each other.
  relic: (kit, out, when) => {
    tone(kit, out, when, { from: 164, peak: 0.24, attack: 0.03, decay: 1.1 });
    return tone(kit, out, when, { from: 169, peak: 0.24, attack: 0.03, decay: 1.1 });
  },
  // Something made at the workbench: two knocks on oak, the second home.
  hammer: (kit, out, when) => {
    for (const [after, from] of [
      [0, 210],
      [0.17, 260],
    ] as const) {
      hiss(kit, out, when + after, {
        filter: 'bandpass',
        from: 1800,
        q: 1.4,
        peak: 0.4,
        decay: 0.04,
      });
      tone(kit, out, when + after, { from, to: 120, glide: 0.05, peak: 0.34, decay: 0.09 });
    }
    return when + 0.32;
  },
  // The altar takes a relic: a breath that sinks through the stone, then a soft bell.
  whisper: (kit, out, when) => {
    hiss(kit, out, when, {
      filter: 'bandpass',
      from: 2600,
      to: 500,
      glide: 0.8,
      q: 3,
      peak: 0.22,
      attack: 0.25,
      decay: 0.7,
    });
    tone(kit, out, when + 0.85, { from: 523, peak: 0.16, attack: 0.02, decay: 1 });
    return tone(kit, out, when + 0.85, { from: 1318, peak: 0.05, attack: 0.02, decay: 0.7 });
  },
  // The rod pulls at the fish: one short tick.
  tug: (kit, out, when) =>
    tone(kit, out, when, {
      wave: 'square',
      from: 880,
      to: 440,
      glide: 0.03,
      peak: 0.07,
      decay: 0.05,
    }),
  // A Shiny or Blessed fish: a low swell under a long climbing run, then a held chord.
  special: (kit, out, when) => {
    tone(kit, out, when, { from: 130, to: 262, glide: 0.5, peak: 0.28, attack: 0.05, decay: 0.7 });
    notes(kit, out, when, [G5, B5, D6, E6, G6], 0.08, 'triangle', 0.2, 0.35);
    notes(kit, out, when + 0.42, [C6, E6, G6], 0.02, 'sine', 0.14, 1);
    return notes(kit, out, when + 0.55, [G6, E6, G6], 0.12, 'square', 0.04, 0.3);
  },
  // A page of the book finished: a rising run, landing on a held chord note.
  page: (kit, out, when) =>
    notes(kit, out, when, [C5, E5, G5, C6, E6, G6], 0.09, 'triangle', 0.2, 0.7),
  // A ship's bell, struck twice: a boat has come round to the dock.
  bell: (kit, out, when) => {
    let end = when;
    for (const [after, peak] of [
      [0, 0.2],
      [0.24, 0.15],
    ] as const) {
      // The upper notes of a bell are not whole steps of the lowest.
      tone(kit, out, when + after, { from: 1244, peak, attack: 0.002, decay: 0.9 });
      tone(kit, out, when + after, { from: 2986, peak: peak * 0.4, attack: 0.001, decay: 0.35 });
      end = tone(kit, out, when + after, { from: 5240, peak: peak * 0.15, decay: 0.12 });
    }
    return Math.max(end, when + 1.15);
  },
  // A quest taken on: a sheet of paper unfolded, and two warm notes rising.
  questTaken: (kit, out, when) => {
    for (const [after, peak] of [
      [0, 0.18],
      [0.09, 0.12],
    ] as const) {
      hiss(kit, out, when + after, {
        filter: 'bandpass',
        from: 2600,
        to: 5200,
        q: 0.9,
        peak,
        attack: 0.02,
        decay: 0.07,
      });
    }
    // An octave below each note goes a softer one, for warmth.
    notes(kit, out, when + 0.08, [G3, C4], 0.15, 'sine', 0.11, 0.4);
    return notes(kit, out, when + 0.08, [G4, C5], 0.15, 'triangle', 0.21, 0.4);
  },
  // A step of a quest done: a tick, and a quick hop upwards.
  questStep: (kit, out, when) => {
    hiss(kit, out, when, {
      filter: 'highpass',
      from: 5000,
      peak: 0.15,
      attack: 0.001,
      decay: 0.02,
    });
    return notes(kit, out, when, [G5, D6], 0.06, 'triangle', 0.2, 0.18);
  },
  // A quest done: a small proud tune, its last note held over a chord.
  questDone: (kit, out, when) => {
    notes(kit, out, when, [C5, E5, D5, G5], 0.1, 'triangle', 0.28, 0.24);
    notes(kit, out, when, [C4, G3], 0.2, 'triangle', 0.14, 0.26);
    notes(kit, out, when + 0.42, [C4, E5, G5], 0, 'triangle', 0.13, 0.46);
    return tone(kit, out, when + 0.42, { wave: 'triangle', from: C6, peak: 0.3, decay: 0.46 });
  },
  // Something small picked up: a string plucked, its bright edge gone at once.
  pickUp: (kit, out, when) => {
    tone(kit, out, when, { from: E6, peak: 0.12, attack: 0.002, decay: 0.05 });
    return tone(kit, out, when, {
      wave: 'triangle',
      from: E5,
      peak: 0.27,
      attack: 0.002,
      decay: 0.18,
    });
  },
  // A kettle as wide as a house comes to the boil: breath first, then a note that climbs and wavers.
  whistle: (kit, out, when) => {
    hiss(kit, out, when, {
      filter: 'bandpass',
      from: 1400,
      to: 3200,
      glide: 3,
      q: 3,
      peak: 0.16,
      attack: 1.2,
      decay: 2.8,
    });
    for (const [apart, peak] of [
      [1, 0.075],
      [1.012, 0.05],
      [2.01, 0.018],
    ] as const) {
      const pitch = B5 * apart;
      const climb = { from: pitch * 0.72, to: pitch * 1.18, glide: 2.6 };
      tone(kit, out, when + 0.25, { ...climb, peak, attack: 1.1, decay: 2.7 });
    }
    return when + 4.1;
  },
  // Stone ground round on stone: low grains crowding together, and the weight of it settling.
  stoneTurn: (kit, out, when) => {
    for (let i = 0; i < 8; i++) {
      // It sticks and gives, so no two grains are alike or evenly apart.
      const vary = 0.75 + Math.random() * 0.5;
      const at = when + (i + Math.random() * 0.6) * 0.032;
      hiss(kit, out, at, {
        filter: 'bandpass',
        from: 300 * vary,
        q: 0.9,
        peak: 0.55 * vary,
        attack: 0.015,
        decay: 0.11,
      });
      hiss(kit, out, at, { filter: 'bandpass', from: 1200 * vary, q: 2, peak: 0.14, decay: 0.05 });
    }
    return tone(kit, out, when + 0.27, { from: 130, to: 80, peak: 0.26, decay: 0.1 });
  },
  // A stone owl come right: it hoots, a short note and a longer lower one, and a chime answers.
  stoneRight: (kit, out, when) => {
    for (const [after, pitch, decay] of [
      [0, B4, 0.11],
      [0.17, G4, 0.3],
    ] as const) {
      const hoot = { from: pitch, to: pitch * 0.94, attack: 0.04, decay };
      tone(kit, out, when + after, { ...hoot, peak: 0.22 });
      // Breath, as when blowing over the neck of a bottle.
      hiss(kit, out, when + after, { ...hoot, filter: 'bandpass', q: 5, peak: 0.12 });
    }
    return notes(kit, out, when + 0.22, [D6, G6], 0.07, 'sine', 0.07, 0.5);
  },
  // A bronze bowl struck. Like a bell's, its upper notes are not whole steps
  // of the lowest. Each is two tones a hair apart, which drift in and out of
  // step as they die away: that is the shimmer.
  bowl: (kit, out, when, { note = 0 }) => {
    const pitch = bowlNote(note);
    hiss(kit, out, when, { filter: 'bandpass', from: 1500, peak: 0.2, attack: 0.002, decay: 0.03 });
    let end = when;
    for (const [up, apart, peak, decay] of [
      [1, 1.7, 0.145, 2.6],
      [2.71, 3.1, 0.055, 1.6],
      [5.15, 4.6, 0.018, 0.8],
    ] as const) {
      tone(kit, out, when, { from: pitch * up, peak, decay });
      const second = { from: pitch * up + apart, peak: peak * 0.5, decay };
      end = Math.max(end, tone(kit, out, when, second));
    }
    return end;
  },
  // A bowl struck out of turn: a dull knock, and its note gone flat and stopped by a hand.
  bowlWrong: (kit, out, when, { note = 0 }) => {
    const pitch = bowlNote(note) * 0.96;
    hiss(kit, out, when, { filter: 'lowpass', from: 800, peak: 0.45, attack: 0.002, decay: 0.05 });
    tone(kit, out, when, { from: pitch * 2.71, peak: 0.06, decay: 0.07 });
    tone(kit, out, when, { from: 190, to: 95, glide: 0.08, peak: 0.34, decay: 0.12 });
    return tone(kit, out, when, { from: pitch, peak: 0.18, decay: 0.13 });
  },
  // The spirit bell: far larger, lower and longer than any other sound there
  // is. A soft blow, a hum that comes up after it, and upper notes that die
  // one after another, each beating slowly against its twin.
  spiritBell: (kit, out, when) => greatBell(kit, out, when, 1, 8),
  // The same bell touched, not struck: time is running out.
  spiritToll: (kit, out, when) => greatBell(kit, out, when, 0.42, 3.2),
  // A small bell by a door that is not there. Each house has a note of its own.
  doorBell: (kit, out, when, { note = 0 }) => {
    const pitch = [988, 1175, 1319, 1480, 1760][note] ?? 988;
    let end = when;
    for (const after of [0, 0.16, 0.34]) {
      tone(kit, out, when + after, { from: pitch, peak: 0.1, attack: 0.002, decay: 0.5 });
      end = tone(kit, out, when + after, { from: pitch * 2.76, peak: 0.03, decay: 0.2 });
    }
    return Math.max(end, when + 0.9);
  },
  step: (kit, out, when, { surface = 'grass' }) => step(kit, out, when, surface),
  ...bossRecipes(tone, hiss),
  ...huntRecipes(tone, hiss),
  ...calderaRecipes(tone, hiss),
  ...insideRecipes(tone, hiss),
  ...reachRecipes(tone, hiss),
  ...stormRecipes(tone, hiss),
  ...choirRecipes(tone, hiss),
  ...godsdeepRecipes(tone, hiss),
  ...swelterRecipes(tone, hiss),
  ...daylightRecipes(tone, hiss),
  ...danglesRecipes(tone, hiss),
  ...lashRecipes(tone, hiss),
  ...slagwaterRecipes(tone, hiss),
  ...bellowsRecipes(tone, hiss),
  ...caveRecipes(tone, hiss),
  ...highlornRecipes(tone, hiss),
  ...midwayRecipes(tone, hiss),
  ...smallRecipes(tone, hiss),
  ...toyRecipes(tone, hiss),
  ...skyRecipes(tone, hiss),
  ...restRecipes(tone, hiss),
  ...birdRecipes(tone, hiss),
  ...petRecipes(tone, hiss),
  ...fightRecipes(tone, hiss),
  ...momentRecipes(tone, hiss),
  ...arrivalRecipes(tone),
  ...emberRecipes(tone, hiss),
  ...quarterRecipes(tone, hiss),
  ...wanderRecipes(tone, hiss),
  ...swallowRecipes(tone, hiss),
  ...halfPintRecipes(tone, hiss),
  ...rarityRecipes(tone, hiss),
  ...callRecipes(tone, hiss),
  ...bobberRecipes(tone, hiss),
  ...worksRecipes(tone, hiss),
  ...harbourRecipes(tone, hiss),
  ...longwhileRecipes(tone, hiss),
  ...duskquillRecipes(tone, hiss),
  ...thunderhearthRecipes(tone, hiss),
  ...gloweringRecipes(tone, hiss),
};

/** Schedules an effect into `out` and gives the time it ends. */
export function playEffect(
  kit: Kit,
  out: AudioNode,
  effect: Effect,
  when: number,
  options: EffectOptions = {},
): number {
  return RECIPES[effect](kit, out, when, options);
}

export const EFFECTS = Object.keys(RECIPES) as Effect[];

/** Loudness of the hardest rain: under everything else in the game. */
const RAIN_PEAK = 0.075;

/**
 * Rain, for as long as it lasts: soft noise with the top and bottom taken
 * off. Two layers run at different speeds, so that the two seconds of noise
 * they are cut from are never heard going round. Gives the gain that says
 * how hard it rains, and a way to stop it.
 */
export function rainBed(kit: Kit, out: AudioNode): { level: GainNode; stop: () => void } {
  const { context, noise } = kit;
  const level = context.createGain();
  level.gain.value = 0;
  const layers = [
    { rate: 1, filter: 'bandpass', at: 1500, q: 0.45, gain: RAIN_PEAK },
    { rate: 0.71, filter: 'lowpass', at: 520, q: 0.3, gain: RAIN_PEAK * 0.9 },
  ] as const;
  const sources = layers.map((layer) => {
    const source = context.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    source.playbackRate.value = layer.rate;
    const filter = context.createBiquadFilter();
    filter.type = layer.filter;
    filter.frequency.value = layer.at;
    filter.Q.value = layer.q;
    const gain = context.createGain();
    gain.gain.value = layer.gain;
    source.connect(filter).connect(gain).connect(level);
    source.start(context.currentTime, Math.random());
    return source;
  });
  level.connect(out);
  return {
    level,
    stop: () => {
      for (const source of sources) source.stop();
      level.disconnect();
    },
  };
}

/** Thunder, rolling away. A `near` stroke, up to 1, opens with a crack and is louder. */
export function thunder(kit: Kit, out: AudioNode, when: number, near: number): number {
  const loud = 0.16 + 0.24 * near;
  if (near > 0.6) {
    hiss(kit, out, when, {
      filter: 'bandpass',
      from: 1400,
      to: 300,
      glide: 0.3,
      q: 0.5,
      peak: loud * 0.7,
      attack: 0.004,
      decay: 0.35,
    });
  }
  // A few rolls, each lower and quieter, running into one another.
  let end = when;
  for (let roll = 0; roll < 4; roll++) {
    const at = when + 0.05 + roll * (0.38 + Math.random() * 0.25);
    end = hiss(kit, out, at, {
      filter: 'lowpass',
      from: 260 - roll * 35,
      to: 70,
      glide: 0.9,
      peak: loud * (1.5 - roll * 0.28),
      attack: 0.06 + 0.1 * (1 - near),
      decay: 0.8,
    });
  }
  return end;
}

/** A gull's call: two falling cries. */
export function gull(kit: Kit, out: AudioNode, when: number, loudness: number): void {
  const pitch = 1500 + Math.random() * 500;
  for (let i = 0; i < 2; i++) {
    const at = when + i * 0.28;
    tone(kit, out, at, {
      wave: 'triangle',
      from: pitch,
      to: pitch * 0.62,
      glide: 0.22,
      peak: 0.08 * loudness,
      attack: 0.03,
      decay: 0.22,
    });
  }
}

/** A cricket's chirp: a few fast pulses of a high note. */
export function cricket(kit: Kit, out: AudioNode, when: number, loudness: number): void {
  const pitch = 4300 + Math.random() * 600;
  for (let i = 0; i < 3; i++) {
    tone(kit, out, when + i * 0.045, {
      from: pitch,
      peak: 0.03 * loudness,
      attack: 0.004,
      decay: 0.03,
    });
  }
}
