import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/** The sounds of Upper Crust, the Lowering and the Rest of Winter, and of things found on land. */
export const REST_EFFECTS = [
  'crustCreak',
  'dough',
  'glop',
  'iceGroan',
  'iceBreaks',
  'snowDrop',
  'beeLazy',
  'woodUp',
  'fireFed',
  'drains',
  'fills',
  'crystalHum',
  'crystalRing',
  'chip',
  'spade',
  'boneUp',
  'buttonUp',
  'waxDrip',
  'waxNote',
  'waxGutter',
  'combHum',
  'waxPress',
  'wickLit',
  'cannonPop',
  'ringHit',
  'kettleSings',
  'eveDrum',
  'eveBass',
  'eveStrum',
  'eveTune',
  'eveAnswer',
  'eveShaker',
  'eveBell',
  'eveHum',
  'brush',
] as const;
export type RestEffect = (typeof REST_EFFECTS)[number];

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

export function restRecipes(tone: Tone, hiss: Hiss): Record<RestEffect, Recipe> {
  /** Small dry snaps, one after another. */
  const snaps = (
    kit: Kit,
    out: AudioNode,
    when: number,
    from: number,
    peak: number,
    at: readonly number[],
  ): number => {
    let end = when;
    at.forEach((after, i) => {
      end = hiss(kit, out, when + after, {
        filter: 'bandpass',
        from: from * (1 - i * 0.09),
        q: 3,
        peak: peak * (1 - i * 0.12),
        decay: 0.03,
      });
    });
    return end;
  };
  /** So many half tones over a note. */
  const played = (root: number, note: number): number => root * 2 ** (note / 12);
  /** Something thick that lets a bubble go. */
  const blob = (kit: Kit, out: AudioNode, when: number, from: number, peak: number): number =>
    tone(kit, out, when, { from, to: from * 1.9, glide: 0.09, peak, attack: 0.02, decay: 0.1 });
  /** Water on its way through stones, up or down. */
  const runs = (
    kit: Kit,
    out: AudioNode,
    when: number,
    from: number,
    to: number,
    attack: number,
  ): number =>
    hiss(kit, out, when, {
      filter: 'bandpass',
      from,
      to,
      glide: 1.1,
      q: 1.2,
      peak: 0.12,
      attack,
      decay: 1.1,
    });
  return {
    // A cork out of a barrel of water.
    cannonPop: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'lowpass', from: 900, to: 200, peak: 0.2, decay: 0.14 });
      return tone(kit, out, when, { from: 210, to: 70, glide: 0.12, peak: 0.22, decay: 0.16 });
    },
    // A hoop that is hit rings a little higher, the warmer the kettle is: `note` is how warm.
    ringHit: (kit, out, when, { note = 0 }) => {
      const from = 520 * 2 ** (note / 12);
      tone(kit, out, when, { wave: 'triangle', from, peak: 0.12, decay: 0.3 });
      return tone(kit, out, when + 0.09, { from: from * 1.5, peak: 0.09, decay: 0.4 });
    },
    kettleSings: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'bandpass',
        from: 2400,
        q: 2,
        peak: 0.06,
        attack: 0.5,
        decay: 1.4,
      });
      return tone(kit, out, when, {
        from: 980,
        to: 1560,
        glide: 1.2,
        peak: 0.08,
        attack: 0.5,
        decay: 0.9,
      });
    },
    // A soft brush over chalk, there and back.
    brush: (kit, out, when) => {
      const { peak, decay } = { peak: 0.13, decay: 0.12 };
      hiss(kit, out, when, { filter: 'bandpass', from: 2600, to: 3800, peak, attack: 0.05, decay });
      return hiss(kit, out, when + 0.22, {
        filter: 'bandpass',
        from: 3600,
        to: 2200,
        peak,
        attack: 0.05,
        decay,
      });
    },
    // The eight parts of Everybody's Evening. `note` is in half tones over the root, C.
    eveDrum: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'lowpass', from: 700, to: 200, peak: 0.08, decay: 0.05 });
      return tone(kit, out, when, { from: 118, to: 58, glide: 0.09, peak: 0.26, decay: 0.2 });
    },
    eveBass: (kit, out, when, { note = 0 }) =>
      tone(kit, out, when, { wave: 'triangle', from: played(65.4, note), peak: 0.2, decay: 0.42 }),
    eveStrum: (kit, out, when, { note = 0 }) => {
      let end = when;
      [0, 4, 7].forEach((up, i) => {
        end = tone(kit, out, when + i * 0.018, {
          wave: 'triangle',
          from: played(130.8, note + up),
          peak: 0.055,
          decay: 0.3,
        });
      });
      return end;
    },
    eveTune: (kit, out, when, { note = 0 }) =>
      tone(kit, out, when, {
        wave: 'sawtooth',
        from: played(261.6, note),
        peak: 0.045,
        attack: 0.03,
        decay: 0.42,
      }),
    eveAnswer: (kit, out, when, { note = 0 }) =>
      tone(kit, out, when, { from: played(261.6, note), peak: 0.07, attack: 0.02, decay: 0.3 }),
    eveShaker: (kit, out, when) =>
      hiss(kit, out, when, { filter: 'highpass', from: 5200, peak: 0.05, decay: 0.06 }),
    eveBell: (kit, out, when, { note = 0 }) => {
      tone(kit, out, when, { from: played(261.6, note + 12), peak: 0.02, decay: 0.5 });
      return tone(kit, out, when, { from: played(261.6, note), peak: 0.06, decay: 1 });
    },
    eveHum: (kit, out, when, { note = 0 }) =>
      tone(kit, out, when, {
        from: played(130.8, note),
        peak: 0.09,
        attack: 0.18,
        decay: 1.5,
      }),
    // A crust, cooling: it cracks here and there, very small.
    crustCreak: (kit, out, when) =>
      snaps(kit, out, when, 3100, 0.09, [0, 0.05, 0.16, 0.2, 0.34, 0.52]),
    // Dough that turns over in its trough, and sighs.
    dough: (kit, out, when) => {
      hiss(kit, out, when, {
        filter: 'lowpass',
        from: 300,
        to: 130,
        glide: 0.5,
        peak: 0.07,
        attack: 0.16,
        decay: 0.5,
      });
      return blob(kit, out, when + 0.42, 96, 0.06);
    },
    glop: (kit, out, when) => {
      blob(kit, out, when, 120, 0.09);
      return blob(kit, out, when + 0.17, 170, 0.045);
    },
    // Ice on a wide water sings when it moves: a note that falls a long way.
    iceGroan: (kit, out, when) => {
      tone(kit, out, when, { from: 640, to: 96, glide: 0.55, peak: 0.05, decay: 0.8 });
      return tone(kit, out, when + 0.12, {
        wave: 'triangle',
        from: 72,
        to: 54,
        glide: 1,
        peak: 0.07,
        attack: 0.2,
        decay: 1.1,
      });
    },
    iceBreaks: (kit, out, when) => {
      snaps(kit, out, when, 2300, 0.26, [0, 0.03, 0.09]);
      return tone(kit, out, when + 0.02, {
        from: 880,
        to: 120,
        glide: 0.3,
        peak: 0.07,
        decay: 0.45,
      });
    },
    // A bough lets go of what lay on it.
    snowDrop: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'highpass', from: 3600, peak: 0.03, attack: 0.1, decay: 0.2 });
      return hiss(kit, out, when + 0.34, {
        filter: 'lowpass',
        from: 420,
        to: 160,
        glide: 0.1,
        peak: 0.12,
        decay: 0.16,
      });
    },
    // One bee, that has nowhere to be.
    beeLazy: (kit, out, when) => {
      const hum = { wave: 'sawtooth', glide: 0.8, peak: 0.016, attack: 0.25, decay: 0.8 } as const;
      tone(kit, out, when, { ...hum, from: 196, to: 226 });
      return tone(kit, out, when + 0.8, { ...hum, from: 226, to: 182 });
    },
    // Split logs, picked up one after another.
    woodUp: (kit, out, when) => {
      let end = when;
      [310, 262, 348].forEach((from, i) => {
        end = tone(kit, out, when + i * 0.11, {
          wave: 'triangle',
          from,
          to: from * 0.8,
          glide: 0.04,
          peak: 0.12,
          decay: 0.08,
        });
      });
      return end;
    },
    // And thrown on: a door of iron, and then it catches.
    fireFed: (kit, out, when) => {
      tone(kit, out, when, { wave: 'triangle', from: 420, to: 380, peak: 0.1, decay: 0.2 });
      snaps(kit, out, when + 0.3, 1900, 0.16, [0, 0.08, 0.12, 0.27, 0.4]);
      return hiss(kit, out, when + 0.3, {
        filter: 'lowpass',
        from: 240,
        to: 760,
        glide: 0.5,
        peak: 0.13,
        attack: 0.25,
        decay: 0.7,
      });
    },
    drains: (kit, out, when) => {
      runs(kit, out, when, 900, 260, 0.1);
      blob(kit, out, when + 0.7, 150, 0.06);
      return blob(kit, out, when + 0.94, 118, 0.07);
    },
    fills: (kit, out, when) => {
      blob(kit, out, when + 0.1, 104, 0.06);
      return runs(kit, out, when, 240, 820, 0.5);
    },
    // All of the stone at once, so softly that one is not sure.
    crystalHum: (kit, out, when) => {
      let end = when;
      [523.25, 784.9, 1049].forEach((from, i) => {
        end = tone(kit, out, when + i * 0.3, { from, peak: 0.016, attack: 0.7, decay: 1.8 });
      });
      return end;
    },
    // A wet finger on a glass, and then the glass by itself: the true note and two over it.
    crystalRing: (kit, out, when, { note = 0 }) => {
      const from = 523.25 * 2 ** (note / 12);
      tone(kit, out, when, { from: from * 2.76, peak: 0.035, decay: 0.35 });
      tone(kit, out, when, { from: from * 2, peak: 0.05, decay: 0.8 });
      return tone(kit, out, when, { from, peak: 0.12, decay: 1.5 });
    },
    // One drop into deep water, a long way under a roof.
    waxDrip: (kit, out, when) => {
      tone(kit, out, when, { from: 900, to: 1500, peak: 0.03, decay: 0.07 });
      return tone(kit, out, when + 0.16, { from: 760, to: 1200, peak: 0.01, decay: 0.12 });
    },
    // Wax that runs, and rings as it goes.
    waxNote: (kit, out, when) => {
      const from = [392, 466.2, 523.3, 622.3][Math.floor(Math.random() * 4)] ?? 392;
      tone(kit, out, when, { from: from * 2, peak: 0.014, decay: 0.5 });
      return tone(kit, out, when, { from, peak: 0.028, attack: 0.02, decay: 1.4 });
    },
    // A great flame that ducks, and stands up again.
    waxGutter: (kit, out, when) => {
      hiss(kit, out, when, { filter: 'bandpass', from: 320, to: 180, peak: 0.05, decay: 0.3 });
      return hiss(kit, out, when + 0.34, {
        filter: 'bandpass',
        from: 240,
        to: 420,
        peak: 0.04,
        decay: 0.7,
      });
    },
    // Something at work, a wall or two away.
    combHum: (kit, out, when) => {
      tone(kit, out, when, { from: 110, peak: 0.03, attack: 0.8, decay: 2.2 });
      return tone(kit, out, when, { from: 165.4, peak: 0.018, attack: 1, decay: 2 });
    },
    // A seal goes into soft wax, and comes off again.
    waxPress: (kit, out, when) => {
      tone(kit, out, when, { from: 150, to: 90, peak: 0.1, decay: 0.12 });
      return tone(kit, out, when + 0.2, { from: 300, to: 520, peak: 0.05, decay: 0.08 });
    },
    // A wick takes the light, each a step over the last.
    wickLit: (kit, out, when, { note = 0 }) => {
      hiss(kit, out, when, { filter: 'bandpass', from: 900, to: 2400, peak: 0.05, decay: 0.16 });
      return tone(kit, out, when + 0.08, { from: 392 * 2 ** (note / 12), peak: 0.07, decay: 0.8 });
    },
    // A small hammer, three times, and something comes loose.
    chip: (kit, out, when) => {
      snaps(kit, out, when, 2900, 0.24, [0, 0.19, 0.38]);
      for (const [i, from] of [1568, 2093].entries()) {
        tone(kit, out, when + 0.46 + i * 0.09, { from, peak: 0.07, decay: 0.5 });
      }
      return tone(kit, out, when + 0.62, { from: 2637, peak: 0.05, decay: 0.7 });
    },
    // A spade into dust, twice. The nearer to a bone, the more it rings.
    spade: (kit, out, when, { note = 0 }) => {
      for (const after of [0, 0.24]) {
        hiss(kit, out, when + after, {
          filter: 'lowpass',
          from: 1700,
          to: 600,
          peak: 0.26,
          attack: 0.02,
          decay: 0.13,
        });
      }
      return tone(kit, out, when + 0.3, {
        from: [170, 520, 1320][note] ?? 170,
        peak: 0.05 + note * 0.03,
        decay: 0.1 + note * 0.18,
      });
    },
    // Dry knocks that climb: something hollow comes up.
    boneUp: (kit, out, when) => {
      let end = when;
      for (const [i, from] of [392, 523, 659, 988].entries()) {
        end = tone(kit, out, when + i * 0.11, { from, to: from * 0.96, peak: 0.16, decay: 0.12 });
      }
      return end;
    },
    // As wide as a table, and it spins once on its rim before it is lifted.
    buttonUp: (kit, out, when) => {
      snaps(kit, out, when, 900, 0.22, [0, 0.16, 0.28, 0.37, 0.43]);
      for (const [i, from] of [392, 494, 587].entries()) {
        tone(kit, out, when + 0.5 + i * 0.12, { from, peak: 0.09, decay: 0.7 });
      }
      return tone(kit, out, when + 0.86, { from: 784, peak: 0.09, decay: 1.1 });
    },
  };
}
