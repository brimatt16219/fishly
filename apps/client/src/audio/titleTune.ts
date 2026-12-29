import { type Kit, tone } from './recipes';

/*
 * The tune of the title screen, made in code like every other sound: a slow music box over
 * two low notes a bar, in three-four time. It goes round until the player goes in.
 */

/** Seconds of one beat. */
const BEAT = 0.52;
const BEATS_A_BAR = 3;
/** Quieter than any sound that tells the player something. */
const PEAK = 0.05;

/** Half tones over A3 for each letter of the scale of D major that the tune uses. */
const NOTES: Record<string, number> = {
  D3: -7,
  A3: 0,
  G3: -2,
  B3: 2,
  E3: -5,
  F3: -3,
  C4: 4,
  D4: 5,
  E4: 7,
  F4: 9,
  G4: 10,
  A4: 12,
  B4: 14,
  C5: 16,
  D5: 17,
  E5: 19,
  F5: 21,
};

/** Bars: the low notes, then the tune as note and the beat it falls on. */
const BARS: readonly { low: readonly [string, string]; tune: readonly [string, number][] }[] = [
  {
    low: ['D3', 'A3'],
    tune: [
      ['F4', 0],
      ['A4', 1],
      ['D5', 2],
    ],
  },
  {
    low: ['G3', 'B3'],
    tune: [
      ['B4', 0],
      ['A4', 2],
    ],
  },
  {
    low: ['D3', 'A3'],
    tune: [
      ['F4', 0],
      ['E4', 1],
      ['D4', 2],
    ],
  },
  { low: ['A3', 'C4'], tune: [['E4', 0]] },
  {
    low: ['D3', 'A3'],
    tune: [
      ['F4', 0],
      ['A4', 1],
      ['D5', 2],
    ],
  },
  {
    low: ['G3', 'B3'],
    tune: [
      ['E5', 0],
      ['D5', 1.5],
      ['B4', 2],
    ],
  },
  {
    low: ['A3', 'E3'],
    tune: [
      ['A4', 0],
      ['G4', 1],
      ['E4', 2],
    ],
  },
  { low: ['D3', 'A3'], tune: [['D4', 0]] },
  {
    low: ['G3', 'B3'],
    tune: [
      ['B4', 0],
      ['D5', 2],
    ],
  },
  {
    low: ['D3', 'F3'],
    tune: [
      ['A4', 0],
      ['F4', 2],
    ],
  },
  {
    low: ['E3', 'B3'],
    tune: [
      ['G4', 0],
      ['F4', 1],
      ['E4', 2],
    ],
  },
  {
    low: ['A3', 'E3'],
    tune: [
      ['A4', 0],
      ['C5', 2],
    ],
  },
  {
    low: ['G3', 'B3'],
    tune: [
      ['D5', 0],
      ['B4', 1],
      ['G4', 2],
    ],
  },
  {
    low: ['D3', 'F3'],
    tune: [
      ['F4', 0],
      ['A4', 2],
    ],
  },
  {
    low: ['A3', 'E3'],
    tune: [
      ['G4', 0],
      ['E4', 1],
      ['C4', 2],
    ],
  },
  { low: ['D3', 'A3'], tune: [['D4', 0]] },
];

export interface TuneNote {
  hertz: number;
  /** Seconds after the tune's first. */
  at: number;
  isLow: boolean;
}

/** Seconds the tune takes before it begins again. */
export const TUNE_LASTS = BARS.length * BEATS_A_BAR * BEAT;

export function tuneNotes(): TuneNote[] {
  const hertz = (name: string): number => {
    const step = NOTES[name];
    if (step === undefined) throw new Error(`The tune has no note called ${name}`);
    return 220 * 2 ** (step / 12);
  };
  return BARS.flatMap(({ low, tune }, bar) => {
    const from = bar * BEATS_A_BAR * BEAT;
    return [
      { hertz: hertz(low[0]), at: from, isLow: true },
      { hertz: hertz(low[1]), at: from + BEAT, isLow: true },
      ...tune.map(([name, beat]) => ({ hertz: hertz(name), at: from + beat * BEAT, isLow: false })),
    ];
  }).sort((a, b) => a.at - b.at);
}

/** Plays the tune round and round, asked each frame for what comes next. */
export class TitleTune {
  private readonly notes = tuneNotes();
  private next = 0;
  private round = 0;
  private begins: number | undefined;
  private readonly out: GainNode;

  constructor(
    private readonly kit: Kit,
    to: AudioNode,
  ) {
    this.out = kit.context.createGain();
    this.out.connect(to);
  }

  /** `ahead` is how many seconds of it to have ready. */
  update(ahead: number): void {
    const now = this.kit.context.currentTime;
    this.begins ??= now + 0.3;
    for (;;) {
      const note = this.notes[this.next];
      if (!note) return;
      const when = this.begins + this.round * TUNE_LASTS + note.at;
      if (when > now + ahead) return;
      // One that a page out of sight has missed is left out.
      if (when >= now) this.strike(note, when);
      this.next++;
      if (this.next === this.notes.length) {
        this.next = 0;
        this.round++;
      }
    }
  }

  private strike({ hertz, isLow }: TuneNote, when: number): void {
    const { kit, out } = this;
    if (isLow) {
      tone(kit, out, when, { from: hertz, peak: PEAK * 0.7, attack: 0.04, decay: 1.6 });
      return;
    }
    tone(kit, out, when, { wave: 'triangle', from: hertz, peak: PEAK, attack: 0.008, decay: 1.5 });
    // The octave over it, softer, as a music box has.
    tone(kit, out, when, { from: hertz * 2, peak: PEAK / 3, attack: 0.004, decay: 0.8 });
  }

  /** Dies away over a second and a half. */
  stop(): void {
    this.out.gain.setTargetAtTime(0, this.kit.context.currentTime, 0.4);
    window.setTimeout(() => this.out.disconnect(), 2500);
  }
}
