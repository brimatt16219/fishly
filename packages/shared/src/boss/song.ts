import type { RodStats, SongRules } from '@fishly/content';
import type { BossPhaseSecret } from '@fishly/content/secret';
import { stream } from '../random.ts';
import type { LineSetup, LineState } from './line.ts';

/**
 * A song in place of the bar, for a boss that has one. Notes come along to a gate: press
 * as one is in it, hold a long one to its end, and let an echo go by. While the player is
 * in tune the grip fills and the strength that all share goes down, as with the mark in
 * the bar; out of tune it drains. So a song weighs what a bar does.
 *
 * It is played by page and room like the bar is, from the same presses with their steps,
 * and uses only adding, multiplying, dividing, comparing and rounding. Every step counts
 * from the start of the turn.
 */

export interface SongNote {
  /** When it is in the middle of the gate. */
  at: number;
  /** Until when it is held. For a note that is only struck the same as `at`. */
  until: number;
  /** How high it is, from 0 to 6. */
  high: number;
  /** An echo: whoever presses at it loses grip. */
  echo?: true;
  /** It falls away for a rod with this much Calm. */
  calm?: number;
}

/** What one player's song goes by. */
export interface SongSetup {
  /** Steps before and after a note in which a press counts as it: the half of the gate. */
  window: number;
  calm: number;
  stray: number;
  echo: number;
  missed: number;
}

export type SongFate = 'hit' | 'missed' | 'echo' | 'passed' | 'dropped' | 'stray';

export interface SongState {
  /** The last note and the last echo that are over and done with, by their steps. */
  done: number;
  passed: number;
  /** The end of the note that is held now, or nothing. */
  holds: number;
  was: boolean;
  /** Whether the first note has come: until then nothing is lost. */
  begun: boolean;
  /** What became of the last few, with the steps of the notes; of a stray press, its own. */
  fates: { at: number; how: SongFate }[];
}

/** A line that has just taken hold is let be for so many steps: the page has yet to hear of it. */
const LEADS = 60;
/** A note that comes within so many steps is due. */
const SOON = 45;
/** How many fates are kept, for the picture. */
const KEPT = 6;
/** Steps from the start of a turn to its first note, while everybody throws. */
const QUIET = 96;

export function songSetup(
  { window, costs }: SongRules,
  { control, calm }: Pick<RodStats, 'control' | 'calm'>,
): SongSetup {
  const wide = Math.round(window.steps + control * window.perControl);
  return { window: Math.min(window.widest, wide), calm, ...costs };
}

export const startSong = (step: number): SongState => ({
  done: step + LEADS,
  passed: step + LEADS,
  holds: 0,
  // A button that is down as the line takes hold is still the one of the throw.
  was: true,
  begun: false,
  fates: [],
});

export const copySong = (song: SongState): SongState => ({
  ...song,
  fates: song.fates.map((one) => ({ ...one })),
});

/** Whether a note is there at all for somebody's rod. */
export const isSung = ({ calm }: SongNote, setup: SongSetup): boolean =>
  calm === undefined || setup.calm < calm;

/** The note or echo that a press at this step would count as. */
export function noteAt(
  { done, passed }: SongState,
  setup: SongSetup,
  notes: readonly SongNote[],
  step: number,
): SongNote | undefined {
  let found: SongNote | undefined;
  let nearest = setup.window + 1;
  for (const note of notes) {
    if (note.at <= (note.echo ? passed : done) || !isSung(note, setup)) continue;
    const away = Math.abs(step - note.at);
    // Between the two, the note: nobody is to lose by pressing half way.
    if (away > nearest || (away === nearest && note.echo)) continue;
    if (away > setup.window) continue;
    nearest = away;
    found = note;
  }
  return found;
}

