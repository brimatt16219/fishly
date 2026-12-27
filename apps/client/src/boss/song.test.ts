import { CLAMORNE } from '@fishly/content';
import {
  type BossEvent,
  type BossRequest,
  lineSetup,
  playLine,
  type SongNote,
  startLine,
} from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { BossLine } from './BossLine';
import { drawSong, type SongPicture, STAVE_HEIGHT, stepsAhead } from './drawSong';

const setup = lineSetup(CLAMORNE.line, { control: 32, calm: 32 }, 0.8);
const PATH = Array.from({ length: 1000 }, () => 500);
const NOTES: SongNote[] = [
  { at: 100, until: 100, high: 0 },
  { at: 140, until: 180, high: 2 },
  { at: 220, until: 220, high: 0, echo: true },
  { at: 260, until: 260, high: 3 },
];

function newLine() {
  const sent: BossRequest[] = [];
  const heard: string[] = [];
  const line = new BossLine(2.5, 60, (request) => sent.push(request), {
    took: () => {},
    snapped: () => heard.push('snapped'),
    refused: () => {},
    sounds: (note, how) => heard.push(`${how} ${note?.at ?? ''}`.trim()),
  });
  const path = { type: 'path', turn: 1, now: 0, from: 0, path: PATH, attacks: [], notes: NOTES };
  line.receive(path as BossEvent, 0);
  line.throw(0);
  line.receive({ type: 'line', to: 'me', turn: 1, from: 6, setup }, 0.05);
  return { line, sent, heard };
}

/** What the room makes of the presses that were sent. */
function asRoom(sent: readonly BossRequest[], until: number) {
  const state = startLine(setup, 6);
  let holding = false;
  while (state.step < until) {
    for (const one of sent) {
      if (one.type === 'press' && one.step === state.step) holding = one.held;
    }
    playLine(state, setup, { path: PATH, attacks: [], notes: NOTES }, holding);
  }
  return state;
}

/** Plays the page with taps at these seconds, each `long` seconds, in frames of this length. */
function play(taps: readonly (readonly [number, number])[], tapsOnly: boolean, frame: number) {
  const { line, sent, heard } = newLine();
  let last = 0;
  for (let now = frame; now < 5.2; now += frame) {
    const holding = taps.some(([at, long]) => now >= at && now < at + long);
    const tapped = taps.some(([at]) => at > last && at <= now);
    line.update(now, holding, { tapped, tapsOnly });
    last = now;
  }
  const step = line.picture()?.step ?? 0;
  return { sent, heard, step, picture: line.picture()?.song, room: asRoom(sent, step + 1) };
}

const WELL = ['hit 100', 'hit 140', 'passed 220', 'hit 260'];

describe('a song as the page plays it', () => {
  const [first, long, last] = [100 / 60, 140 / 60, 260 / 60];

  it('sounds each note once, and comes out as the room has it, at any frame rate', () => {
    for (const frame of [1 / 144, 1 / 60, 1 / 30, 1 / 20]) {
      const { heard, picture, room } = play(
        [
          [first, 0.08],
          [long, 0.66],
          [last, 0.08],
        ],
        false,
        frame,
      );
      expect(heard, `${frame}`).toEqual(WELL);
      expect(picture?.grip).toBe(room.grip);
      expect(picture?.inTune).toBe(true);
    }
  });

  it('hears a tap that was over within a frame', () => {
    const { heard, room } = play([[first, 0.004]], false, 1 / 25);
    expect(heard[0]).toBe('hit 100');
    expect(room.song?.fates[0]?.how).toBe('hit');
  });

  it('holds the long ones by itself for whoever reels by taps', () => {
    for (const held of [0.05, 2.4]) {
      const taps = [
        [first, 0.05],
        [long, held === 2.4 ? 1.2 : held],
        [last, 0.05],
      ] as const;
      const { heard, picture, room } = play(taps, true, 1 / 60);
      expect(heard).toEqual(WELL);
      expect(picture?.grip).toBe(room.grip);
    }
  });
});

describe('the picture of a song', () => {
  const song: SongPicture = {
    ...{ step: 95, grip: 0.6, inTune: true, down: false, window: 9, holds: 0 },
    notes: NOTES,
    fates: [],
  };
  const cells = (more: Partial<SongPicture>): string =>
    drawSong(128, { ...song, ...more }).cells.join();

  it('keeps to its size on the narrowest phone, and shows notes long enough before', () => {
    for (const width of [70, 116, 128]) {
      const sprite = drawSong(width, song);
      expect([sprite.width, sprite.height]).toEqual([width, STAVE_HEIGHT + 7]);
    }
    expect(stepsAhead(116)).toBeGreaterThan(90);
    // The room sends notes at least this far ahead.
    expect(stepsAhead(128)).toBeLessThanOrEqual(150);
  });

  it('tells what a note wants, and what became of it, by shape and not by colour alone', () => {
    const shape = (note: SongNote, how?: 'hit' | 'missed' | 'echo'): string => {
      const fates = how ? [{ at: note.at, how }] : [];
      const { cells: all, width } = drawSong(128, { ...song, notes: [note], fates });
      const none = drawSong(128, { ...song, notes: [], fates }).cells;
      expect(width).toBe(128);
      return Array.from(all, (cell, i) => (cell === none[i] ? '.' : '#')).join('');
    };
    const struck = { at: 150, until: 150, high: 4 };
    const seen = [
      shape(struck),
      shape({ ...struck, until: 200 }),
      shape({ ...struck, echo: true }),
      shape(struck, 'hit'),
      shape(struck, 'missed'),
      shape({ ...struck, echo: true }, 'echo'),
      shape({ ...struck, high: 5 }),
    ];
    expect(new Set(seen).size).toBe(seen.length);
    expect(cells({ down: true })).not.toBe(cells({}));
    expect(cells({ window: 6 })).not.toBe(cells({}));
  });
});
