import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/**
 * The sounds of a great boss. Each strike has one of its own, so that a
 * player hears what is coming as well as sees it: water wells up, glass
 * rings higher and higher, dry fingers run over stone. Its voice is a great
 * bell bent downwards, never a scream.
 */

/** The seven heights of a note in a song, in hertz: five of an old scale, and two above. */
const PITCHES = [293.7, 349.2, 392, 440, 523.3, 587.3, 659.3] as const;
const pitchOf = (high: number): number => PITCHES[high] ?? PITCHES[0];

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
  // Orrowen's own: ice under strain, hooves far down, and the call of a stag through all of it.
  'hartCalled',
  'hartRises',
  'hartVoice',
  'hartLoose',
  'hartGroans',
  'hartTines',
  'hartDraws',
  'hartBursts',
  'hartRuns',
  'hartPasses',
  'hartPlate',
  'hartBreaks',
  'hartSaw',
  'hartBows',
  'hartSinks',
  // The Weatherback's own: wind over a bottle, thunder, slate on slate, and a low song.
  'rayCalled',
  'rayRises',
  'rayVoice',
  'rayLoose',
  'rayGrinds',
  'rayTooth',
  'rayCrackles',
  'rayBolt',
  'rayRoars',
  'rayRings',
  'rayTurns',
  'rayFlies',
  'raySinks',
  // Clamorne's own: a bell with a body in it, four voices, old rope and stone.
  'crabCalled',
  'crabRises',
  'crabWater',
  'crabLoose',
  'crabGathers',
  'crabTolls',
  'crabRattles',
  'crabStone',
  'crabTied',
  'crabSings1',
  'crabSings2',
  'crabSings3',
  'crabSings4',
  'crabNote',
  'crabEcho',
  'crabOff',
  'crabJumps',
  'crabHome',
  'crabSighs',
  'stillCalled',
  'stillRises',
  'stillLies',
  'stillLoose',
  'stillUp',
  'stillHome',
  'stillSinks',
  'stillPulled',
  'stillAll',
  'stillLoud',
  'bedIn',
  'bedOut',
  'bedFeels',
  'bedPats',
  'bedStirs',
  'bedLooks',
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

  /** A stag's call, as long as a breath: it climbs, holds, and falls off at the end. */
  const call = (kit: Kit, out: AudioNode, when: number, low: number, long: number): number => {
    for (const [up, peak] of [
      [1, 0.26],
      [2, 0.13],
      [3, 0.09],
      [4.02, 0.04],
    ] as const) {
      const from = low * up;
      const climbs = { from: from * 0.72, to: from, glide: long * 0.35 };
      tone(kit, out, when, { ...climbs, peak, attack: 0.14, decay: long * 0.7 });
      const falls = { from, to: from * 0.6, glide: long * 0.5 };
      const after = when + long * 0.55;
      tone(kit, out, after, { ...falls, peak: peak * 0.7, attack: 0.05, decay: long * 0.55 });
    }
    const breath = { filter: 'bandpass', from: 500, to: 260, q: 1.6 } as const;
    hiss(kit, out, when, { ...breath, peak: 0.14, attack: 0.2, decay: long * 0.8 });
    return when + long * 1.2;
  };
  /** Ice that gives: a dry crack, and what runs away from it over the lake. */
  const cracks = (kit: Kit, out: AudioNode, when: number, peak: number, count: number): number => {
    let end = when;
    for (let i = 0; i < count; i++) {
      const after = when + i * 0.045 + (i % 3) * 0.02;
      const loud = peak * (1 - i / (count + 2));
      const pitch = 2200 + ((i * 7) % 5) * 300;
      hiss(kit, out, after, { filter: 'highpass', from: pitch, peak: loud, decay: 0.035 });
      const ping = { from: 1500 - i * 70, to: 240, glide: 0.09 };
      end = tone(kit, out, after, { ...ping, peak: peak * 0.28, decay: 0.12 });
    }
    return end;
  };

  /** Its song: a slow slide between two notes with a second voice under it, as wind sings in a mast. */
  const song = (kit: Kit, out: AudioNode, when: number, low: number, long: number): number => {
    for (const [up, peak, late] of [
      [1, 0.26, 0],
      [1.5, 0.13, 0.15],
      [2, 0.08, 0.3],
    ] as const) {
      const from = low * up;
      const rises = { from, to: from * 1.34, glide: long * 0.45 };
      tone(kit, out, when + late, { ...rises, peak, attack: 0.3, decay: long * 0.6 });
      const falls = { from: from * 1.34, to: from * 0.9, glide: long * 0.5 };
      const after = when + late + long * 0.5;
      tone(kit, out, after, { ...falls, peak: peak * 0.8, attack: 0.2, decay: long * 0.6 });
    }
    return when + long * 1.4;
  };
  const wind = (kit: Kit, out: AudioNode, when: number, peak: number, long: number): number =>
    hiss(kit, out, when, {
      filter: 'bandpass',
      from: 260,
      to: 820,
      glide: long * 0.7,
      q: 1.1,
      peak,
      attack: long * 0.4,
      decay: long * 0.6,
    });
  const thunder = (kit: Kit, out: AudioNode, when: number, peak: number, long: number): number => {
    for (const [after, share] of [
      [0, 1],
      [0.22, 0.6],
      [0.55, 0.45],
    ] as const) {
      const roll = { filter: 'lowpass', from: 420, to: 70 } as const;
      hiss(kit, out, when + after, { ...roll, peak: peak * share, attack: 0.03, decay: long });
    }
    tone(kit, out, when, { from: 70, to: 30, peak: peak * 0.7, decay: long });
    return when + 0.58 + long;
  };

  /** A great bell: its hum an octave under what one hears, the third that makes it sad, and a knock of iron. */
  const toll = (
    kit: Kit,
    out: AudioNode,
    when: number,
    pitch: number,
    peak: number,
    long: number,
  ): number => {
    for (const [up, share, lasts] of [
      [0.5, 0.5, 1],
      [1, 0.6, 0.8],
      [1.19, 0.4, 0.6],
      [1.5, 0.26, 0.45],
      [2, 0.34, 0.4],
      [2.74, 0.16, 0.25],
      [4.1, 0.08, 0.12],
    ] as const) {
      const decay = long * lasts;
      tone(kit, out, when, { from: pitch * up, peak: peak * share, attack: 0.004, decay });
    }
    hiss(kit, out, when, { filter: 'bandpass', from: 1900, q: 1.5, peak: peak * 0.4, decay: 0.05 });
    return when + long;
  };
  /** Six legs over stone. */
  const steps = (kit: Kit, out: AudioNode, when: number, count: number): number => {
    for (let i = 0; i < count; i++) {
      const after = when + i * 0.21 + (i % 2) * 0.05;
      tone(kit, out, after, { from: 118 - (i % 3) * 14, to: 52, peak: 0.24, decay: 0.12 });
    }
    return when + count * 0.21;
  };
  /** A voice under a bell: so many strokes of one note, each with a breath of a vowel. */
  const sung = (kit: Kit, out: AudioNode, when: number, pitch: number, count: number): number => {
    let end = when;
    for (let i = 0; i < count; i++) {
      const after = when + i * 0.3;
      tone(kit, out, after, { from: pitch * 2, peak: 0.07, attack: 0.03, decay: 0.3 });
      tone(kit, out, after, { from: pitch * 3, peak: 0.03, attack: 0.03, decay: 0.2 });
      end = tone(kit, out, after, { from: pitch, peak: 0.24, attack: 0.02, decay: 0.42 });
    }
    return end;
  };

  return {
    // The storm stops as if a door had been shut, and something sings under the sea.
    rayCalled: (kit, out, when) => {
      wind(kit, out, when, 0.3, 1.2);
      return song(kit, out, when + 1.5, 98, 2.6);
    },
    rayRises: (kit, out, when) => {
      water(kit, out, when + 1.4, 0.7, 2);
      wind(kit, out, when, 0.3, 2.4);
      return song(kit, out, when + 2.2, 82, 2.6);
    },
    rayVoice: (kit, out, when) => song(kit, out, when, 110, 1.4),
    rayLoose: (kit, out, when) => {
      const line = { wave: 'triangle', from: 520, to: 80, glide: 0.2 } as const;
      tone(kit, out, when, { ...line, peak: 0.2, decay: 0.24 });
      return wind(kit, out, when + 0.1, 0.4, 1);
    },
    // Stone on stone, from under the water.
    rayGrinds: (kit, out, when) => {
      const low = { wave: 'triangle', from: 52, to: 104, glide: 1.4 } as const;
      tone(kit, out, when, { ...low, peak: 0.24, attack: 0.8, decay: 0.7 });
      const rubs = { filter: 'bandpass', from: 320, to: 900, glide: 1.4, q: 2 } as const;
      return hiss(kit, out, when, { ...rubs, peak: 0.2, attack: 1, decay: 0.4 });
    },
    rayTooth: (kit, out, when) => {
      tone(kit, out, when, { from: 130, to: 40, peak: 0.44, decay: 0.4 });
      glass(kit, out, when + 0.04, 784, 0.12);
      return water(kit, out, when, 0.5, 0.8);
    },
    // It crackles quicker and quicker.
    rayCrackles: (kit, out, when) => {
      let end = when;
      for (let i = 0; i < 9; i++) {
        const after = 1.45 * (1 - (1 - i / 9) ** 1.5);
        const spit = { filter: 'highpass', from: 2600 + (i % 3) * 500 } as const;
        end = hiss(kit, out, when + after, { ...spit, peak: 0.1 + i * 0.022, decay: 0.04 });
      }
      return end;
    },
    rayBolt: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'highpass', from: 1800, peak: 0.5, decay: 0.07 });
      return thunder(kit, out, when + 0.03, 0.5, 0.7);
    },
    rayRoars: (kit, out, when) => {
      const comes = { filter: 'lowpass', from: 180, to: 900, glide: 2.6 } as const;
      return hiss(kit, out, when, { ...comes, peak: 0.36, attack: 2.4, decay: 0.9 });
    },
    rayRings: (kit, out, when) => {
      glass(kit, out, when, 392, 0.26);
      return glass(kit, out, when + 0.02, 588, 0.14);
    },
    rayTurns: (kit, out, when) => {
      thunder(kit, out, when, 0.6, 1.2);
      return song(kit, out, when + 0.7, 104, 2);
    },
    // It is off, and the rain goes with it: the song climbs until it cannot be heard.
    rayFlies: (kit, out, when) => {
      thunder(kit, out, when, 0.4, 1);
      song(kit, out, when + 0.6, 98, 2.2);
      song(kit, out, when + 3, 147, 2.4);
      let end = when;
      [294, 392, 440, 587, 784, 880].forEach((pitch, i) => {
        end = Math.max(end, glass(kit, out, when + 3.4 + i * 0.4, pitch, 0.1));
      });
      return end;
    },
    raySinks: (kit, out, when) => {
      water(kit, out, when + 1, 0.6, 2.2);
      return song(kit, out, when, 74, 2.8);
    },

    // One stroke, far below, and then nobody sings any more.
    crabCalled: (kit, out, when) => {
      steps(kit, out, when + 1.6, 5);
      return toll(kit, out, when, 98, 0.32, 3.4);
    },
    crabRises: (kit, out, when) => {
      steps(kit, out, when, 7);
      return toll(kit, out, when + 1.6, 82.4, 0.36, 3);
    },
    crabWater: (kit, out, when) => {
      water(kit, out, when + 0.15, 0.6, 2.2);
      return toll(kit, out, when, 73.4, 0.4, 3.2);
    },
    crabLoose: (kit, out, when) => {
      const line = { wave: 'triangle', from: 560, to: 90, glide: 0.2 } as const;
      tone(kit, out, when, { ...line, peak: 0.2, decay: 0.24 });
      return water(kit, out, when + 0.1, 0.45, 1.6);
    },
    // It draws in its legs: the metal hums before it is struck.
    crabGathers: (kit, out, when) => {
      const hums = { from: 92, to: 98, glide: 2, attack: 1.9, decay: 0.3 };
      tone(kit, out, when, { ...hums, peak: 0.2 });
      tone(kit, out, when, { ...hums, from: 235, to: 262, peak: 0.08 });
      return when + 2.3;
    },
    crabTolls: (kit, out, when) => toll(kit, out, when, 98, 0.44, 2.4),
    crabRattles: (kit, out, when) => {
      let end = when;
      for (let i = 0; i < 6; i++) {
        const knock = { filter: 'bandpass', from: 700 - i * 40, q: 3 } as const;
        end = hiss(kit, out, when + i * 0.13, { ...knock, peak: 0.16 + i * 0.02, decay: 0.05 });
      }
      return end;
    },
    crabStone: (kit, out, when) => {
      tone(kit, out, when, { from: 150, to: 46, peak: 0.42, decay: 0.24 });
      const grit = { filter: 'lowpass', from: 1500, to: 300 } as const;
      return hiss(kit, out, when, { ...grit, peak: 0.34, decay: 0.3 });
    },
    crabTied: (kit, out, when) => {
      const pulls = { filter: 'bandpass', from: 420, to: 900, glide: 0.18, q: 2 } as const;
      hiss(kit, out, when, { ...pulls, peak: 0.22, decay: 0.2 });
      glass(kit, out, when + 0.2, 523, 0.16);
      return glass(kit, out, when + 0.32, 784, 0.16);
    },
    // The trebles have one stroke, and the basses four.
    crabSings1: (kit, out, when) => sung(kit, out, when, 523, 1),
    crabSings2: (kit, out, when) => sung(kit, out, when, 392, 2),
    crabSings3: (kit, out, when) => sung(kit, out, when, 262, 3),
    crabSings4: (kit, out, when) => sung(kit, out, when, 165, 4),
    // Its song: a struck bell that rings for as long as the note is held, and from afar as an echo.
    crabNote: (kit, out, when, { note = 0, size = 0 }) => {
      const pitch = pitchOf(note);
      tone(kit, out, when, { from: pitch / 2, peak: 0.1, attack: 0.004, decay: 0.5 + size });
      return glass(kit, out, when, pitch, 0.24) + size;
    },
    crabEcho: (kit, out, when, { note = 0 }) =>
      tone(kit, out, when, { from: pitchOf(note), peak: 0.07, attack: 0.05, decay: 0.5 }),
    // A hand laid on a bell.
    crabOff: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'lowpass', from: 700, peak: 0.12, decay: 0.05 });
      return tone(kit, out, when, { from: 139, to: 104, peak: 0.14, decay: 0.12 });
    },
    crabJumps: (kit, out, when) => {
      steps(kit, out, when + 0.5, 6);
      return toll(kit, out, when, 110, 0.42, 2.8);
    },
    // A house that fits: the missing note, and the whole city takes it up.
    crabHome: (kit, out, when) => {
      toll(kit, out, when, 131, 0.36, 3.2);
      let end = when;
      [262, 330, 392, 523, 659, 784].forEach((pitch, i) => {
        end = Math.max(end, sung(kit, out, when + 0.9 + i * 0.34, pitch, 1));
      });
      return end;
    },
    crabSighs: (kit, out, when) => {
      const breath = { filter: 'bandpass', from: 620, to: 220, glide: 1.4, q: 1.2 } as const;
      hiss(kit, out, when, { ...breath, peak: 0.3, attack: 0.4, decay: 1.4 });
      steps(kit, out, when + 1.6, 6);
      return toll(kit, out, when + 1.4, 73.4, 0.3, 3);
    },
    // The rod dips, twice, and a little bell at its tip says so. Nothing here is loud.
    stillCalled: (kit, out, when) => {
      glass(kit, out, when, 1175, 0.07);
      glass(kit, out, when + 0.5, 1175, 0.06);
      return song(kit, out, when + 0.9, 55, 3);
    },
    stillRises: (kit, out, when) => {
      water(kit, out, when + 1.2, 0.2, 2.4);
      return song(kit, out, when, 49, 3.2);
    },
    stillLies: (kit, out, when) => song(kit, out, when, 65.4, 2.4),
    stillLoose: (kit, out, when) => {
      const line = { wave: 'triangle', from: 330, to: 110, glide: 0.4 } as const;
      return tone(kit, out, when, { ...line, peak: 0.12, decay: 0.5 });
    },
    stillUp: (kit, out, when) => {
      water(kit, out, when + 0.3, 0.3, 2);
      song(kit, out, when, 73.4, 2.4);
      return song(kit, out, when + 1.2, 98, 2.4);
    },
    // Five notes of something to go to sleep by.
    stillHome: (kit, out, when) => {
      song(kit, out, when, 65.4, 3);
      let end = when;
      [523, 440, 392, 330, 262].forEach((pitch, i) => {
        end = Math.max(end, glass(kit, out, when + 1.4 + i * 0.75, pitch, 0.08));
      });
      return end;
    },
    stillSinks: (kit, out, when) => {
      water(kit, out, when + 0.4, 0.2, 2.4);
      return song(kit, out, when, 41.2, 3);
    },
    stillPulled: (kit, out, when) => {
      const pulls = { filter: 'bandpass', from: 260, to: 620, glide: 0.35, q: 1.6 } as const;
      return hiss(kit, out, when, { ...pulls, peak: 0.2, attack: 0.08, decay: 0.4 });
    },
    stillAll: (kit, out, when) => {
      glass(kit, out, when, 392, 0.1);
      return glass(kit, out, when + 0.14, 587, 0.1);
    },
    // A line that is hauled against him creaks.
    stillLoud: (kit, out, when) => {
      const creak = { wave: 'sawtooth', from: 130, to: 210, glide: 0.24 } as const;
      return tone(kit, out, when, { ...creak, peak: 0.12, decay: 0.3 });
    },
    bedIn: (kit, out, when) => {
      const air = { filter: 'lowpass', from: 190, to: 560, glide: 1.7 } as const;
      return hiss(kit, out, when, { ...air, peak: 0.24, attack: 1.3, decay: 0.6 });
    },
    bedOut: (kit, out, when) => {
      const air = { filter: 'lowpass', from: 420, to: 120, glide: 2.8 } as const;
      return hiss(kit, out, when, { ...air, peak: 0.17, attack: 0.6, decay: 3 });
    },
    // A hand goes over the sheet.
    bedFeels: (kit, out, when) => {
      const cloth = { filter: 'bandpass', from: 900, to: 500, q: 0.8 } as const;
      hiss(kit, out, when, { ...cloth, peak: 0.12, attack: 0.3, decay: 0.4 });
      return hiss(kit, out, when + 0.6, { ...cloth, peak: 0.12, attack: 0.3, decay: 0.4 });
    },
    bedPats: (kit, out, when) => tone(kit, out, when, { from: 96, to: 44, peak: 0.36, decay: 0.2 }),
    // He is not quite asleep.
    bedStirs: (kit, out, when) => {
      const hum = { wave: 'triangle', from: 92, to: 116, glide: 0.8 } as const;
      return tone(kit, out, when, { ...hum, peak: 0.2, attack: 0.3, decay: 1 });
    },
    bedLooks: (kit, out, when) =>
      tone(kit, out, when, { from: 220, to: 233, glide: 1, peak: 0.1, attack: 0.05, decay: 1.6 }),
    hartCalled: (kit, out, when) => {
      cracks(kit, out, when, 0.3, 4);
      call(kit, out, when + 0.5, 87, 1.9);
      let end = when;
      [294, 440, 587, 740].forEach((pitch, i) => {
        end = glass(kit, out, when + 2.3 + i * 0.3, pitch, 0.09);
      });
      return end;
    },
    hartRises: (kit, out, when) => {
      tone(kit, out, when, { from: 36, to: 60, glide: 2.6, peak: 0.34, attack: 1.6, decay: 1.6 });
      for (let i = 0; i < 5; i++) cracks(kit, out, when + 0.6 + i * 0.55, 0.16 + i * 0.04, 3);
      return call(kit, out, when + 4.6, 98, 2.4);
    },
    hartVoice: (kit, out, when) => call(kit, out, when, 110, 1.1),
    hartLoose: (kit, out, when) => {
      const line = { wave: 'triangle', from: 640, to: 90, glide: 0.14 } as const;
      tone(kit, out, when, { ...line, peak: 0.2, decay: 0.2 });
      return cracks(kit, out, when + 0.06, 0.36, 5);
    },
    // Something leans on the floor from below.
    hartGroans: (kit, out, when) => {
      const low = { wave: 'triangle', from: 74, to: 128, glide: 1.1 } as const;
      tone(kit, out, when, { ...low, peak: 0.22, attack: 0.5, decay: 0.6 });
      return cracks(kit, out, when + 0.55, 0.14, 4);
    },
    hartTines: (kit, out, when) => {
      cracks(kit, out, when, 0.5, 4);
      tone(kit, out, when, { from: 150, to: 52, peak: 0.36, decay: 0.26 });
      return glass(kit, out, when + 0.05, 1175, 0.1);
    },
    hartDraws: (kit, out, when) => {
      const low = { from: 42, to: 96, glide: 1.5 };
      tone(kit, out, when, { ...low, peak: 0.36, attack: 1.2, decay: 0.3 });
      const breath = { filter: 'lowpass', from: 160, to: 700, glide: 1.5 } as const;
      return hiss(kit, out, when, { ...breath, peak: 0.3, attack: 1.3, decay: 0.25 });
    },
    hartBursts: (kit, out, when) => {
      tone(kit, out, when, { from: 88, to: 28, peak: 0.62, decay: 0.8 });
      cracks(kit, out, when, 0.6, 9);
      [1568, 1175, 1976, 988].forEach((pitch, i) => {
        glass(kit, out, when + 0.12 + i * 0.1, pitch, 0.09);
      });
      return water(kit, out, when + 0.08, 0.4, 0.9);
    },
    // Hooves under the ice, quicker and quicker.
    hartRuns: (kit, out, when) => {
      let end = when;
      for (let i = 0; i < 10; i++) {
        const after = 1.25 * (1 - (1 - i / 10) ** 1.4);
        const from = 96 + (i % 2) * 22;
        end = tone(kit, out, when + after, { from, to: 46, peak: 0.2 + i * 0.022, decay: 0.09 });
      }
      return end;
    },
    hartPasses: (kit, out, when) => {
      const rush = { filter: 'bandpass', from: 420, to: 1500, glide: 0.3, q: 0.8 } as const;
      hiss(kit, out, when, { ...rush, peak: 0.5, attack: 0.05, decay: 0.4 });
      return cracks(kit, out, when + 0.04, 0.44, 7);
    },
    hartPlate: (kit, out, when) => {
      cracks(kit, out, when, 0.5, 4);
      tone(kit, out, when + 0.06, { from: 110, to: 36, peak: 0.44, decay: 0.5 });
      return water(kit, out, when + 0.1, 0.62, 1);
    },
    hartBreaks: (kit, out, when) => {
      cracks(kit, out, when, 0.62, 12);
      tone(kit, out, when, { from: 120, to: 40, peak: 0.5, decay: 0.7 });
      [1760, 1319, 2093, 1175, 1568].forEach((pitch, i) => {
        glass(kit, out, when + 0.2 + i * 0.12, pitch, 0.1);
      });
      return call(kit, out, when + 0.7, 104, 1.8);
    },
    hartSaw: (kit, out, when) => {
      const teeth = { filter: 'bandpass', from: 1500, to: 2500, q: 2.4 } as const;
      return hiss(kit, out, when, { ...teeth, peak: 0.2, attack: 0.02, decay: 0.09 });
    },
    // It lowers its head: one long low note, and all the lamps in it, one after another.
    hartBows: (kit, out, when) => {
      call(kit, out, when, 98, 2.4);
      let end = when;
      [220, 294, 370, 440, 587, 740, 880].forEach((pitch, i) => {
        end = Math.max(end, glass(kit, out, when + 2.4 + i * 0.34, pitch, 0.13));
      });
      for (const from of [73, 110, 147]) {
        const hum = tone(kit, out, when + 5, { from, peak: 0.16, attack: 1.4, decay: 3.4 });
        end = Math.max(end, hum);
      }
      return end;
    },
    hartSinks: (kit, out, when) => {
      call(kit, out, when, 74, 2.6);
      return cracks(kit, out, when + 2.2, 0.2, 5);
    },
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
