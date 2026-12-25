import { ROD_JOBS, TACKLE, WEATHER } from '@fishly/content';
import type { TackleRequest } from '@fishly/shared';
import { describe, expect, it, vi } from 'vitest';
import { BELLS, bellWords, readBell, rung, type SkyMoment } from './bell';
import { jobLine, jobWords } from './jobWords';
import { TackleDesk } from './TackleDesk';

const noon: SkyMoment = { time: 'day', weather: 'clear', season: 'spring' };

describe('the bell of the almanac', () => {
  it('rings once as what it is set to begins, and for nothing else', () => {
    const fog = { ...noon, weather: 'fog' } as const;
    expect(rung('fog', noon, fog)).toBe('Fog has come.');
    expect(rung('fog', fog, fog)).toBeUndefined();
    expect(rung('fog', fog, noon)).toBeUndefined();
    expect(rung('rain', noon, fog)).toBeUndefined();
    expect(rung('none', noon, fog)).toBeUndefined();
    expect(rung('dusk', noon, { ...noon, time: 'dusk' })).toBe('Dusk has come.');
    expect(rung('season', noon, { ...noon, season: 'summer' })).toBe('Summer has come.');
  });

  it('knows a rare weather by the game data', () => {
    for (const { id, rare } of WEATHER.kinds.filter((kind) => kind.id !== 'clear')) {
      expect(rung('rare', noon, { ...noon, weather: id }) !== undefined, id).toBe(Boolean(rare));
    }
  });

  it('has words for each setting, and is silent for one it does not know', () => {
    expect(new Set(BELLS.map(bellWords)).size).toBe(BELLS.length);
    expect(readBell('fog')).toBe('fog');
    expect(readBell('gong')).toBe('none');
    expect(readBell(null)).toBe('none');
  });
});

describe('the words of the small jobs', () => {
  it('tell a rod’s three jobs apart, each in one short line', () => {
    for (const [rod, jobs] of Object.entries(ROD_JOBS)) {
      const words = jobs.map(jobWords);
      expect(new Set(words).size, rod).toBe(3);
      for (const line of words) {
        expect(line.length, line).toBeLessThanOrEqual(64);
        expect(line).not.toContain('undefined');
      }
    }
  });

  it('say how far one has come, and that it is done', () => {
    const job = { goal: 1_200, kilos: true } as const;
    expect(jobLine(job, 1_100)).toBe('Land 1,200 kg of fish: 1,100 of 1,200');
    expect(jobLine(job, 1_200)).toBe('Done: Land 1,200 kg of fish');
    expect(jobWords({ goal: 8, clean: true, inARow: true })).toBe(
      'Land 8 fish cleanly, one after another',
    );
  });
});

describe('the desk of the tackle', () => {
  function made(level: number, bell: string | null = null) {
    const note = vi.fn();
    const changed = vi.fn();
    const desk = new TackleDesk({
      ask: (_: TackleRequest) => {},
      level: () => level,
      say: () => {},
      note,
      sound: () => {},
      changed,
      read: () => bell,
      write: () => {},
    });
    return { desk, note, changed };
  }

  it('finds the first place for a mark, up to what is open', () => {
    const [first = 0, second = 0] = TACKLE.marks;
    expect(made(first - 1).desk.freeMark).toBeUndefined();
    const { desk } = made(second);
    expect(desk.freeMark).toBe(0);
    const mark = { picture: 'fish', x: 1, z: 2 } as const;
    desk.hear({ type: 'all', tackle: { drawers: [], marks: [mark], jobs: {} } });
    expect(desk.freeMark).toBe(1);
    desk.hear({ type: 'all', tackle: { drawers: [], marks: [mark, mark], jobs: {} } });
    expect(desk.freeMark).toBeUndefined();
  });

  it('says that a job is done, and once all are that the rod can be gilded', () => {
    const { desk, note } = made(50);
    const rod = Object.keys(ROD_JOBS)[0] ?? '';
    const goals = ROD_JOBS[rod]?.map(({ goal }) => goal) ?? [];
    const counts = [goals[0] ?? 0, goals[1] ?? 0, goals[2] ?? 0] as const;
    desk.hear({ type: 'jobs', rod, done: { counts: [counts[0], 0, 0] }, finished: [0] });
    expect(note.mock.lastCall?.[0]).toMatch(/^A job of the /);
    expect(desk.jobsOf(rod)?.done).toBe(false);
    desk.hear({ type: 'jobs', rod, done: { counts }, finished: [2], gilds: true });
    expect(note.mock.lastCall?.[0]).toMatch(/^All three jobs .* gild it now/);
    expect(desk.jobsOf(rod)?.done).toBe(true);
    expect(desk.isGilded(rod)).toBe(false);
  });

  it('rings only from the level of the almanac, and not for the sky one comes into', () => {
    const early = made(TACKLE.almanac - 1, 'fog');
    const open = made(TACKLE.almanac, 'fog');
    for (const { desk } of [early, open]) {
      desk.listen({ ...noon, weather: 'fog' });
      desk.listen(noon);
    }
    expect(open.note).not.toHaveBeenCalled();
    for (const { desk } of [early, open]) desk.listen({ ...noon, weather: 'fog' });
    expect(open.note).toHaveBeenCalledOnce();
    expect(early.note).not.toHaveBeenCalled();
  });

  it('gives a rod that borrows the gift of the other', () => {
    const { desk } = made(300);
    expect(desk.working('any-old-rod')?.gives?.borrows).toBe(true);
    desk.hear({
      type: 'all',
      tackle: { drawers: [], marks: [], jobs: {}, lent: 'whole-chord-rod' },
    });
    expect(desk.working('any-old-rod')?.gives?.chord).toBeDefined();
    expect(desk.working('any-old-rod')?.id).toBe('any-old-rod');
  });
});
