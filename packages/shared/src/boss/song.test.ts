import { CLAMORNE } from '@fishly/content';
import { type BossSecret, CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { stream } from '../random.ts';
import { BOT_SKILLS } from './bot.ts';
import { BotVoice } from './botSong.ts';
import { type BossEvent, BossFight } from './fight.ts';
import { copyLine, type LineState, lineSetup, playLine, startLine } from './line.ts';
import { inHall } from './naveWay.ts';
import { createSong, isSung, type SongNote } from './song.ts';

const secret = CONTENT.bossSecrets.clamorne as BossSecret;
const ROD = { control: 32, calm: 32 };
const setup = lineSetup(CLAMORNE.line, ROD, 0.8);
const wide = setup.song?.window ?? 0;

/** Two struck notes, an echo and a long one, well after the line took hold. */
const NOTES: SongNote[] = [
  { at: 100, until: 100, high: 0 },
  { at: 140, until: 140, high: 2 },
  { at: 180, until: 180, high: 0, echo: true },
  { at: 220, until: 260, high: 3 },
  { at: 300, until: 300, high: 1 },
];

/** Sings with the button down in these stretches, up to a step. */
function sing(down: readonly (readonly [number, number])[], until: number, notes = NOTES) {
  const line = startLine(setup, 0);
  while (line.step < until && !line.snapped) {
    const holding = down.some(([from, to]) => line.step >= from && line.step < to);
    playLine(line, setup, { path: [], attacks: [], notes }, holding);
  }
  return line;
}
const fates = (line: LineState) => line.song?.fates.map(({ how }) => how);

describe('a song in place of the bar', () => {
  it('counts a press in the gate, on both sides of a note, and none outside it', () => {
    for (const off of [-wide, 0, wide]) {
      const line = sing([[100 + off, 104 + off]], 115);
      expect(fates(line)).toEqual(['hit']);
      expect(line.inside).toBe(true);
    }
    expect(fates(sing([[100 + wide + 1, 116]], 120))).toEqual(['missed']);
    const late = sing([[100 + wide + 2, 116]], 120);
    expect(fates(late)).toEqual(['missed', 'stray']);
    expect(late.inside).toBe(false);
  });

  it('wants a long one held to its end, lets an echo pass, and minds a press at one', () => {
    const well = sing(
      [
        [100, 105],
        [140, 145],
        [220, 262],
      ],
      290,
    );
    expect(fates(well)).toEqual(['hit', 'hit', 'passed', 'hit']);
    expect(well.inside).toBe(true);
    const short = sing(
      [
        [100, 105],
        [140, 145],
        [220, 230],
      ],
      290,
    );
    expect(fates(short)?.at(-1)).toBe('dropped');
    expect(short.inside).toBe(false);
    const fooled = sing(
      [
        [100, 105],
        [140, 145],
        [180, 184],
      ],
      185,
    );
    expect(fates(fooled)?.at(-1)).toBe('echo');
    expect(fooled.grip).toBeLessThan(
      sing(
        [
          [100, 105],
          [140, 145],
        ],
        185,
      ).grip,
    );
    // Whoever comes late to a long one may still join in.
    const joins = sing(
      [
        [100, 105],
        [140, 145],
        [235, 262],
      ],
      290,
    );
    expect(joins.inside).toBe(true);
  });

  it('takes nothing before the first note, nor in a rest, and does not mind the press of the throw', () => {
    const waits = sing([[0, 40]], 90);
    expect(waits.grip).toBe(setup.start);
    expect(waits.inside).toBe(false);
    expect(fates(waits)).toEqual([]);
    // Out of tune with nothing more to come.
    const rests = sing([], 400);
    const later = sing([], 1400);
    expect(later.grip).toBe(rests.grip);
    expect(later.snapped).toBe(false);
  });

  it('gives a steady rod a wider gate and fewer small notes', () => {
    const weak = lineSetup(CLAMORNE.line, { control: 5, calm: 5 }, 0.9).song;
    if (!weak || !setup.song) throw new Error('No song');
    expect(weak.window).toBeLessThan(setup.song.window);
    const notes = createSong(secret.phases[0] ?? { gap: { least: 1, most: 2 } }, 3, 60).until(6000);
    const count = (of: typeof weak) => notes.filter((note) => isSung(note, of)).length;
    expect(count(setup.song)).toBeLessThan(count(weak));
  });

  it('cannot be won by pressing over and over, by holding on or by doing nothing', () => {
    const share = (holds: (step: number, notes: readonly SongNote[]) => boolean) =>
      secret.phases.map((phase, i) => {
        const line = startLine(setup, 0);
        const notes = createSong(phase, i + 1, 60).until(2600);
        let inside = 0;
        while (line.step < 2400 && !line.snapped) {
          playLine(line, setup, { path: [], attacks: [], notes }, holds(line.step, notes));
          if (line.inside) inside++;
        }
        return { inside: inside / 2400, snapped: line.snapped };
      });
    for (const every of [6, 9, 10, 18, 20, 40]) {
      for (const one of share((step) => step % every < 3)) {
        expect(one.snapped, `every ${every}`).toBe(true);
        expect(one.inside).toBeLessThan(0.3);
      }
    }
    for (const one of [...share(() => true), ...share(() => false)]) expect(one.snapped).toBe(true);
    const voice = new BotVoice(BOT_SKILLS.slow, stream(1, 'slow'));
    const { song } = setup;
    if (!song) throw new Error('No song');
    const [slow] = share((step, notes) => voice.holds(step, notes, song));
    expect(slow?.snapped).toBe(false);
    expect(slow?.inside).toBeGreaterThan(0.6);
  });

  it('is the same for the same seed however it is asked for, and an echo is what came before', () => {
    for (const phase of secret.phases) {
      const whole = createSong(phase, 9, 60).until(4000);
      const parts = createSong(phase, 9, 60);
      const pieces: SongNote[] = [];
      for (let step = 30; step <= 4000; step += 30) pieces.push(...parts.until(step));
      expect(pieces).toEqual(whole.filter(({ at }) => at < 3990));
      const eighth = phase.song?.eighth ?? 0;
      whole.forEach((note, i) => {
        const before = whole[i - 1];
        if (before) expect(note.at - before.until).toBeGreaterThanOrEqual(eighth);
        if (!note.echo) return;
        const from = whole.find(({ at }) => at === note.at - 8 * eighth);
        expect(from?.high).toBe(note.high);
        expect(note.until).toBe(note.at);
      });
      expect(whole.some(({ echo }) => echo)).toBe(true);
      expect(whole.some(({ at, until }) => until > at)).toBe(true);
    }
  });

  it('gives a page a line of its own, which it can play on without touching the first', () => {
    const line = sing([[100, 105]], 120);
    const own = copyLine(line);
    own.song?.fates.push({ at: 1, how: 'stray' });
    if (own.song) own.song.done = 999;
    expect(fates(line)).toEqual(['hit']);
    expect(line.song?.done).toBe(100);
  });
});

/** One who sings without a fault over a connection that takes `lag` seconds there and back. */
function overWire(lag: number, claims = false) {
  const fight = new BossFight({ boss: CLAMORNE, secret, moves: CONTENT.fight, seed: 5, now: 0 });
  const spot = inHall(CLAMORNE, 1, [10, 0]);
  const post: { at: number; event: BossEvent }[] = [];
  const back: { at: number; turn: number; step: number; held: boolean }[] = [];
  let turn = 0;
  let began = 0;
  let last = -1;
  let hasLine = false;
  let thrown = -9;
  const notes: SongNote[] = [];
  const said: BossEvent[] = [];
  let begun = -1;
  let now = 0;
  while (now < 200 && (begun < 0 || now < begun + 20)) {
    now += 0.05;
    while (back[0] && back[0].at <= now) {
      const { turn, step, held } = back.shift() ?? { turn: 0, step: 0, held: false };
      fight.press('a', turn, step, held);
    }
    fight.put('a', spot.x, spot.z, ROD, now);
    for (const { event } of fight.tick(now)) {
      said.push(event);
      post.push({ at: now + lag / 2, event });
    }
    while (post[0] && post[0].at <= now) {
      const { event } = post.shift() as { event: BossEvent };
      if (event.type === 'path') {
        if (turn !== event.turn) notes.length = 0;
        turn = event.turn;
        began = now - event.now / 60;
        notes.push(...(event.notes ?? []));
      }
      if (event.type === 'line') {
        hasLine = true;
        last = event.from;
        if (begun < 0) begun = now;
      }
    }
    if (fight.stage === 'line' && !hasLine && now > thrown + 1) {
      thrown = now;
      fight.cast('a', now);
    }
    if (!hasLine || claims) {
      // A page that only says so: every message there is but a press at the right time.
      if (claims && hasLine) fight.press('a', turn, 1e6, true);
      continue;
    }
    const step = Math.floor((now - began) * 60);
    for (const note of notes) {
      if (note.echo || note.at <= last || note.at > step || !setup.song) continue;
      if (!isSung(note, setup.song)) continue;
      last = note.at;
      const until = note.until > note.at ? note.until : note.at + 5;
      back.push({ at: now + lag / 2, turn, step: note.at, held: true });
      back.push({ at: now + lag / 2 + (until - note.at) / 60, turn, step: until, held: false });
      back.sort((a, b) => a.at - b.at || a.step - b.step);
    }
  }
  return { pulled: fight.fighter('a')?.pulled ?? 0, said };
}

describe('a song over a slow connection', () => {
  it('counts every note by when it was pressed, up to nearly a second there and back', () => {
    const quick = overWire(0.05);
    expect(quick.pulled).toBeGreaterThan(14);
    for (const lag of [0.3, 0.6, 0.85]) {
      const slow = overWire(lag);
      expect(slow.pulled, `${lag} s`).toBeGreaterThan(quick.pulled - 1.5);
      expect(slow.said.some(({ type }) => type === 'fix')).toBe(false);
    }
  });

  it('gives nothing to a page that has not pressed', () => {
    expect(overWire(0.05, true).pulled).toBe(0);
  });
});
