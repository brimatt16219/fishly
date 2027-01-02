import { type LookSound, lookSounds } from './lookSounds';
import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** What rods do at the reel that one can see, and hears as well (`effects/moments`). */
export type MomentEffect =
  | 'giftSign'
  | LookSound
  | 'momentWave'
  | 'momentFull'
  | 'momentShot'
  | 'momentDrops'
  | 'momentCaught'
  | 'momentLamp'
  | 'momentLamps'
  | 'momentLidUp'
  | 'momentLid'
  | 'momentHandUp'
  | 'momentHand'
  | 'momentShip'
  | 'momentCrumb'
  | 'momentConker'
  | 'momentKnock'
  | 'momentHush'
  | 'momentSecond'
  | 'momentPocket'
  | 'momentRope'
  | 'momentGrapnel'
  | 'momentNote'
  | 'momentAsleep'
  | 'momentDream'
  | 'momentTap'
  | 'momentWrung'
  | 'momentRings'
  | 'momentDrawn'
  | 'momentDrink'
  | 'momentCopy'
  | 'momentHalf'
  | 'momentWhirl'
  | 'momentWhirled'
  | 'momentLoaded'
  | 'momentSprat'
  | 'momentGift'
  | 'momentFind'
  | 'momentRing'
  | 'momentRow'
  | 'momentBlow'
  | 'momentBroken'
  | 'momentPiece'
  | 'momentWhole'
  | 'momentThrown'
  | 'momentParried'
  | 'momentStruck'
  | 'momentSteam'
  | 'momentOpened'
  | 'momentBounce'
  | 'momentSunk'
  | 'momentGrumble'
  | 'momentBolt'
  | 'momentAnswer'
  | 'momentGuard'
  | 'momentLunge'
  | 'momentPinned'
  | 'momentHoist'
  | 'momentStone'
  | 'momentDark'
  | 'momentTrue'
  | 'momentFooled'
  | 'momentTwo'
  | 'momentTurned'
  | 'momentPetal'
  | 'momentGust'
  | 'momentIce'
  | 'momentSigns'
  | 'momentSign'
  | 'momentOrder'
  | 'momentMoon'
  | 'momentEclipse'
  | 'momentPost'
  | 'momentFork'
  | 'momentFuse'
  | 'momentBang'
  | 'momentDud'
  | 'momentMiddle'
  | 'momentKick'
  | 'momentHeld'
  | 'momentGate'
  | 'momentCross'
  | 'momentCalm'
  | 'momentBlessed'
  | 'momentCursed'
  | 'momentAurora'
  | 'momentLine'
  | 'momentWiped'
  | 'momentPage'
  | 'momentEcho'
  | 'momentThree'
  | 'momentSafe'
  | 'momentWrong'
  | 'momentStar'
  | 'momentWish'
  | 'momentShower'
  | 'momentHole'
  | 'momentGulp'
  | 'momentOver'
  | 'momentDown'
  | 'momentRip'
  | 'momentSewn'
  | 'momentDoll'
  | 'momentColour';

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

/** Nine notes up two octaves of five, one for each lantern. */
const LAMPS = [392, 440, 523, 587, 659, 784, 880, 1047, 1175];

/** The lullaby, in two rounds of five: down like a stair, to the lowest step but one, and back up. */
/** One step higher for each hit in a row, up to seven. */
const ROW = [523, 587, 659, 784, 880, 1047, 1319];

const LULLABY = [880, 784, 659, 523, 587, 523, 587, 659, 784, 1047];

