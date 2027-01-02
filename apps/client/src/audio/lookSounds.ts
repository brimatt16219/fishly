import type { MomentLook } from '@fishly/content';
import type { EffectOptions, HissShape, Kit, ToneShape } from './recipes';

/*
 * Two sounds for each moment of the older rods (task 5.145): one as it comes, or for each step of
 * what climbs, and one as it does its work. They are lists of notes and breaths and no code.
 */
export type LookSound = `${MomentLook}Comes` | `${MomentLook}Does`;

type Tone = (kit: Kit, out: AudioNode, when: number, t: ToneShape) => number;
type Hiss = (kit: Kit, out: AudioNode, when: number, h: HissShape) => number;
type Recipe = (kit: Kit, out: AudioNode, when: number, options: EffectOptions) => number;

interface Heard {
  /** Seconds after it begins, and the note. */
  notes?: readonly (readonly [number, ToneShape])[];
  airs?: readonly (readonly [number, HissShape])[];
  /** The notes climb with `note`. */
  climbs?: true;
}

/** Up two octaves of five notes, as shares of the first. */
const STEPS = [1, 1.125, 1.25, 1.5, 1.667, 2, 2.25, 2.5, 3];

const bell = (from: number, peak = 0.06, decay = 0.5): ToneShape => ({
  wave: 'sine',
  from,
  peak,
  decay,
});
const soft = (from: number, peak = 0.05, decay = 0.25): ToneShape => ({
  wave: 'triangle',
  from,
  peak,
  decay,
});
const thud = (from: number, to: number, peak = 0.3, decay = 0.35): ToneShape => ({
  wave: 'sine',
  from,
  to,
  peak,
  decay,
});
const band = (from: number, to: number, peak: number, decay: number, attack = 0.02): HissShape => ({
  filter: 'bandpass',
  from,
  to,
  q: 0.9,
  peak,
  attack,
  decay,
});
const low = (from: number, to: number, peak: number, decay: number): HissShape => ({
  filter: 'lowpass',
  from,
  to,
  peak,
  decay,
});
const high = (from: number, peak: number, decay: number): HissShape => ({
  filter: 'highpass',
  from,
  peak,
  decay,
});