/** Plays one step of a song. Does nothing once the line has snapped. */
export function stepSong(
  line: LineState,
  setup: LineSetup,
  notes: readonly SongNote[],
  holding: boolean,
): void {
  const { song } = line;
  const rules = setup.song;
  if (line.snapped || !song || !rules) return;
  const { step } = line;
  const fate = (at: number, how: SongFate): void => {
    song.fates.push({ at, how });
    if (song.fates.length > KEPT) song.fates.shift();
  };
  const isPress = holding && !song.was;
  const isLetGo = !holding && song.was;
  song.was = holding;

  if (isPress) {
    const note = noteAt(song, rules, notes, step);
    const late = notes.find(
      (one) => step > one.at && step < one.until - rules.window && isSung(one, rules),
    );
    if (note?.echo) {
      song.passed = note.at;
      line.inside = false;
      line.grip -= rules.echo;
      fate(note.at, 'echo');
    } else if (note) {
      song.done = note.at;
      song.begun = true;
      line.inside = true;
      if (note.until > note.at) song.holds = note.until;
      fate(note.at, 'hit');
    } else if (late) {
      // Whoever has missed the head of a long one may still join in.
      song.holds = late.until;
      line.inside = true;
      fate(late.at, 'hit');
    } else if (song.begun) {
      line.inside = false;
      line.grip -= rules.stray;
      fate(step, 'stray');
    }
  }
  if (song.holds > 0) {
    if (isLetGo && step < song.holds - rules.window) {
      line.inside = false;
      line.grip -= rules.missed;
      fate(song.done, 'dropped');
    }
    if (!holding || step >= song.holds) song.holds = 0;
  }
  let isDue = false;
  for (const note of notes) {
    if (!isSung(note, rules)) continue;
    if (step <= note.at + rules.window) {
      if (!note.echo && note.at > song.done && note.at <= step + SOON) isDue = true;
      continue;
    }
    if (note.echo) {
      if (note.at <= song.passed) continue;
      song.passed = note.at;
      fate(note.at, 'passed');
    } else if (note.at > song.done) {
      song.done = note.at;
      song.begun = true;
      line.inside = false;
      line.grip -= rules.missed;
      fate(note.at, 'missed');
    }
  }

  if (song.begun && line.grace > 0) line.grace--;
  if (line.inside) line.grip += setup.fill;
  // Out of tune, but there is nothing to press: nobody loses their line to a rest.
  else if (line.grace === 0 && isDue) line.grip -= setup.drain;
  if (line.grip > 1) line.grip = 1;
  if (line.grip <= 0) {
    line.grip = 0;
    line.snapped = true;
  }
  line.step++;
}

export interface SongSource {
  /** Every note that comes before a step, given once each and in order. */
  until(step: number): SongNote[];
}

/** The song of one turn: one of its lines after another, never the same twice running. Server only. */
export function createSong(
  { song, gap }: Pick<BossPhaseSecret, 'song' | 'gap'>,
  seed: number,
  stepsPerSecond: number,
): SongSource {
  const random = stream(seed, 'song');
  const { eighth, phrases } = song ?? { eighth: 1, phrases: [] };
  let ready: SongNote[] = [];
  let at = QUIET;
  let last = -1;
  const more = (): void => {
    let next = Math.floor(random() * (last < 0 ? phrases.length : phrases.length - 1));
    if (last >= 0 && next >= last) next++;
    last = next;
    const phrase = phrases[next];
    if (!phrase) throw new Error('A song without lines');
    const { notes, echo = 0, eighths } = phrase;
    const own = notes.map(([when, long, high, calm]): SongNote => {
      const from = at + when * eighth;
      return { at: from, until: from + long * eighth, high, ...(calm && { calm }) };
    });
    const back = own.slice(0, notes.filter(([when]) => when < echo).length).map((note) => {
      const from = note.at + echo * eighth;
      return { ...note, at: from, until: from, echo: true as const };
    });
    ready.push(...own, ...back);
    ready.sort((a, b) => a.at - b.at);
    // It takes breath for whole eighths, so that the beat goes on.
    const breath = gap.least + (gap.most - gap.least) * random();
    at += (eighths + Math.round((breath * stepsPerSecond) / eighth)) * eighth;
  };
  return {
    until(step) {
      while (at < step) more();
      const out = ready.filter((note) => note.at < step);
      ready = ready.filter((note) => note.at >= step);
      return out;
    },
  };
}