export function momentRecipes(tone: Tone, hiss: Hiss): Record<MomentEffect, Recipe> {
  return {
    ...lookSounds(tone, hiss),
    // A quiet gift at work: soft, for it may come with every cast.
    giftSign: (kit, out, when, { of, note = 0 }) => {
      const from = 660 * ([1, 1.125, 1.25, 1.5, 1.667][note] ?? 1);
      if (of === 'air') {
        const breath = { from: from * 1.5, to: from * 2.2, attack: 0.05, decay: 0.28 };
        return hiss(kit, out, when, { ...breath, filter: 'bandpass', q: 3, peak: 0.1 });
      }
      if (of === 'tap') {
        const tap = { from: from / 2, to: from / 2.6, decay: 0.09, peak: 0.12 };
        tone(kit, out, when, { ...tap, wave: 'triangle' });
        return tone(kit, out, when + 0.09, { ...tap, wave: 'triangle', peak: 0.08 });
      }
      tone(kit, out, when, { wave: 'sine', from, decay: 0.3, peak: 0.07 });
      return tone(kit, out, when + 0.08, {
        wave: 'sine',
        from: from * 1.5,
        decay: 0.4,
        peak: 0.05,
      });
    },
    momentWave: (kit, out, when) =>
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 260,
        to: 900,
        peak: 0.13,
        attack: 0.55,
        decay: 0.9,
      }),
    momentFull: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'highpass', from: 3200, to: 5200, peak: 0.05, decay: 0.5 });
      tone(kit, out, when, { wave: 'square', from: 587, peak: 0.03, decay: 0.08 });
      return tone(kit, out, when + 0.1, { wave: 'square', from: 880, peak: 0.04, decay: 0.14 });
    },
    momentShot: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'lowpass', from: 2400, to: 120, peak: 0.34, decay: 0.55 });
      tone(kit, out, when, { wave: 'sine', from: 130, to: 38, peak: 0.36, decay: 0.45 });
      return hiss(kit, out, when + 0.3, {
        filter: 'bandpass',
        from: 1800,
        to: 500,
        peak: 0.07,
        attack: 0.05,
        decay: 0.8,
      });
    },
    momentWhirl: (kit, out, when) => {
      // Water that goes round, three times, and a waltz in it.
      [330, 494, 494, 330, 523, 523].forEach((from, i) => {
        tone(kit, out, when + i * 0.3, { wave: 'triangle', from, peak: 0.055, decay: 0.34 });
      });
      return hiss(kit, out, when, {
        filter: 'bandpass',
        from: 300,
        to: 1100,
        peak: 0.12,
        attack: 0.7,
        decay: 2.2,
      });
    },
    momentWhirled: (kit, out, when) => {
      tone(kit, out, when, { wave: 'sine', from: 660, to: 110, peak: 0.16, decay: 0.4 });
      return hiss(kit, out, when + 0.2, {
        filter: 'lowpass',
        from: 1800,
        to: 300,
        peak: 0.16,
        decay: 0.6,
      });
    },
    momentLoaded: (kit, out, when) => {
      tone(kit, out, when, { wave: 'square', from: 196, peak: 0.04, decay: 0.05 });
      return tone(kit, out, when + 0.08, { wave: 'square', from: 294, peak: 0.05, decay: 0.07 });
    },
    momentSprat: (kit, out, when) => {
      // A small gun and a wet landing.
      hiss(kit, out, when, { filter: 'lowpass', from: 1900, to: 200, peak: 0.22, decay: 0.22 });
      tone(kit, out, when, { wave: 'sine', from: 210, to: 70, peak: 0.24, decay: 0.2 });
      tone(kit, out, when + 0.05, { wave: 'sine', from: 1300, to: 620, peak: 0.05, decay: 0.3 });
      return hiss(kit, out, when + 0.34, {
        filter: 'bandpass',
        from: 1500,
        to: 500,
        peak: 0.15,
        decay: 0.3,
      });
    },
    momentGift: (kit, out, when) => {
      [523, 659, 784, 1047].forEach((from, i) => {
        tone(kit, out, when + i * 0.08, { wave: 'triangle', from, peak: 0.08, decay: 0.3 });
      });
      return tone(kit, out, when + 0.42, { wave: 'sine', from: 1568, peak: 0.05, decay: 0.6 });
    },
    momentFind: (kit, out, when) => {
      tone(kit, out, when, { wave: 'square', from: 165, to: 120, peak: 0.08, decay: 0.1 });
      tone(kit, out, when + 0.12, { wave: 'square', from: 147, to: 110, peak: 0.08, decay: 0.12 });
      return tone(kit, out, when + 0.3, { wave: 'triangle', from: 988, peak: 0.08, decay: 0.45 });
    },
    momentDrops: (kit, out, when) =>
      tone(kit, out, when, { wave: 'sine', from: 900, to: 420, peak: 0.05, decay: 0.5 }),
    momentCaught: (kit, out, when) => {
      tone(kit, out, when, { wave: 'sine', from: 300, to: 620, peak: 0.13, decay: 0.09 });
      tone(kit, out, when + 0.07, { wave: 'triangle', from: 784, peak: 0.1, decay: 0.14 });
      return tone(kit, out, when + 0.14, { wave: 'triangle', from: 1047, peak: 0.1, decay: 0.22 });
    },
    momentLamp: (kit, out, when, { note = 1 }) =>
      tone(kit, out, when, {
        wave: 'triangle',
        from: LAMPS[Math.min(LAMPS.length, Math.max(1, note)) - 1] ?? 392,
        peak: 0.07,
        decay: 0.3,
      }),
    momentLamps: (kit, out, when) => {
      LAMPS.forEach((from, i) => {
        tone(kit, out, when + i * 0.045, { wave: 'triangle', from, peak: 0.09, decay: 0.45 });
      });
      return tone(kit, out, when + 0.42, { wave: 'sine', from: 392, peak: 0.12, decay: 0.9 });
    },
    momentLidUp: (kit, out, when) =>
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 700,
        to: 2600,
        peak: 0.06,
        attack: 0.5,
        decay: 0.7,
      }),
    momentLid: (kit, out, when) => {
      // Iron on water: a thud, a clang that rings, and steam.
      tone(kit, out, when, { wave: 'sine', from: 110, to: 42, peak: 0.36, decay: 0.5 });
      for (const [from, peak] of [
        [311, 0.12],
        [466, 0.08],
        [739, 0.05],
      ] as const) {
        tone(kit, out, when, { wave: 'triangle', from, peak, decay: 1.1 });
      }
      return hiss(kit, out, when + 0.05, {
        filter: 'highpass',
        from: 1400,
        to: 3600,
        peak: 0.12,
        decay: 0.9,
      });
    },
    momentHandUp: (kit, out, when) => {
      tone(kit, out, when, { wave: 'sine', from: 147, to: 175, peak: 0.12, decay: 0.7 });
      return tone(kit, out, when + 0.12, {
        wave: 'sine',
        from: 220,
        to: 208,
        peak: 0.08,
        decay: 0.7,
      });
    },
    momentHand: (kit, out, when) => {
      // Knuckles, one after another, and the water shutting over them.
      for (let i = 0; i < 4; i++) {
        tone(kit, out, when + i * 0.03, {
          wave: 'square',
          from: 420 - i * 50,
          peak: 0.05,
          decay: 0.03,
        });
      }
      tone(kit, out, when + 0.1, { wave: 'sine', from: 160, to: 60, peak: 0.26, decay: 0.3 });
      return hiss(kit, out, when + 0.1, {
        filter: 'lowpass',
        from: 1600,
        to: 300,
        peak: 0.2,
        decay: 0.4,
      });
    },
    momentShip: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 200,
        to: 700,
        peak: 0.22,
        attack: 0.8,
        decay: 1.6,
      });
      for (const [after, from] of [
        [0.3, 147],
        [0.9, 220],
        [1.5, 175],
      ] as const) {
        tone(kit, out, when + after, { wave: 'triangle', from, peak: 0.13, decay: 1.2 });
      }
      // A ship's bell, twice.
      tone(kit, out, when + 1.2, { wave: 'sine', from: 988, peak: 0.08, decay: 1.4 });
      return tone(kit, out, when + 1.55, { wave: 'sine', from: 988, peak: 0.08, decay: 1.6 });
    },
    momentCrumb: (kit, out, when) =>
      tone(kit, out, when, { wave: 'sine', from: 1568, to: 1047, peak: 0.04, decay: 0.6 }),
    momentConker: (kit, out, when) =>
      tone(kit, out, when, { wave: 'triangle', from: 520, to: 180, peak: 0.05, decay: 0.9 }),
    momentKnock: (kit, out, when) => {
      tone(kit, out, when, { wave: 'square', from: 240, to: 120, peak: 0.09, decay: 0.07 });
      return tone(kit, out, when + 0.02, {
        wave: 'sine',
        from: 170,
        to: 70,
        peak: 0.26,
        decay: 0.22,
      });
    },
    momentHush: (kit, out, when) => {
      // Two soft soles on a floor that might creak.
      for (const after of [0, 0.42]) {
        tone(kit, out, when + after, { wave: 'sine', from: 130, to: 90, peak: 0.12, decay: 0.12 });
      }
      return hiss(kit, out, when + 0.1, {
        filter: 'highpass',
        from: 4200,
        to: 3000,
        peak: 0.05,
        attack: 0.08,
        decay: 0.5,
      });
    },
    momentSecond: (kit, out, when) => {
      tone(kit, out, when, { wave: 'sine', from: 330, to: 294, peak: 0.09, decay: 0.35 });
      return tone(kit, out, when + 0.2, {
        wave: 'sine',
        from: 415,
        to: 370,
        peak: 0.09,
        decay: 0.4,
      });
    },
    momentPocket: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'bandpass', from: 900, to: 2200, peak: 0.09, decay: 0.3 });
      tone(kit, out, when + 0.55, { wave: 'sine', from: 260, to: 110, peak: 0.2, decay: 0.16 });
      // A button, shut.
      return tone(kit, out, when + 0.78, { wave: 'square', from: 1319, peak: 0.05, decay: 0.05 });
    },
    momentRope: (kit, out, when) => {
      for (const after of [0, 0.32]) {
        hiss(kit, out, when + after, {
          filter: 'bandpass',
          from: 500,
          to: 1200,
          peak: 0.06,
          attack: 0.14,
          decay: 0.18,
        });
      }
      return when + 0.7;
    },
    momentGrapnel: (kit, out, when) => {
      for (const [from, peak] of [
        [1175, 0.08],
        [1661, 0.05],
      ] as const) {
        tone(kit, out, when + 0.18, { wave: 'triangle', from, peak, decay: 0.6 });
      }
      tone(kit, out, when + 0.18, { wave: 'sine', from: 150, to: 50, peak: 0.28, decay: 0.3 });
      return hiss(kit, out, when + 0.18, {
        filter: 'lowpass',
        from: 1800,
        to: 300,
        peak: 0.18,
        decay: 0.45,
      });
    },
    momentNote: (kit, out, when, { note = 1 }) => {
      const from = LULLABY[Math.min(LULLABY.length, Math.max(1, note)) - 1] ?? 523;
      tone(kit, out, when, { wave: 'sine', from: from * 2, peak: 0.04, decay: 0.35 });
      return tone(kit, out, when, { wave: 'triangle', from, peak: 0.13, decay: 0.6 });
    },
    momentAsleep: (kit, out, when) => {
      [1047, 784, 659, 523, 392].forEach((from, i) => {
        tone(kit, out, when + i * 0.16, { wave: 'triangle', from, peak: 0.1, decay: 0.9 });
      });
      return tone(kit, out, when + 0.9, {
        wave: 'sine',
        from: 262,
        to: 220,
        peak: 0.12,
        decay: 1.4,
      });
    },
    momentTap: (kit, out, when, { note = 0 }) => {
      // Copper on water, a little higher each time.
      const from = 220 * (1 + note * 0.05);
      hiss(kit, out, when, { filter: 'lowpass', from: 900, to: 260, peak: 0.1, decay: 0.14 });
      return tone(kit, out, when, {
        wave: 'triangle',
        from,
        to: from * 0.7,
        peak: 0.12,
        decay: 0.16,
      });
    },
    momentWrung: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'bandpass', from: 2400, to: 500, peak: 0.16, decay: 0.6 });
      tone(kit, out, when, { wave: 'sine', from: 160, to: 60, peak: 0.24, decay: 0.3 });
      return tone(kit, out, when + 0.08, { wave: 'triangle', from: 880, peak: 0.08, decay: 0.9 });
    },
    momentRings: (kit, out, when) => {
      for (let i = 0; i < 5; i++) {
        const from = 2100 + (i % 2) * 260;
        tone(kit, out, when + i * 0.07, { wave: 'triangle', from, peak: 0.03, decay: 0.06 });
      }
      return hiss(kit, out, when, {
        filter: 'bandpass',
        from: 500,
        to: 900,
        peak: 0.05,
        decay: 0.5,
      });
    },
    momentDrawn: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'lowpass', from: 1400, to: 200, peak: 0.16, decay: 0.4 });
      for (const [i, from] of [523, 659, 988].entries()) {
        tone(kit, out, when + 0.12 + i * 0.09, { wave: 'sine', from, peak: 0.08, decay: 0.9 });
      }
      return when + 1.3;
    },
    momentDrink: (kit, out, when) => {
      // Up a straw, and then nothing left in the glass.
      hiss(kit, out, when, { filter: 'bandpass', from: 400, to: 1500, peak: 0.08, decay: 0.45 });
      for (let i = 0; i < 4; i++) {
        const from = 260 + i * 45;
        tone(kit, out, when + i * 0.11, {
          wave: 'sine',
          from,
          to: from * 1.5,
          peak: 0.12,
          decay: 0.08,
        });
      }
      return tone(kit, out, when + 0.55, { wave: 'triangle', from: 1047, peak: 0.08, decay: 0.4 });
    },
    momentCopy: (kit, out, when) => {
      for (const [after, from] of [
        [0, 2600],
        [0.13, 3100],
        [0.24, 2500],
        [0.38, 3400],
      ] as const) {
        hiss(kit, out, when + after, {
          filter: 'bandpass',
          from,
          to: from * 0.8,
          peak: 0.07,
          decay: 0.1,
        });
      }
      return tone(kit, out, when + 0.55, { wave: 'triangle', from: 698, peak: 0.08, decay: 0.3 });
    },
    momentHalf: (kit, out, when) => {
      for (const [i, from] of [392, 494, 587, 784].entries()) {
        tone(kit, out, when + i * 0.1, { wave: 'triangle', from, peak: 0.08, decay: 1.1 });
      }
      return when + 1.6;
    },
    momentRing: (kit, out, when, { note = 1 }) => {
      const from = ROW[Math.min(ROW.length, Math.max(1, note)) - 1] ?? 523;
      hiss(kit, out, when, { filter: 'highpass', from: 5200, peak: 0.05, decay: 0.05 });
      tone(kit, out, when, { wave: 'triangle', from, peak: 0.16, decay: 0.5 });
      return tone(kit, out, when, { wave: 'sine', from: from * 2.76, peak: 0.04, decay: 0.35 });
    },
    momentRow: (kit, out, when) =>
      tone(kit, out, when, { wave: 'triangle', from: 392, to: 262, peak: 0.08, decay: 0.35 }),
    momentBlow: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'lowpass', from: 1800, to: 160, peak: 0.24, decay: 0.3 });
      tone(kit, out, when, { wave: 'sine', from: 150, to: 48, peak: 0.34, decay: 0.35 });
      return tone(kit, out, when, { wave: 'triangle', from: 1240, peak: 0.07, decay: 0.7 });
    },
    momentBroken: (kit, out, when) => {
      tone(kit, out, when, { wave: 'sine', from: 170, to: 44, peak: 0.34, decay: 0.4 });
      for (const [i, from] of [1568, 1175, 1397, 988, 784].entries()) {
        tone(kit, out, when + 0.05 + i * 0.09, { wave: 'square', from, peak: 0.03, decay: 0.09 });
      }
      return hiss(kit, out, when, {
        filter: 'bandpass',
        from: 2600,
        to: 700,
        peak: 0.13,
        decay: 0.55,
      });
    },
    momentPiece: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'highpass', from: 4200, peak: 0.05, decay: 0.05 });
      return tone(kit, out, when, { wave: 'triangle', from: 988, peak: 0.1, decay: 0.2 });
    },
    momentWhole: (kit, out, when) => {
      for (const [i, from] of [784, 988, 1319].entries()) {
        hiss(kit, out, when + i * 0.08, {
          filter: 'highpass',
          from: 4200,
          peak: 0.04,
          decay: 0.04,
        });
        tone(kit, out, when + i * 0.08, { wave: 'triangle', from, peak: 0.1, decay: 0.4 });
      }
      return when + 0.6;
    },
    momentThrown: (kit, out, when) =>
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 500,
        to: 1900,
        peak: 0.08,
        attack: 0.3,
        decay: 0.5,
      }),
    momentParried: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'highpass', from: 6000, peak: 0.09, decay: 0.08 });
      tone(kit, out, when, { wave: 'triangle', from: 1760, peak: 0.13, decay: 0.6 });
      return tone(kit, out, when, { wave: 'sine', from: 2637, peak: 0.06, decay: 0.45 });
    },
    momentStruck: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'lowpass', from: 900, to: 200, peak: 0.14, decay: 0.15 });
      return tone(kit, out, when, { wave: 'sine', from: 130, to: 70, peak: 0.18, decay: 0.18 });
    },
    momentSteam: (kit, out, when) => {
      // A great whistle in two voices, and all of the steam after it.
      for (const from of [587, 740]) {
        tone(kit, out, when, {
          wave: 'triangle',
          from: from * 0.94,
          to: from,
          peak: 0.1,
          attack: 0.08,
          decay: 1.1,
        });
      }
      return hiss(kit, out, when + 0.05, {
        filter: 'highpass',
        from: 1800,
        to: 3600,
        peak: 0.15,
        attack: 0.1,
        decay: 1.9,
      });
    },
    momentOpened: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 900,
        to: 3400,
        peak: 0.1,
        attack: 0.04,
        decay: 0.3,
      });
      for (const [i, from] of [523, 659, 784, 1047].entries()) {
        tone(kit, out, when + 0.08 + i * 0.05, { wave: 'triangle', from, peak: 0.09, decay: 0.7 });
      }
      return when + 1;
    },
    momentBounce: (kit, out, when, { note = 1 }) => {
      const from = ROW[Math.min(ROW.length, Math.max(1, note)) - 1] ?? 523;
      hiss(kit, out, when, { filter: 'lowpass', from: 1300, to: 400, peak: 0.13, decay: 0.07 });
      tone(kit, out, when, {
        wave: 'sine',
        from: from * 0.5,
        to: from * 0.42,
        peak: 0.16,
        decay: 0.16,
      });
      return tone(kit, out, when + 0.02, { wave: 'triangle', from, peak: 0.09, decay: 0.3 });
    },
    momentSunk: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'lowpass', from: 1000, to: 220, peak: 0.12, decay: 0.3 });
      return tone(kit, out, when, { wave: 'sine', from: 240, to: 90, peak: 0.12, decay: 0.28 });
    },
    momentGrumble: (kit, out, when) =>
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 130,
        to: 80,
        peak: 0.24,
        attack: 0.25,
        decay: 1,
      }),
    momentBolt: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'highpass', from: 3200, to: 900, peak: 0.16, decay: 0.09 });
      tone(kit, out, when + 0.02, {
        wave: 'triangle',
        from: 1568,
        to: 392,
        peak: 0.08,
        decay: 0.2,
      });
      // The rumble after it is what lasts longest.
      return hiss(kit, out, when + 0.05, {
        filter: 'lowpass',
        from: 420,
        to: 70,
        peak: 0.3,
        decay: 1.1,
      });
    },
    // One bell, near, and then the other, far off.
    momentAnswer: (kit, out, when) => {
      for (const [at, from, peak] of [
        [0, 392, 0.14],
        [0.5, 587, 0.07],
      ] as const) {
        tone(kit, out, when + at, { wave: 'sine', from, peak, decay: 1.8 });
        tone(kit, out, when + at, {
          wave: 'triangle',
          from: from * 2.4,
          peak: peak * 0.35,
          decay: 0.9,
        });
      }
      return when + 2.4;
    },
    // Steel drawn along steel.
    momentGuard: (kit, out, when) =>
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 2400,
        to: 5200,
        peak: 0.06,
        attack: 0.12,
        decay: 0.22,
      }),
    momentLunge: (kit, out, when, { note = 1 }) => {
      const from = [1175, 1319, 1568, 1760][note - 1] ?? 1760;
      hiss(kit, out, when, { filter: 'highpass', from: 5200, to: 2200, peak: 0.09, decay: 0.07 });
      return tone(kit, out, when + 0.02, { wave: 'triangle', from, peak: 0.13, decay: 0.3 });
    },
    momentPinned: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'highpass', from: 5600, to: 1800, peak: 0.12, decay: 0.1 });
      tone(kit, out, when + 0.02, { wave: 'sine', from: 180, to: 70, peak: 0.28, decay: 0.2 });
      for (const [from, peak] of [
        [1760, 0.12],
        [2637, 0.06],
      ] as const) {
        tone(kit, out, when + 0.03, { wave: 'triangle', from, peak, decay: 0.9 });
      }
      return when + 1;
    },
    // A rope over a beam, and then the stone.
    momentHoist: (kit, out, when) => {
      for (const after of [0, 0.3, 0.6]) {
        hiss(kit, out, when + after, {
          filter: 'bandpass',
          from: 260,
          to: 420,
          peak: 0.07,
          attack: 0.1,
          decay: 0.14,
        });
      }
      return when + 0.9;
    },
    momentStone: (kit, out, when) => {
      tone(kit, out, when, { wave: 'sine', from: 92, to: 34, peak: 0.42, decay: 0.55 });
      tone(kit, out, when + 0.03, { wave: 'triangle', from: 210, to: 90, peak: 0.12, decay: 0.12 });
      return hiss(kit, out, when + 0.02, {
        filter: 'lowpass',
        from: 1400,
        to: 220,
        peak: 0.2,
        decay: 0.6,
      });
    },
    momentDark: (kit, out, when) =>
      tone(kit, out, when, { wave: 'sine', from: 277, to: 233, peak: 0.09, decay: 0.8 }),
    momentTrue: (kit, out, when) => {
      tone(kit, out, when, { wave: 'triangle', from: 784, peak: 0.1, decay: 0.25 });
      return tone(kit, out, when + 0.1, { wave: 'triangle', from: 1175, peak: 0.1, decay: 0.5 });
    },
    // The same two, upside down and a little off.
    momentFooled: (kit, out, when) => {
      tone(kit, out, when, { wave: 'triangle', from: 466, peak: 0.12, decay: 0.2 });
      return tone(kit, out, when + 0.12, {
        wave: 'triangle',
        from: 330,
        to: 262,
        peak: 0.12,
        decay: 0.5,
      });
    },
    // Two who bow, and one who turns to the other.
    momentTwo: (kit, out, when) => {
      tone(kit, out, when, { wave: 'sine', from: 440, peak: 0.09, decay: 0.45 });
      return tone(kit, out, when + 0.22, { wave: 'sine', from: 554, peak: 0.09, decay: 0.6 });
    },
    momentTurned: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'bandpass', from: 700, to: 1500, peak: 0.05, decay: 0.16 });
      return tone(kit, out, when + 0.05, {
        wave: 'sine',
        from: 554,
        to: 440,
        peak: 0.1,
        decay: 0.3,
      });
    },
    momentPetal: (kit, out, when) => {
      tone(kit, out, when, { wave: 'sine', from: 988, to: 784, peak: 0.06, decay: 0.5 });
      return tone(kit, out, when + 0.09, { wave: 'sine', from: 1319, peak: 0.04, decay: 0.5 });
    },
    // A gust, and the dry rattle in it.
    momentGust: (kit, out, when) => {
      const end = hiss(kit, out, when, {
        filter: 'bandpass',
        from: 500,
        to: 1300,
        peak: 0.13,
        attack: 0.35,
        decay: 0.9,
      });
      for (let i = 0; i < 6; i++) {
        hiss(kit, out, when + 0.2 + i * 0.13, {
          filter: 'highpass',
          from: 3200,
          to: 2600,
          peak: 0.035,
          decay: 0.05,
        });
      }
      return end;
    },
    // Ice that is walked on, and answers.
    momentIce: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'bandpass', from: 2600, to: 1500, peak: 0.07, decay: 0.12 });
      return tone(kit, out, when + 0.1, {
        wave: 'sine',
        from: 1480,
        to: 620,
        peak: 0.07,
        decay: 0.7,
      });
    },
    momentSigns: (kit, out, when) => {
      for (const i of [0, 1, 2]) {
        tone(kit, out, when + i * 0.09, { wave: 'square', from: 330, peak: 0.025, decay: 0.06 });
      }
      return when + 0.4;
    },
    momentSign: (kit, out, when, { note = 1 }) =>
      tone(kit, out, when, {
        wave: 'triangle',
        from: [523, 659, 784][note - 1] ?? 523,
        peak: 0.12,
        decay: 0.45,
      }),
    momentOrder: (kit, out, when) => {
      for (const [i, from] of [523, 659, 784, 1047].entries()) {
        tone(kit, out, when + i * 0.07, { wave: 'triangle', from, peak: 0.11, decay: 0.6 });
      }
      return when + 1;
    },
    momentMoon: (kit, out, when) =>
      tone(kit, out, when, { wave: 'sine', from: 196, to: 147, peak: 0.12, decay: 1.1 }),
    // The birds stop, and something very large hums.
    momentEclipse: (kit, out, when) => {
      tone(kit, out, when, { wave: 'sine', from: 73, to: 65, peak: 0.26, decay: 1.8 });
      tone(kit, out, when + 0.05, { wave: 'triangle', from: 220, peak: 0.08, decay: 1.6 });
      tone(kit, out, when + 0.1, { wave: 'triangle', from: 330, peak: 0.06, decay: 1.6 });
      return hiss(kit, out, when, {
        filter: 'lowpass',
        from: 200,
        to: 2400,
        peak: 0.09,
        attack: 0.3,
        decay: 1.2,
      });
    },
    // A bicycle bell, twice, and the flap of paper.
    momentPost: (kit, out, when) => {
      for (const i of [0, 1, 3, 4]) {
        tone(kit, out, when + i * 0.1, { wave: 'triangle', from: 1568, peak: 0.07, decay: 0.2 });
      }
      return hiss(kit, out, when + 0.5, {
        filter: 'bandpass',
        from: 1200,
        to: 700,
        peak: 0.05,
        decay: 0.4,
      });
    },
    // A crack that has more edges with every fork, and what rolls after it.
    momentFork: (kit, out, when, { note = 1 }) => {
      for (let i = 0; i < note; i++) {
        const at = when + i * 0.05;
        hiss(kit, out, at, { filter: 'highpass', from: 3600, to: 1100, peak: 0.1, decay: 0.08 });
        tone(kit, out, at, {
          wave: 'triangle',
          from: [988, 1175, 1480, 1976][i] ?? 988,
          to: 330,
          peak: 0.05,
          decay: 0.18,
        });
      }
      return hiss(kit, out, when + 0.06, {
        filter: 'lowpass',
        from: 260 + note * 90,
        to: 60,
        peak: 0.16 + note * 0.05,
        decay: 0.7 + note * 0.15,
      });
    },
    // Two gates of iron, one just after the other.
    momentGate: (kit, out, when) => {
      for (const at of [when, when + 0.07]) {
        hiss(kit, out, at, { filter: 'bandpass', from: 1500, to: 500, peak: 0.16, decay: 0.12 });
        tone(kit, out, at, { wave: 'triangle', from: 294, to: 247, peak: 0.1, decay: 0.3 });
      }
      return tone(kit, out, when + 0.07, { wave: 'sine', from: 98, to: 73, peak: 0.2, decay: 0.3 });
    },
    // It breathes in through its teeth.
    momentCross: (kit, out, when) => {
      tone(kit, out, when, { wave: 'square', from: 165, to: 147, peak: 0.045, decay: 0.35 });
      tone(kit, out, when + 0.1, { wave: 'square', from: 175, to: 156, peak: 0.045, decay: 0.4 });
      return hiss(kit, out, when, {
        ...{ filter: 'bandpass', from: 700, to: 1800, peak: 0.08, attack: 0.15, decay: 0.3 },
      });
    },
    momentCalm: (kit, out, when) =>
      tone(kit, out, when, { wave: 'sine', from: 330, to: 262, peak: 0.06, decay: 0.5 }),
    momentBlessed: (kit, out, when) => {
      tone(kit, out, when, { wave: 'sine', from: 784, peak: 0.09, decay: 0.4 });
      tone(kit, out, when + 0.07, { wave: 'sine', from: 988, peak: 0.08, decay: 0.5 });
      return tone(kit, out, when + 0.14, { wave: 'sine', from: 1319, peak: 0.07, decay: 0.7 });
    },
    momentCursed: (kit, out, when) => {
      tone(kit, out, when, { wave: 'triangle', from: 311, to: 156, peak: 0.11, decay: 0.5 });
      return tone(kit, out, when + 0.05, {
        ...{ wave: 'triangle', from: 440, to: 208, peak: 0.08, decay: 0.55 },
      });
    },
    // One light after another, each a little higher. `note` is how many hang there.
    momentAurora: (kit, out, when, { note = 1 }) => {
      const from = [330, 392, 494, 659][note] ?? 659;
      tone(kit, out, when, { wave: 'sine', from: from * 1.5, peak: 0.05, attack: 0.2, decay: 1 });
      return tone(kit, out, when, { wave: 'sine', from, peak: 0.08, attack: 0.12, decay: 1.2 });
    },
    momentFuse: (kit, out, when) => {
      tone(kit, out, when, { wave: 'triangle', from: 220, to: 130, peak: 0.12, decay: 0.12 });
      return hiss(kit, out, when + 0.08, {
        filter: 'highpass',
        from: 4200,
        to: 6000,
        peak: 0.045,
        attack: 0.1,
        decay: 0.9,
      });
    },
    momentBang: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'lowpass', from: 1900, to: 90, peak: 0.34, decay: 0.6 });
      return tone(kit, out, when, { wave: 'sine', from: 110, to: 34, peak: 0.36, decay: 0.5 });
    },
    momentDud: (kit, out, when) =>
      hiss(kit, out, when, { filter: 'lowpass', from: 600, to: 120, peak: 0.12, decay: 0.3 }),
    momentMiddle: (kit, out, when) => {
      tone(kit, out, when, { wave: 'triangle', from: 523, peak: 0.1, decay: 0.7 });
      return tone(kit, out, when + 0.08, { wave: 'triangle', from: 784, peak: 0.1, decay: 0.9 });
    },
    momentKick: (kit, out, when) =>
      tone(kit, out, when, { wave: 'square', from: 196, to: 392, peak: 0.05, decay: 0.12 }),
    momentHeld: (kit, out, when) => {
      tone(kit, out, when, { wave: 'sine', from: 1319, peak: 0.08, decay: 0.5 });
      return tone(kit, out, when + 0.06, { wave: 'sine', from: 1976, peak: 0.06, decay: 0.7 });
    },
    // A nib on paper: two short strokes, a little higher with each line.
    momentLine: (kit, out, when, { note = 1 }) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 2400 + note * 200,
        peak: 0.07,
        decay: 0.09,
      });
      return hiss(kit, out, when + 0.11, {
        filter: 'bandpass',
        from: 3000 + note * 200,
        peak: 0.06,
        decay: 0.12,
      });
    },
    momentWiped: (kit, out, when) =>
      hiss(kit, out, when, { filter: 'bandpass', from: 1500, to: 700, peak: 0.08, decay: 0.24 }),
    momentPage: (kit, out, when) => {
      [523, 659, 784, 1047].forEach((from, i) => {
        tone(kit, out, when + i * 0.07, { wave: 'triangle', from, peak: 0.08, decay: 0.4 });
      });
      return hiss(kit, out, when + 0.3, {
        filter: 'highpass',
        from: 1800,
        to: 3600,
        peak: 0.05,
        decay: 0.3,
      });
    },
    // One note, and the same a little later and farther off.
    momentEcho: (kit, out, when) => {
      tone(kit, out, when, { wave: 'sine', from: 587, peak: 0.08, decay: 0.4 });
      tone(kit, out, when + 0.18, { wave: 'sine', from: 587, peak: 0.045, decay: 0.5 });
      return tone(kit, out, when + 0.36, { wave: 'sine', from: 587, peak: 0.022, decay: 0.6 });
    },
    momentThree: (kit, out, when) => {
      tone(kit, out, when, { wave: 'triangle', from: 440, peak: 0.08, decay: 0.16 });
      tone(kit, out, when + 0.14, { wave: 'triangle', from: 440, peak: 0.08, decay: 0.16 });
      return tone(kit, out, when + 0.28, { wave: 'triangle', from: 554, peak: 0.08, decay: 0.3 });
    },
    momentSafe: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'lowpass', from: 1400, to: 120, peak: 0.16, decay: 0.4 });
      return tone(kit, out, when + 0.08, { wave: 'triangle', from: 880, peak: 0.09, decay: 0.6 });
    },
    momentWrong: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'highpass', from: 3000, to: 900, peak: 0.1, decay: 0.16 });
      return tone(kit, out, when, { wave: 'square', from: 165, to: 82, peak: 0.07, decay: 0.3 });
    },
    momentStar: (kit, out, when) =>
      tone(kit, out, when, { wave: 'sine', from: 1760, to: 880, peak: 0.05, decay: 0.7 }),
    momentWish: (kit, out, when, { note = 1 }) => {
      const from = [784, 988, 1175, 1480][note - 1] ?? 784;
      tone(kit, out, when, { wave: 'triangle', from, peak: 0.1, decay: 0.4 });
      return tone(kit, out, when + 0.06, { wave: 'sine', from: from * 2, peak: 0.06, decay: 0.6 });
    },
    momentShower: (kit, out, when) => {
      [1568, 1319, 1175, 988, 1175, 1568].forEach((from, i) => {
        tone(kit, out, when + i * 0.06, { wave: 'sine', from, peak: 0.07, decay: 0.5 });
      });
      return tone(kit, out, when + 0.4, { wave: 'triangle', from: 784, peak: 0.1, decay: 1.1 });
    },
    // It hums below everything else, and goes lower.
    momentHole: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'lowpass', from: 120, to: 700, peak: 0.12, decay: 1.9 });
      tone(kit, out, when, { wave: 'sine', from: 147, to: 55, peak: 0.16, decay: 2 });
      return tone(kit, out, when + 0.05, {
        wave: 'triangle',
        from: 220,
        to: 82,
        peak: 0.06,
        decay: 1.8,
      });
    },
    // All of it at once, a stillness, and a small bright sound a long way off.
    momentGulp: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'lowpass', from: 1800, to: 60, peak: 0.24, decay: 0.3 });
      tone(kit, out, when, { wave: 'sine', from: 110, to: 36, peak: 0.24, decay: 0.45 });
      tone(kit, out, when + 0.42, { wave: 'sine', from: 1175, peak: 0.08, decay: 0.9 });
      return tone(kit, out, when + 0.5, { wave: 'sine', from: 1760, peak: 0.06, decay: 1.1 });
    },
    momentOver: (kit, out, when) => {
      tone(kit, out, when, { wave: 'triangle', from: 262, to: 784, peak: 0.1, decay: 0.45 });
      return tone(kit, out, when + 0.3, { wave: 'sine', from: 1047, peak: 0.05, decay: 0.5 });
    },
    momentDown: (kit, out, when) => {
      tone(kit, out, when, { wave: 'triangle', from: 784, to: 196, peak: 0.1, decay: 0.3 });
      [0.26, 0.36, 0.43].forEach((later, i) => {
        hiss(kit, out, when + later, {
          filter: 'lowpass',
          from: 700 - i * 120,
          to: 90,
          peak: 0.14 - i * 0.03,
          decay: 0.14,
        });
      });
      return tone(kit, out, when + 0.5, { wave: 'triangle', from: 659, peak: 0.08, decay: 0.5 });
    },
    momentRip: (kit, out, when) =>
      hiss(kit, out, when, { filter: 'bandpass', from: 900, to: 2600, peak: 0.1, decay: 0.28 }),
    momentSewn: (kit, out, when, { note = 1 }) => {
      const from = [587, 740, 880][note - 1] ?? 587;
      hiss(kit, out, when, { filter: 'bandpass', from: 2600, peak: 0.05, decay: 0.08 });
      return tone(kit, out, when + 0.05, { wave: 'triangle', from, peak: 0.1, decay: 0.4 });
    },
    // Four steps of a small tune, played on something with a key in its back.
    momentDoll: (kit, out, when) => {
      [880, 740, 880, 1175].forEach((from, i) => {
        tone(kit, out, when + i * 0.11, { wave: 'triangle', from, peak: 0.1, decay: 0.3 });
        tone(kit, out, when + i * 0.11, { wave: 'sine', from: from * 2, peak: 0.04, decay: 0.3 });
      });
      return tone(kit, out, when + 0.5, { wave: 'sine', from: 587, peak: 0.09, decay: 0.8 });
    },
    momentColour: (kit, out, when, { note = 1 }) => {
      const from = [523, 587, 659, 784, 880, 1047, 1175][note - 1] ?? 523;
      tone(kit, out, when, { wave: 'triangle', from, peak: 0.1, decay: 0.45 });
      if (note < 7)
        return tone(kit, out, when, { wave: 'sine', from: from * 2, peak: 0.04, decay: 0.5 });
      [523, 659, 784].forEach((low, i) => {
        tone(kit, out, when + 0.1 + i * 0.05, { wave: 'sine', from: low, peak: 0.07, decay: 0.9 });
      });
      return tone(kit, out, when + 0.26, { wave: 'sine', from: 1568, peak: 0.07, decay: 1.1 });
    },
    momentDream: (kit, out, when) => {
      tone(kit, out, when, { wave: 'sine', from: 392, to: 494, peak: 0.07, decay: 0.8 });
      return tone(kit, out, when + 0.35, {
        wave: 'sine',
        from: 740,
        to: 659,
        peak: 0.05,
        decay: 1,
      });
    },
  };
}