const HEARD: Readonly<Record<MomentLook, readonly [comes: Heard, does: Heard]>> = {
  blocks: [
    { airs: [[0, low(420, 160, 0.16, 1.1)]] },
    {
      notes: [
        [0, thud(110, 45)],
        [0.06, thud(140, 50, 0.2)],
      ],
      airs: [[0, low(900, 140, 0.2, 0.4)]],
    },
  ],
  stairway: [
    {
      notes: [
        [0, soft(392)],
        [0.07, bell(784, 0.03)],
      ],
      climbs: true,
    },
    {
      notes: [
        [0, bell(784)],
        [0.1, bell(988)],
        [0.2, bell(1175)],
        [0.32, bell(1568, 0.07, 0.8)],
      ],
    },
  ],
  wish: [
    { airs: [[0, band(1800, 3200, 0.04, 0.9, 0.3)]] },
    {
      notes: [
        [0, bell(880)],
        [0.09, bell(1319)],
        [0.2, bell(1760, 0.05, 0.7)],
      ],
    },
  ],
  spate: [
    {
      airs: [
        [0, band(500, 1600, 0.16, 2.6, 0.25)],
        [0, low(700, 260, 0.12, 2.8)],
      ],
    },
    {
      notes: [
        [0, soft(523)],
        [0.1, soft(784)],
      ],
      airs: [[0, low(1200, 200, 0.14, 0.5)]],
    },
  ],
  ladle: [
    {
      notes: [
        [0, bell(620, 0.04, 0.2)],
        [0.05, bell(930, 0.03, 0.25)],
      ],
    },
    {
      notes: [[0, thud(300, 130, 0.14)]],
      airs: [
        [0, band(700, 380, 0.15, 0.7, 0.1)],
        [0.25, high(4200, 0.05, 0.6)],
      ],
    },
  ],
  coral: [
    { notes: [[0, { wave: 'sine', from: 440, to: 520, peak: 0.06, decay: 0.16 }]], climbs: true },
    {
      notes: [
        [0, bell(659)],
        [0.06, bell(880)],
        [0.12, bell(1047)],
        [0.18, bell(1319, 0.06, 0.8)],
      ],
      airs: [[0, high(3600, 0.05, 0.5)]],
    },
  ],
  bogwater: [
    {
      notes: [
        [0, { wave: 'sine', from: 150, to: 230, peak: 0.16, decay: 0.14 }],
        [0.16, { wave: 'sine', from: 190, to: 290, peak: 0.1, decay: 0.12 }],
      ],
    },
    {
      notes: [
        [0, thud(170, 70, 0.22, 0.5)],
        [0.1, { wave: 'sine', from: 120, to: 260, peak: 0.14, decay: 0.2 }],
      ],
      airs: [[0, low(500, 160, 0.1, 0.6)]],
    },
  ],
  strays: [
    {
      notes: [
        [0, bell(988, 0.045, 0.3)],
        [0.06, bell(1480, 0.025, 0.3)],
      ],
      climbs: true,
    },
    {
      notes: [[0, { wave: 'sine', from: 1400, to: 620, peak: 0.05, decay: 0.4 }]],
      airs: [[0, band(2600, 1200, 0.05, 0.35)]],
    },
  ],
  ferry: [
    { airs: [[0, low(500, 300, 0.06, 0.3)]] },
    { notes: [[0, thud(180, 90, 0.18, 0.16)]], airs: [[0.03, band(900, 420, 0.1, 0.35)]] },
  ],
  pins: [
    { notes: [[0, soft(1568, 0.02, 0.06)]] },
    {
      notes: [
        [0, { wave: 'triangle', from: 1900, to: 1200, peak: 0.06, decay: 0.07 }],
        [0.05, bell(2349, 0.03, 0.2)],
      ],
    },
  ],
  lamplight: [
    { airs: [[0, high(3000, 0.03, 0.2)]] },
    {
      notes: [
        [0.08, bell(659)],
        [0.2, bell(988, 0.05, 0.9)],
      ],
      airs: [[0, band(1600, 2800, 0.07, 0.3, 0.05)]],
    },
  ],
  faces: [
    {
      notes: [
        [0, { wave: 'triangle', from: 330, peak: 0.06, decay: 0.18 }],
        [0.05, soft(495, 0.03)],
      ],
      climbs: true,
    },
    {
      notes: [
        [0, bell(660)],
        [0.08, bell(990)],
        [0.16, bell(1320, 0.06, 0.7)],
      ],
    },
  ],
  trail: [
    { airs: [[0, band(900, 1800, 0.05, 0.3)]] },
    {
      airs: [
        [0, band(700, 2400, 0.12, 0.45, 0.06)],
        [0.1, high(3800, 0.04, 0.4)],
      ],
    },
  ],
  rake: [
    {
      notes: [
        [0, bell(523, 0.04, 0.9)],
        [0.3, bell(392, 0.03, 0.9)],
      ],
    },
    {
      notes: [
        [0.1, bell(784)],
        [0.22, bell(1175)],
        [0.36, bell(1568, 0.05, 1)],
      ],
      airs: [[0, band(600, 1500, 0.13, 0.5, 0.1)]],
    },
  ],
  cradle: [
    {
      notes: [
        [0, { wave: 'triangle', from: 210, to: 260, peak: 0.05, decay: 0.3 }],
        [0.45, { wave: 'triangle', from: 260, to: 205, peak: 0.05, decay: 0.3 }],
      ],
    },
    {
      notes: [
        [0, bell(784, 0.05)],
        [0.18, bell(659, 0.05)],
        [0.36, bell(523, 0.05, 0.9)],
      ],
    },
  ],
  whiteheat: [
    {
      notes: [[0, { wave: 'sawtooth', from: 90, to: 180, peak: 0.04, attack: 0.3, decay: 0.8 }]],
      airs: [[0, band(400, 1200, 0.06, 0.8, 0.3)]],
    },
    {
      notes: [[0, thud(160, 60, 0.24)]],
      airs: [
        [0, high(2600, 0.17, 1.1)],
        [0, low(1400, 200, 0.16, 0.5)],
      ],
    },
  ],
  hush: [
    {
      notes: [[0, { wave: 'sine', from: 98, peak: 0.13, attack: 0.5, decay: 1 }]],
      airs: [[0, band(500, 260, 0.05, 1.2, 0.4)]],
    },
    {
      notes: [
        [0, { wave: 'sine', from: 196, peak: 0.1, attack: 0.08, decay: 1.1 }],
        [0.05, bell(587, 0.04, 1.1)],
      ],
    },
  ],
  icing: [
    {
      notes: [
        [0, soft(2093, 0.025, 0.08)],
        [0.13, soft(1760, 0.025, 0.08)],
        [0.3, soft(2349, 0.025, 0.1)],
      ],
      airs: [[0, high(5000, 0.035, 1)]],
    },
    {
      notes: [
        [0, bell(1568, 0.06, 0.4)],
        [0.03, bell(2093, 0.05, 0.6)],
        [0, thud(220, 90, 0.16, 0.2)],
      ],
      airs: [[0, high(3400, 0.1, 0.35)]],
    },
  ],
  weather: [
    { airs: [[0, band(320, 900, 0.12, 1.1, 0.4)]] },
    { notes: [[0, thud(95, 38, 0.3, 0.7)]], airs: [[0, low(2200, 120, 0.24, 0.8)]] },
  ],
  crown: [
    {
      notes: [[0, { wave: 'sawtooth', from: 110, to: 165, peak: 0.03, attack: 0.4, decay: 0.8 }]],
      airs: [[0, band(500, 1400, 0.08, 1.1, 0.4)]],
    },
    {
      notes: [
        [0, thud(120, 40, 0.3, 0.6)],
        [0.05, bell(1047, 0.04, 0.5)],
      ],
      airs: [
        [0, high(2400, 0.16, 0.16)],
        [0.05, low(1800, 120, 0.22, 0.7)],
      ],
    },
  ],
  bell: [
    { notes: [[0, { wave: 'triangle', from: 190, to: 230, peak: 0.05, decay: 0.35 }]] },
    {
      notes: [
        [0, bell(147, 0.2, 1.6)],
        [0, bell(349, 0.09, 1.2)],
        [0, bell(440, 0.05, 0.9)],
        [0, bell(888, 0.03, 0.5)],
      ],
      climbs: true,
    },
  ],
  panes: [
    {
      notes: [
        [0, bell(784, 0.05, 0.35)],
        [0.02, bell(1960, 0.015, 0.2)],
      ],
      climbs: true,
    },
    {
      notes: [
        [0, soft(392, 0.06, 1.2)],
        [0, soft(494, 0.05, 1.2)],
        [0, soft(587, 0.05, 1.2)],
        [0.08, bell(1568, 0.05, 1)],
      ],
    },
  ],
  deep: [
    { notes: [[0, { wave: 'sine', from: 46, to: 62, peak: 0.24, attack: 0.5, decay: 1 }]] },
    {
      notes: [
        [0, { wave: 'sine', from: 70, to: 36, peak: 0.34, attack: 0.05, decay: 1.2 }],
        [0.1, { wave: 'triangle', from: 140, to: 74, peak: 0.08, decay: 0.9 }],
      ],
      airs: [[0, low(600, 120, 0.18, 1)]],
    },
  ],
  sleepers: [
    {
      notes: [
        [0, bell(523, 0.045, 0.7)],
        [0.16, bell(392, 0.035, 0.7)],
      ],
      climbs: true,
    },
    {
      notes: [
        [0, bell(523, 0.06, 1.3)],
        [0.14, bell(659, 0.05, 1.2)],
        [0.28, bell(784, 0.05, 1.2)],
        [0, { wave: 'sine', from: 65, peak: 0.16, attack: 0.1, decay: 1.2 }],
      ],
    },
  ],
};

const recipeOf =
  ({ notes = [], airs = [], climbs }: Heard, tone: Tone, hiss: Hiss): Recipe =>
  (kit, out, when, { note = 0 }) => {
    const by = climbs ? (STEPS[Math.min(STEPS.length - 1, Math.max(0, note))] ?? 1) : 1;
    let end = when;
    for (const [at, one] of notes) {
      const up = { ...one, from: one.from * by, ...(one.to && { to: one.to * by }) };
      end = Math.max(end, tone(kit, out, when + at, up));
    }
    for (const [at, one] of airs) end = Math.max(end, hiss(kit, out, when + at, one));
    return end;
  };

export function lookSounds(tone: Tone, hiss: Hiss): Record<LookSound, Recipe> {
  const all = Object.entries(HEARD).flatMap(([look, [comes, does]]) => [
    [`${look}Comes`, recipeOf(comes, tone, hiss)],
    [`${look}Does`, recipeOf(does, tone, hiss)],
  ]);
  return Object.fromEntries(all);
}
