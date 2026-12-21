import { describe, expect, it } from 'vitest';
import {
  ChatLog,
  CONTEXT_AFTER,
  CONTEXT_BEFORE,
  KEEP_LINES,
  KEEP_MS,
  LINES_WINDOW_MS,
  MOST_LINES,
  MOST_REPORTS,
  REPEAT_MS,
} from './ChatLog.ts';

function clockAt(start = 1_000_000) {
  const clock = { now: start };
  return { clock, log: new ChatLog(() => clock.now) };
}

const wren = { id: 'room-wren', playerId: 'player-wren', name: 'Wren' };
const ash = { id: 'room-ash', playerId: 'player-ash', name: 'Ash' };
const guest = { id: 'room-guest', name: 'Guest' };

describe('ChatLog', () => {
  it('numbers lines and hides rude words', () => {
    const { log } = clockAt();
    expect(log.say(wren, 'hello')).toEqual({
      line: { id: 1, from: 'room-wren', name: 'Wren', text: 'hello' },
    });
    expect(log.say(ash, 'what the shit')).toEqual({
      line: { id: 2, from: 'room-ash', name: 'Ash', text: 'what the ####' },
    });
  });

  it('stops links and contact details without counting them', () => {
    const { log } = clockAt();
    expect(log.say(wren, 'see example.com')).toEqual({ problem: 'link' });
    expect(log.say(wren, 'call 555 123 4567')).toEqual({ problem: 'contact' });
    expect(log.say(wren, 'fine then')).toMatchObject({ line: { id: 1 } });
  });

  it('allows a few messages in a window, then refuses until it passes', () => {
    const { clock, log } = clockAt();
    for (let i = 0; i < MOST_LINES; i++) {
      expect(log.say(wren, `line ${i}`)).toHaveProperty('line');
      clock.now += 100;
    }
    expect(log.say(wren, 'one more')).toEqual({ problem: 'fast' });
    // Someone else is not held up by it.
    expect(log.say(ash, 'one more')).toHaveProperty('line');
    clock.now += LINES_WINDOW_MS;
    expect(log.say(wren, 'one more')).toHaveProperty('line');
  });

  it('refuses the same message again until a while has passed, whatever the capitals', () => {
    const { clock, log } = clockAt();
    expect(log.say(guest, 'Fish here')).toHaveProperty('line');
    clock.now += 1000;
    expect(log.say(guest, 'fish HERE')).toEqual({ problem: 'repeated' });
    clock.now += REPEAT_MS;
    expect(log.say(guest, 'fish here')).toHaveProperty('line');
  });

  it('gives a report the line as typed and the lines around it', () => {
    const { clock, log } = clockAt();
    for (let i = 0; i < CONTEXT_BEFORE + 4; i++) {
      log.say(i % 2 ? ash : guest, `before ${i}`);
      clock.now += LINES_WINDOW_MS;
    }
    const said = log.say(wren, 'you are shit');
    if (!('line' in said)) throw new Error('not said');
    for (let i = 0; i < CONTEXT_AFTER + 3; i++) {
      log.say(ash, `after ${i}`);
      clock.now += LINES_WINDOW_MS;
    }
    const found = log.report('player-ash', said.line.id);
    if ('problem' in found) throw new Error(found.problem);
    expect(found.line).toMatchObject({
      playerId: 'player-wren',
      said: 'you are shit',
      shown: 'you are ####',
    });
    expect(found.around).toHaveLength(CONTEXT_BEFORE + 1 + CONTEXT_AFTER);
    expect(found.around[CONTEXT_BEFORE]).toBe(found.line);
  });

  it('refuses a second report of a line, one of your own, a stand-in, and too many', () => {
    const { clock, log } = clockAt();
    const lines: number[] = [];
    for (let i = 0; i <= MOST_REPORTS; i++) {
      const said = log.say(wren, `line ${i}`);
      if ('line' in said) lines.push(said.line.id);
      clock.now += LINES_WINDOW_MS;
    }
    const guestLine = log.say(guest, 'hi');
    if (!('line' in guestLine)) throw new Error('not said');
    expect(log.report('player-ash', guestLine.line.id)).toEqual({ problem: 'gone' });
    expect(log.report('player-wren', lines[0] ?? 0)).toEqual({ problem: 'self' });
    expect(log.report('player-ash', lines[0] ?? 0)).toHaveProperty('line');
    expect(log.report('player-ash', lines[0] ?? 0)).toEqual({ problem: 'reported' });
    for (const id of lines.slice(1, MOST_REPORTS)) {
      expect(log.report('player-ash', id)).toHaveProperty('line');
    }
    expect(log.report('player-ash', lines[MOST_REPORTS] ?? 0)).toEqual({ problem: 'reports' });
  });

  it('forgets lines after a few minutes, and beyond the most it keeps', () => {
    const { clock, log } = clockAt();
    const first = log.say(wren, 'early');
    if (!('line' in first)) throw new Error('not said');
    clock.now += KEEP_MS + 1;
    expect(log.report('player-ash', first.line.id)).toEqual({ problem: 'gone' });

    const speakers = Array.from({ length: KEEP_LINES + 1 }, (_, i) => ({
      id: `room-${i}`,
      playerId: `player-${i}`,
      name: `P${i}`,
    }));
    const ids = speakers.map((speaker) => {
      const said = log.say(speaker, 'hi');
      return 'line' in said ? said.line.id : 0;
    });
    expect(log.report('player-ash', ids[0] ?? 0)).toEqual({ problem: 'gone' });
    expect(log.report('player-ash', ids[1] ?? 0)).toHaveProperty('line');
  });
});
